#!/usr/bin/env python3
"""
Script para adicionar permissões de requisições ao usuário admin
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

def get_admin_user(token: str) -> Dict[str, Any]:
    """Obter dados do usuário admin"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/usuarios", headers=headers)
    
    if response.status_code == 200:
        users = response.json()
        admin_user = next((u for u in users if u["email"] == "admin@teste.com"), None)
        
        if admin_user:
            print(f"✅ Usuário admin encontrado: ID {admin_user['id']}")
            return admin_user
        else:
            print("❌ Usuário admin não encontrado")
            return None
    else:
        print(f"❌ Erro ao buscar usuários: {response.status_code} - {response.text}")
        return None

def get_admin_role(token: str) -> Dict[str, Any]:
    """Obter função Administrador"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/funcoes", headers=headers)
    
    if response.status_code == 200:
        roles = response.json()
        admin_role = next((r for r in roles if r["nome"] == "Administrador"), None)
        
        if admin_role:
            print(f"✅ Função Administrador encontrada: ID {admin_role['id']}")
            return admin_role
        else:
            print("❌ Função Administrador não encontrada")
            return None
    else:
        print(f"❌ Erro ao buscar funções: {response.status_code} - {response.text}")
        return None

def get_requisitions_permissions(token: str) -> List[int]:
    """Obter IDs das permissões de requisições"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/permissoes", headers=headers)
    
    if response.status_code == 200:
        permissions = response.json()
        
        requisition_permissions = [
            p for p in permissions 
            if p["nome"].startswith("requisicoes") or p["nome"].startswith("requisicoes_compras")
        ]
        
        permission_ids = [p["id"] for p in requisition_permissions]
        
        print(f"✅ Encontradas {len(requisition_permissions)} permissões de requisições:")
        for p in requisition_permissions:
            print(f"  - {p['nome']} (ID: {p['id']})")
        
        return permission_ids
    else:
        print(f"❌ Erro ao buscar permissões: {response.status_code} - {response.text}")
        return []

def update_admin_role_permissions(token: str, role_id: int, permission_ids: List[int]) -> bool:
    """Atualizar permissões da função Administrador"""
    headers = {"Authorization": f"Bearer {token}"}
    
    # Primeiro, obter as permissões atuais da função
    response = requests.get(f"{API_URL}/funcoes/{role_id}", headers=headers)
    
    if response.status_code != 200:
        print(f"❌ Erro ao obter função: {response.status_code} - {response.text}")
        return False
    
    role_data = response.json()
    current_permission_ids = [p["id"] for p in role_data.get("permissoes", [])]
    
    # Combinar permissões atuais com as novas
    all_permission_ids = list(set(current_permission_ids + permission_ids))
    
    # Atualizar a função
    update_data = {
        "nome": role_data["nome"],
        "descricao": role_data["descricao"],
        "permissao_ids": all_permission_ids
    }
    
    response = requests.put(f"{API_URL}/funcoes/{role_id}", json=update_data, headers=headers)
    
    if response.status_code == 200:
        print(f"✅ Função Administrador atualizada com {len(all_permission_ids)} permissões")
        return True
    else:
        print(f"❌ Erro ao atualizar função: {response.status_code} - {response.text}")
        return False

def test_admin_permissions(token: str):
    """Testar se o admin agora tem as permissões necessárias"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print("\n🧪 Testando permissões do admin...")
    
    # Testar GET requisições de compras
    response = requests.get(f"{API_URL}/requisicoes/compras", headers=headers)
    print(f"  GET /requisicoes/compras: {response.status_code}")
    
    # Testar POST requisição de material
    material_data = {
        "departamento_id": 1,
        "justificativa": "Teste de permissão admin",
        "itens": [
            {
                "material_id": 27,
                "quantidade_solicitada": 1
            }
        ]
    }
    
    response = requests.post(f"{API_URL}/requisicoes/material", json=material_data, headers=headers)
    print(f"  POST /requisicoes/material: {response.status_code}")
    
    # Testar POST requisição de compras
    compras_data = {
        "departamento_id": 1,
        "justificativa": "Teste de permissão admin",
        "descricao_materiais": "Material de teste",
        "justificativa_compra": "Teste automatizado",
        "valor_estimado": "50.00",
        "urgencia": "NORMAL"
    }
    
    response = requests.post(f"{API_URL}/requisicoes/compras", json=compras_data, headers=headers)
    print(f"  POST /requisicoes/compras: {response.status_code}")

def main():
    """Função principal"""
    print("🚀 Corrigindo permissões do usuário admin...")
    
    # Fazer login como admin
    token = login_admin()
    
    if not token:
        print("❌ Não foi possível obter token de acesso")
        return
    
    # Obter dados do admin
    admin_user = get_admin_user(token)
    if not admin_user:
        return
    
    # Obter função Administrador
    admin_role = get_admin_role(token)
    if not admin_role:
        return
    
    # Obter permissões de requisições
    permission_ids = get_requisitions_permissions(token)
    if not permission_ids:
        return
    
    # Atualizar permissões da função
    if update_admin_role_permissions(token, admin_role["id"], permission_ids):
        # Testar permissões
        test_admin_permissions(token)
    
    print("\n🎉 Processo concluído!")

if __name__ == "__main__":
    main()