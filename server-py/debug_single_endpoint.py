#!/usr/bin/env python3
"""
Script para debug de um endpoint específico
"""

import requests
import json

# Configurações
BASE_URL = "http://localhost:8000"
API_URL = f"{BASE_URL}/api"

def login_admin() -> str:
    """Fazer login como admin e retornar token"""
    response = requests.post(f"{API_URL}/auth/login", json={
        "email": "admin@teste.com",
        "senha": "123456"
    })
    
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Login realizado com sucesso")
        return data["access_token"]
    else:
        print(f"❌ Erro no login: {response.status_code} - {response.text}")
        return ""

def test_get_requisicoes_compras(token: str):
    """Testar GET /requisicoes/compras"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print("🧪 Testando GET /api/requisicoes/compras")
    
    response = requests.get(f"{API_URL}/requisicoes/compras", headers=headers)
    
    print(f"Status: {response.status_code}")
    print(f"Headers: {dict(response.headers)}")
    print(f"Response: {response.text}")
    
    return response.status_code == 200

def test_post_requisicao_compras(token: str):
    """Testar POST /requisicoes/compras"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print("\n🧪 Testando POST /api/requisicoes/compras")
    
    data = {
        "departamento_id": 6,
        "justificativa": "Teste de debug",
        "descricao_materiais": "Material de teste para debug",
        "justificativa_compra": "Necessário para debug do sistema",
        "valor_estimado": "100.00",
        "urgencia": "NORMAL"
    }
    
    print(f"Dados enviados: {json.dumps(data, indent=2)}")
    
    response = requests.post(f"{API_URL}/requisicoes/compras", json=data, headers=headers)
    
    print(f"Status: {response.status_code}")
    print(f"Headers: {dict(response.headers)}")
    print(f"Response: {response.text}")
    
    return response.status_code in [200, 201]

def main():
    """Função principal"""
    print("🚀 Debug de endpoint específico")
    print("=" * 40)
    
    # Login
    token = login_admin()
    if not token:
        return
    
    # Testar GET
    success_get = test_get_requisicoes_compras(token)
    
    # Testar POST
    success_post = test_post_requisicao_compras(token)
    
    print(f"\n📊 Resultados:")
    print(f"  GET /requisicoes/compras: {'✅' if success_get else '❌'}")
    print(f"  POST /requisicoes/compras: {'✅' if success_post else '❌'}")

if __name__ == "__main__":
    main()