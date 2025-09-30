#!/usr/bin/env python3
"""
Script para testar detalhadamente os endpoints de requisições
"""

import requests
import json
from typing import Dict, Any

# Configurações
BASE_URL = "http://localhost:8000"
API_URL = f"{BASE_URL}/api"

def login_user(email: str, password: str) -> str:
    """Fazer login e retornar token"""
    response = requests.post(f"{API_URL}/auth/login", json={
        "email": email,
        "senha": password
    })
    
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Login realizado com sucesso para {email}")
        return data["access_token"]
    else:
        print(f"❌ Erro no login para {email}: {response.status_code} - {response.text}")
        return ""

def test_endpoint(method: str, endpoint: str, headers: Dict[str, str], data: Dict[str, Any] = None) -> Dict[str, Any]:
    """Testar um endpoint específico"""
    url = f"{API_URL}{endpoint}"
    
    try:
        if method.upper() == "GET":
            response = requests.get(url, headers=headers)
        elif method.upper() == "POST":
            response = requests.post(url, headers=headers, json=data)
        else:
            return {"error": f"Método {method} não suportado"}
        
        result = {
            "status_code": response.status_code,
            "success": response.status_code < 400,
            "response": response.text[:500] if response.text else ""
        }
        
        if response.status_code < 400:
            try:
                result["data"] = response.json()
            except:
                pass
        
        return result
    
    except Exception as e:
        return {"error": str(e)}

def test_user_requisitions(email: str, password: str, user_type: str):
    """Testar requisições para um usuário específico"""
    print(f"\n🔍 Testando requisições para {user_type} ({email})")
    print("=" * 60)
    
    # Fazer login
    token = login_user(email, password)
    if not token:
        print(f"❌ Não foi possível fazer login para {user_type}")
        return
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Testes de GET
    print("\n📋 Testando endpoints GET:")
    
    endpoints_get = [
        "/requisicoes/compras"  # Apenas este endpoint de listagem existe
    ]
    
    for endpoint in endpoints_get:
        result = test_endpoint("GET", endpoint, headers)
        status = "✅" if result.get("success") else "❌"
        print(f"  {status} GET {endpoint}: {result.get('status_code', 'ERROR')}")
        if not result.get("success") and result.get("response"):
            print(f"      Erro: {result['response'][:100]}")
    
    # Testes de POST
    print("\n📝 Testando endpoints POST:")
    
    # Dados de teste para requisição de material
    material_data = {
        "departamento_id": 1,
        "justificativa": "Teste automatizado de requisição de material",
        "itens": [
            {
                "material_id": 1,
                "quantidade_solicitada": 5
            }
        ]
    }
    
    # Dados de teste para requisição de compras
    compras_data = {
        "departamento_id": 1,
        "justificativa": "Teste automatizado de requisição de compras",
        "descricao_materiais": "Material de teste para compra",
        "justificativa_compra": "Necessário para teste automatizado",
        "valor_estimado": 100.0,
        "urgencia": "NORMAL"
    }
    
    endpoints_post = [
        ("/requisicoes/material", material_data),
        ("/requisicoes/compras", compras_data)
    ]
    
    for endpoint, data in endpoints_post:
        result = test_endpoint("POST", endpoint, headers, data)
        status = "✅" if result.get("success") else "❌"
        print(f"  {status} POST {endpoint}: {result.get('status_code', 'ERROR')}")
        if not result.get("success") and result.get("response"):
            print(f"      Erro: {result['response'][:100]}")
        elif result.get("success"):
            print(f"      Sucesso: Requisição criada")

def main():
    """Função principal"""
    print("🚀 Testando sistema de requisições detalhadamente...")
    
    # Usuários para teste
    users = [
        ("admin@teste.com", "123456", "Administrador"),
        ("teste.requisicoes@teste.com", "123456", "Usuário Teste Requisições")
    ]
    
    for email, password, user_type in users:
        test_user_requisitions(email, password, user_type)
    
    print("\n🎉 Testes concluídos!")

if __name__ == "__main__":
    main()