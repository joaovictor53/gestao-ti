#!/usr/bin/env python3
"""
Script para criar usuário de teste com permissões de requisições
"""

import requests
import json
from typing import Dict, Any, List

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

def get_requisitions_permissions(token: str) -> List[int]:
    """Obter IDs das permissões de requisições"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/permissoes", headers=headers)
    
    if response.status_code == 200:
        permissions = response.json()
        requisition_permissions = []
        
        for perm in permissions:
            if 'requisicoes' in perm.get('nome', '').lower():
                requisition_permissions.append(perm['id'])
                print(f"📋 Encontrada permissão: {perm['nome']} (ID: {perm['id']})")
        
        return requisition_permissions
    else:
        print(f"❌ Erro ao obter permissões: {response.status_code} - {response.text}")
        return []

def get_or_create_test_role(token: str) -> int:
    """Obter ou criar função de teste com permissões de requisições"""
    headers = {"Authorization": f"Bearer {token}"}
    
    # Primeiro, verificar se a função já existe
    response = requests.get(f"{API_URL}/funcoes", headers=headers)
    
    if response.status_code == 200:
        roles = response.json()
        for role in roles:
            if role.get('nome') == "Teste Requisições":
                print(f"✅ Função já existe: ID {role['id']}")
                return role['id']
    
    # Se não existe, criar nova função
    # Obter permissões de requisições
    permission_ids = get_requisitions_permissions(token)
    
    if not permission_ids:
        print("❌ Nenhuma permissão de requisições encontrada")
        return None
    
    # Dados da função
    import time
    timestamp = int(time.time())
    role_data = {
        "nome": f"Teste Requisições {timestamp}",
        "descricao": "Função para testar requisições de material e compras",
        "ativo": True,
        "permissao_ids": permission_ids
    }
    
    response = requests.post(f"{API_URL}/funcoes", json=role_data, headers=headers)
    
    if response.status_code in [200, 201]:
        role = response.json()
        role_id = role.get('id')
        print(f"✅ Função criada com sucesso: ID {role_id}")
        return role_id
    else:
        print(f"❌ Erro ao criar função: {response.status_code} - {response.text}")
        return None

def create_test_user(token: str, role_id: int) -> bool:
    """Criar usuário de teste"""
    headers = {"Authorization": f"Bearer {token}"}
    
    # Dados do usuário
    user_data = {
        "nome": "Usuário Teste Requisições",
        "email": "teste.requisicoes@teste.com",
        "senha": "123456",
        "departamento_id": 1,
        "ativo": True,
        "funcao_ids": [role_id]
    }
    
    response = requests.post(f"{API_URL}/usuarios", json=user_data, headers=headers)
    
    if response.status_code in [200, 201]:
        user = response.json()
        print(f"✅ Usuário criado com sucesso: {user.get('email')}")
        return True
    else:
        print(f"❌ Erro ao criar usuário: {response.status_code} - {response.text}")
        return False

def test_user_login() -> bool:
    """Testar login do usuário criado"""
    response = requests.post(f"{API_URL}/auth/login", json={
        "email": "teste.requisicoes@teste.com",
        "senha": "123456"
    })
    
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Login do usuário de teste realizado com sucesso")
        
        # Testar endpoints de requisições
        token = data["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        print("\n🔍 Testando endpoints de requisições:")
        
        # Testar GET material
        response = requests.get(f"{API_URL}/requisicoes/material", headers=headers)
        print(f"  GET /requisicoes/material: {response.status_code}")
        
        # Testar GET compras
        response = requests.get(f"{API_URL}/requisicoes/compras", headers=headers)
        print(f"  GET /requisicoes/compras: {response.status_code}")
        
        return True
    else:
        print(f"❌ Erro no login do usuário de teste: {response.status_code} - {response.text}")
        return False

def main():
    """Função principal"""
    print("🚀 Criando usuário de teste para requisições...")
    
    # Fazer login como admin
    token = login_admin()
    
    if not token:
        print("❌ Não foi possível obter token de acesso")
        return
    
    # Criar função de teste
    role_id = get_or_create_test_role(token)
    
    if not role_id:
        print("❌ Não foi possível criar função de teste")
        return
    
    # Criar usuário de teste
    success = create_test_user(token, role_id)
    
    if not success:
        print("❌ Não foi possível criar usuário de teste")
        return
    
    # Testar login do usuário
    test_user_login()
    
    print("\n🎉 Processo concluído!")
    print("📧 Email: teste.requisicoes@teste.com")
    print("🔑 Senha: 123456")

if __name__ == "__main__":
    main()