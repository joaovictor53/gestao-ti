#!/usr/bin/env python3
"""
Script para adicionar permissões de requisições ao usuário administrador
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

def get_admin_role_id(token: str) -> int:
    """Obter o ID da função Administrador"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/funcoes", headers=headers)
    
    if response.status_code == 200:
        roles = response.json()
        for role in roles:
            if role.get('nome') == 'Administrador':
                return role.get('id')
    
    return None

def get_requisitions_permissions(token: str) -> List[int]:
    """Obter IDs das permissões de requisições"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/permissoes", headers=headers)
    
    if response.status_code == 200:
        permissions = response.json()
        requisition_perms = []
        
        for perm in permissions:
            perm_name = perm.get('nome', '')
            if perm_name.startswith('requisicoes.') or perm_name.startswith('requisicoes_compras.'):
                requisition_perms.append(perm.get('id'))
                print(f"📋 Encontrada permissão: {perm_name} (ID: {perm.get('id')})")
        
        return requisition_perms
    
    return []

def add_permissions_to_role(token: str, role_id: int, permission_ids: List[int]) -> bool:
    """Adicionar permissões à função"""
    headers = {"Authorization": f"Bearer {token}"}
    
    success_count = 0
    
    for perm_id in permission_ids:
        response = requests.post(f"{API_URL}/funcoes/{role_id}/permissoes/{perm_id}", headers=headers)
        
        if response.status_code in [200, 201]:
            success_count += 1
            print(f"✅ Permissão {perm_id} adicionada com sucesso")
        elif response.status_code == 400 and "já possui" in response.text:
            success_count += 1
            print(f"ℹ️ Permissão {perm_id} já existe na função")
        else:
            print(f"❌ Erro ao adicionar permissão {perm_id}: {response.status_code} - {response.text}")
    
    return success_count == len(permission_ids)

def main():
    """Função principal"""
    print("🚀 Adicionando permissões de requisições ao administrador...")
    
    # Fazer login
    token = login_admin()
    
    if not token:
        print("❌ Não foi possível obter token de acesso")
        return
    
    # Obter ID da função Administrador
    admin_role_id = get_admin_role_id(token)
    
    if not admin_role_id:
        print("❌ Não foi possível encontrar a função Administrador")
        return
    
    print(f"📋 ID da função Administrador: {admin_role_id}")
    
    # Obter permissões de requisições
    requisition_permissions = get_requisitions_permissions(token)
    
    if not requisition_permissions:
        print("❌ Não foram encontradas permissões de requisições")
        return
    
    print(f"📋 Encontradas {len(requisition_permissions)} permissões de requisições")
    
    # Adicionar permissões à função
    success = add_permissions_to_role(token, admin_role_id, requisition_permissions)
    
    if success:
        print("✅ Todas as permissões foram adicionadas com sucesso!")
    else:
        print("⚠️ Algumas permissões podem não ter sido adicionadas")
    
    print("\n🎉 Processo concluído!")

if __name__ == "__main__":
    main()