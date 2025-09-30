#!/usr/bin/env python3

import requests
import json

# Configurações
BASE_URL = "http://localhost:8000"
ADMIN_EMAIL = "admin@teste.com"
ADMIN_PASSWORD = "123456"

def login(email, password):
    """Faz login e retorna o token"""
    response = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": email,
        "senha": password
    })
    
    if response.status_code == 200:
        return response.json()["access_token"]
    else:
        print(f"❌ Erro no login: {response.status_code} - {response.text}")
        return None

def get_users(token):
    """Lista todos os usuários"""
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/api/usuarios", headers=headers)
    
    if response.status_code == 200:
        return response.json()
    else:
        print(f"❌ Erro ao buscar usuários: {response.status_code} - {response.text}")
        return []

def get_permissions(token):
    """Lista todas as permissões"""
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/api/permissoes", headers=headers)
    
    if response.status_code == 200:
        return response.json()
    else:
        print(f"❌ Erro ao buscar permissões: {response.status_code} - {response.text}")
        return []

def update_user(token, user_id, data):
    """Atualiza um usuário"""
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.put(f"{BASE_URL}/api/usuarios/{user_id}", json=data, headers=headers)
    
    if response.status_code == 200:
        return response.json()
    else:
        print(f"❌ Erro ao atualizar usuário: {response.status_code} - {response.text}")
        return None

def main():
    print("🔧 Atribuindo permissões de requisições para Maria Santos...")
    
    # Login como admin
    token = login(ADMIN_EMAIL, ADMIN_PASSWORD)
    if not token:
        return
    
    print("✅ Login realizado com sucesso")
    
    # Buscar usuários
    users = get_users(token)
    maria = None
    for user in users:
        if "maria" in user.get("nome", "").lower():
            maria = user
            break
    
    if not maria:
        print("❌ Usuário Maria Santos não encontrado")
        return
    
    print(f"✅ Usuário encontrado: {maria['nome']} (ID: {maria['id']})")
    
    # Buscar permissões de requisições
    permissions = get_permissions(token)
    requisicoes_permissions = [p for p in permissions if 'requisicoes' in p['nome']]
    
    print(f"📋 Permissões de requisições disponíveis: {len(requisicoes_permissions)}")
    for perm in requisicoes_permissions:
        print(f"  - {perm['nome']} (ID: {perm['id']})")
    
    # Permissões atuais do usuário
    current_permissions = maria.get("permissoes", [])
    current_permission_ids = [p["id"] for p in current_permissions]
    
    print(f"\n📋 Permissões atuais da Maria: {len(current_permissions)}")
    
    # Adicionar permissões de requisições
    new_permission_ids = list(current_permission_ids)
    for perm in requisicoes_permissions:
        if perm["id"] not in current_permission_ids:
            new_permission_ids.append(perm["id"])
            print(f"➕ Adicionando: {perm['nome']}")
    
    # Atualizar usuário
    update_data = {
        "nome": maria["nome"],
        "email": maria["email"],
        "tipo": "rh",  # Definindo o tipo como RH
        "departamento_id": maria["departamento_id"],
        "permissoes": new_permission_ids
    }
    
    print(f"\n🔧 Atualizando usuário com {len(new_permission_ids)} permissões...")
    print(f"🏷️ Definindo tipo como 'rh'")
    
    updated_user = update_user(token, maria["id"], update_data)
    
    if updated_user:
        print(f"✅ Usuário atualizado com sucesso!")
        print(f"   - Nome: {updated_user['nome']}")
        print(f"   - Tipo: {updated_user.get('tipo', 'N/A')}")
        print(f"   - Permissões: {len(updated_user.get('permissoes', []))}")
        
        # Verificar permissões de requisições
        user_requisicoes_perms = [p for p in updated_user.get('permissoes', []) if 'requisicoes' in p.get('nome', '')]
        print(f"   - Permissões de requisições: {len(user_requisicoes_perms)}")
        for perm in user_requisicoes_perms:
            print(f"     ✓ {perm['nome']}")
    else:
        print("❌ Falha ao atualizar usuário")

if __name__ == "__main__":
    main()