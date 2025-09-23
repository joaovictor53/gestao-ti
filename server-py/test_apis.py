#!/usr/bin/env python3
"""
Script para testar as APIs após as migrações
"""

import requests
import json
import sys

BASE_URL = "http://localhost:8000"

def test_api_endpoint(endpoint, method="GET", data=None):
    """Testa um endpoint da API"""
    try:
        url = f"{BASE_URL}{endpoint}"
        
        if method == "GET":
            response = requests.get(url, timeout=5)
        elif method == "POST":
            response = requests.post(url, json=data, timeout=5)
        
        return {
            "success": True,
            "status_code": response.status_code,
            "response": response.json() if response.headers.get('content-type', '').startswith('application/json') else response.text
        }
    except requests.exceptions.ConnectionError:
        return {"success": False, "error": "Conexão recusada - servidor não está rodando"}
    except requests.exceptions.Timeout:
        return {"success": False, "error": "Timeout na requisição"}
    except Exception as e:
        return {"success": False, "error": str(e)}

def test_main_apis():
    """Testa as principais APIs do sistema"""
    print("🧪 Testando APIs do sistema...")
    
    tests = [
        {"name": "Health Check", "endpoint": "/health", "method": "GET"},
        {"name": "Docs", "endpoint": "/docs", "method": "GET"},
        {"name": "Listar Equipamentos", "endpoint": "/api/equipamentos", "method": "GET"},
        {"name": "Listar Marcas", "endpoint": "/api/marcas", "method": "GET"},
        {"name": "Listar Modelos", "endpoint": "/api/modelos", "method": "GET"},
        {"name": "Listar Usuários", "endpoint": "/api/usuarios", "method": "GET"},
        {"name": "Listar Departamentos", "endpoint": "/api/departamentos", "method": "GET"},
        {"name": "Listar Pessoas", "endpoint": "/api/pessoas", "method": "GET"},
    ]
    
    results = []
    
    for test in tests:
        print(f"\n🔍 Testando: {test['name']}")
        result = test_api_endpoint(test['endpoint'], test['method'])
        
        if result['success']:
            if result['status_code'] == 200:
                print(f"  ✅ Sucesso (200)")
                if isinstance(result['response'], list):
                    print(f"  📊 Retornou {len(result['response'])} itens")
                elif isinstance(result['response'], dict):
                    print(f"  📋 Retornou objeto com {len(result['response'])} campos")
            else:
                print(f"  ⚠️  Status {result['status_code']}")
        else:
            print(f"  ❌ Erro: {result['error']}")
        
        results.append({
            "test": test['name'],
            "success": result['success'],
            "status_code": result.get('status_code'),
            "error": result.get('error')
        })
    
    return results

def show_test_summary(results):
    """Mostra resumo dos testes"""
    print(f"\n📋 RESUMO DOS TESTES")
    print(f"=" * 50)
    
    successful = [r for r in results if r['success'] and r.get('status_code') == 200]
    failed = [r for r in results if not r['success'] or r.get('status_code') != 200]
    
    print(f"✅ Testes bem-sucedidos: {len(successful)}/{len(results)}")
    print(f"❌ Testes com falha: {len(failed)}/{len(results)}")
    
    if failed:
        print(f"\n❌ Falhas encontradas:")
        for test in failed:
            error_msg = test.get('error', f'Status {test.get("status_code")}')
            print(f"  • {test['test']}: {error_msg}")
    
    if len(successful) == len(results):
        print(f"\n🎉 TODAS AS APIS ESTÃO FUNCIONANDO! 🎉")
        return True
    else:
        print(f"\n⚠️  Algumas APIs apresentaram problemas.")
        return False

def check_server_status():
    """Verifica se o servidor está rodando"""
    print("🔍 Verificando se o servidor está rodando...")
    
    result = test_api_endpoint("/")
    
    if result['success']:
        print("✅ Servidor está rodando!")
        return True
    else:
        print(f"❌ Servidor não está acessível: {result['error']}")
        print("💡 Certifique-se de que o servidor está rodando com:")
        print("   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload")
        return False

if __name__ == "__main__":
    print("🚀 Iniciando testes das APIs...")
    
    if check_server_status():
        results = test_main_apis()
        
        if show_test_summary(results):
            print(f"\n✅ MIGRAÇÃO CONCLUÍDA COM SUCESSO!")
            print(f"🌐 APIs funcionando em: {BASE_URL}")
            sys.exit(0)
        else:
            print(f"\n⚠️  Migração concluída, mas algumas APIs apresentaram problemas.")
            sys.exit(1)
    else:
        print(f"\n❌ Não foi possível testar as APIs - servidor não está rodando.")
        sys.exit(1)