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

def get_permissions(token):
    """Lista todas as permissões"""
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/api/permissoes", headers=headers)
    
    if response.status_code == 200:
        return response.json()
    else:
        print(f"❌ Erro ao buscar permissões: {response.status_code} - {response.text}")
        return []

def get_roles(token):
    """Lista todas as funções"""
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/api/funcoes", headers=headers)
    
    if response.status_code == 200:
        return response.json()
    else:
        print(f"❌ Erro ao buscar funções: {response.status_code} - {response.text}")
        return []

def create_role(token, nome, descricao, permission_ids):
    """Cria uma nova função com permissões"""
    headers = {"Authorization": f"Bearer {token}"}
    data = {
        "nome": nome,
        "descricao": descricao,
        "permissoes": permission_ids
    }
        
    response = requests.post(f"{BASE_URL}/api/funcoes", json=data, headers=headers)
    
    if response.status_code == 201:
        print(f"✅ Função '{nome}' criada com sucesso")
        return response.json()
    else:
        print(f"❌ Erro ao criar função '{nome}': {response.status_code} - {response.text}")
        return None

def update_user_roles(token, user_id, role_ids):
    """Atualiza as funções de um usuário"""
    headers = {"Authorization": f"Bearer {token}"}
    data = {
        "funcao_ids": role_ids
    }
        
    response = requests.put(f"{BASE_URL}/api/usuarios/{user_id}/funcoes", json=data, headers=headers)
    
    if response.status_code == 200:
        print(f"✅ Funções do usuário atualizadas com sucesso")
        return response.json()
    else:
        print(f"❌ Erro ao atualizar funções do usuário: {response.status_code} - {response.text}")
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

def main():
    print("🔧 Criando função RH com permissões de requisições...")
    
    # Login como admin
    token = login(ADMIN_EMAIL, ADMIN_PASSWORD)
    if not token:
        return
    
    print("✅ Login realizado com sucesso")
    
    # Buscar permissões de requisições
    permissions = get_permissions(token)
    requisicoes_permissions = [p for p in permissions if 'requisicoes' in p['nome']]
    
    print(f"📋 Permissões de requisições encontradas: {len(requisicoes_permissions)}")
    for perm in requisicoes_permissions:
        print(f"  - {perm['nome']} (ID: {perm['id']})")
    
    # Verificar se função RH já existe
    roles = get_roles(token)
    rh_role = None
    for role in roles:
        if role['nome'].lower() == 'rh':
            rh_role = role
            break
    
    if rh_role:
        print(f"✅ Função RH já existe: {rh_role['nome']} (ID: {rh_role['id']})")
    else:
        # Criar função RH
        permission_ids = [p['id'] for p in requisicoes_permissions]
        rh_role = create_role(token, "RH", "Recursos Humanos - Gestão de requisições", permission_ids)
        
        if not rh_role:
            print("❌ Falha ao criar função RH")
            return
    
    # Buscar usuário Maria Santos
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
    
    # Atribuir função RH à Maria
    print(f"🔧 Atribuindo função RH à Maria Santos...")
    result = update_user_roles(token, maria['id'], [rh_role['id']])
    
    if result:
        print(f"✅ Função RH atribuída com sucesso!")
        print(f"   - Usuário: {maria['nome']}")
        print(f"   - Função: {rh_role['nome']}")
        print(f"   - Permissões incluídas: {len(requisicoes_permissions)}")
    else:
        print("❌ Falha ao atribuir função RH")

if __name__ == "__main__":
    main()