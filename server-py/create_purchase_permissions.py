#!/usr/bin/env python3
"""
Script para criar as novas permissões de requisições de compras
"""

import requests
import json

# Configurações
BASE_URL = "http://localhost:8000/api"
ADMIN_EMAIL = "admin@teste.com"
ADMIN_PASSWORD = "123456"

def login_admin():
    """Faz login como administrador"""
    login_data = {
        "email": ADMIN_EMAIL,
        "senha": ADMIN_PASSWORD
    }
    
    response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    if response.status_code == 200:
        token = response.json()["access_token"]
        print(f"✅ Login realizado com sucesso")
        return token
    else:
        print(f"❌ Erro no login: {response.status_code} - {response.text}")
        return None

def create_permission(token, permission_data):
    """Cria uma nova permissão"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.post(f"{BASE_URL}/permissoes", json=permission_data, headers=headers)
    if response.status_code == 201:
        permission = response.json()
        print(f"✅ Permissão criada: {permission['nome']}")
        return permission
    elif response.status_code == 400 and "already exists" in response.text:
        print(f"⚠️  Permissão já existe: {permission_data['nome']}")
        return None
    else:
        print(f"❌ Erro ao criar permissão {permission_data['nome']}: {response.status_code} - {response.text}")
        return None

def get_all_permissions(token):
    """Obtém todas as permissões"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{BASE_URL}/permissoes", headers=headers)
    if response.status_code == 200:
        return response.json()
    else:
        print(f"❌ Erro ao obter permissões: {response.status_code} - {response.text}")
        return []

def main():
    print("🚀 Iniciando criação das permissões de requisições de compras...")
    
    # Login
    token = login_admin()
    if not token:
        return
    
    # Definir as novas permissões para requisições de compras
    purchase_permissions = [
        {
            "nome": "requisicoes_compras.criar",
            "descricao": "Criar requisições de compras",
            "categoria": "requisicoes_compras"
        },
        {
            "nome": "requisicoes_compras.visualizar",
            "descricao": "Visualizar requisições de compras",
            "categoria": "requisicoes_compras"
        },
        {
            "nome": "requisicoes_compras.gerenciar",
            "descricao": "Gerenciar requisições de compras (aprovar/rejeitar)",
            "categoria": "requisicoes_compras"
        },
        {
            "nome": "requisicoes_compras.receber",
            "descricao": "Receber e processar requisições de compras",
            "categoria": "requisicoes_compras"
        }
    ]
    
    print(f"\n📝 Criando {len(purchase_permissions)} permissões de requisições de compras...")
    
    created_permissions = []
    for permission_data in purchase_permissions:
        permission = create_permission(token, permission_data)
        if permission:
            created_permissions.append(permission)
    
    print(f"\n✅ {len(created_permissions)} permissões criadas com sucesso!")
    
    # Listar todas as permissões de requisições
    print("\n📋 Permissões de requisições existentes:")
    all_permissions = get_all_permissions(token)
    requisition_permissions = [p for p in all_permissions if "requisic" in p["nome"].lower()]
    
    for perm in requisition_permissions:
        print(f"  - {perm['nome']}: {perm['descricao']}")
    
    print(f"\n🎉 Total de permissões de requisições: {len(requisition_permissions)}")

if __name__ == "__main__":
    main()