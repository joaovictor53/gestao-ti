#!/usr/bin/env python3
"""
Script para testar as permissões de requisições de material e compras
"""

import requests
import json
from typing import Dict, Any

# Configurações
BASE_URL = "http://localhost:8000"
API_URL = f"{BASE_URL}/api"

def login(email: str, senha: str) -> Dict[str, Any]:
    """Fazer login e retornar dados do usuário"""
    response = requests.post(f"{API_URL}/auth/login", json={
        "email": email,
        "senha": senha
    })
    
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Login realizado com sucesso para {email}")
        return data
    else:
        print(f"❌ Erro no login para {email}: {response.status_code} - {response.text}")
        return {}

def test_permissions(token: str, user_name: str) -> None:
    """Testar permissões de requisições para um usuário"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print(f"\n🔍 Testando permissões para: {user_name}")
    print("=" * 50)
    
    # Testar endpoints de requisições de material
    print("\n📦 Testando requisições de MATERIAL:")
    
    # GET /api/requisicoes/material
    response = requests.get(f"{API_URL}/requisicoes/material", headers=headers)
    print(f"  GET /requisicoes/material: {response.status_code}")
    
    # POST /api/requisicoes/material (teste com dados mínimos)
    material_data = {
        "departamento_id": 1,
        "justificativa": "Teste de permissão",
        "itens": [
            {
                "material_id": 1,
                "quantidade_solicitada": 1
            }
        ]
    }
    response = requests.post(f"{API_URL}/requisicoes/material", json=material_data, headers=headers)
    print(f"  POST /requisicoes/material: {response.status_code}")
    
    # Testar endpoints de requisições de compras
    print("\n🛒 Testando requisições de COMPRAS:")
    
    # GET /api/requisicoes/compras
    response = requests.get(f"{API_URL}/requisicoes/compras", headers=headers)
    print(f"  GET /requisicoes/compras: {response.status_code}")
    
    # POST /api/requisicoes/compras
    compras_data = {
        "departamento_id": 1,
        "justificativa": "Teste de permissão",
        "descricao_materiais": "Material de teste",
        "justificativa_compra": "Necessário para teste",
        "valor_estimado": 100.0,
        "urgencia": "NORMAL"
    }
    response = requests.post(f"{API_URL}/requisicoes/compras", json=compras_data, headers=headers)
    print(f"  POST /requisicoes/compras: {response.status_code}")
    
    # Testar endpoint geral de requisições
    print("\n📋 Testando requisições GERAIS:")
    response = requests.get(f"{API_URL}/requisicoes", headers=headers)
    print(f"  GET /requisicoes: {response.status_code}")

def main():
    """Função principal"""
    print("🚀 Iniciando teste de permissões de requisições...")
    
    # Lista de usuários para testar (você pode ajustar conforme necessário)
    test_users = [
        {"email": "admin@teste.com", "senha": "123456", "name": "Administrador"},
        {"email": "user@teste.com", "senha": "123456", "name": "Usuário Comum"},
        {"email": "gerente@teste.com", "senha": "123456", "name": "Gerente"},
    ]
    
    for user in test_users:
        try:
            # Fazer login
            login_data = login(user["email"], user["senha"])
            
            if login_data and "access_token" in login_data:
                # Testar permissões
                test_permissions(login_data["access_token"], user["name"])
            else:
                print(f"❌ Não foi possível obter token para {user['name']}")
                
        except Exception as e:
            print(f"❌ Erro ao testar {user['name']}: {str(e)}")
    
    print("\n🎉 Teste de permissões concluído!")

if __name__ == "__main__":
    main()