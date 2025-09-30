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

def get_all_permissions(token):
    """Lista todas as permissões do sistema"""
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/api/permissoes", headers=headers)
    
    if response.status_code == 200:
        return response.json()
    else:
        print(f"❌ Erro ao buscar permissões: {response.status_code} - {response.text}")
        return []

def create_permission(token, nome, descricao, categoria=None):
    """Cria uma nova permissão"""
    headers = {"Authorization": f"Bearer {token}"}
    data = {
        "nome": nome,
        "descricao": descricao
    }
    if categoria:
        data["categoria"] = categoria
        
    response = requests.post(f"{BASE_URL}/api/permissoes", json=data, headers=headers)
    
    if response.status_code == 201:
        print(f"✅ Permissão '{nome}' criada com sucesso")
        return response.json()
    else:
        print(f"❌ Erro ao criar permissão '{nome}': {response.status_code} - {response.text}")
        return None

def main():
    print("🔍 Verificando permissões de requisições...")
    
    # Login como admin
    token = login(ADMIN_EMAIL, ADMIN_PASSWORD)
    if not token:
        return
    
    print("✅ Login realizado com sucesso")
    
    # Buscar todas as permissões
    permissions = get_all_permissions(token)
    
    # Verificar permissões de requisições
    requisicoes_permissions = [p for p in permissions if 'requisicoes' in p['nome'].lower()]
    
    print(f"\n📋 Permissões de requisições encontradas: {len(requisicoes_permissions)}")
    for perm in requisicoes_permissions:
        print(f"  - {perm['nome']}: {perm['descricao']}")
    
    # Permissões necessárias
    required_permissions = [
        ("requisicoes.visualizar", "Visualizar requisições", "requisicoes"),
        ("requisicoes.criar", "Criar requisições", "requisicoes"),
        ("requisicoes.editar", "Editar requisições", "requisicoes"),
        ("requisicoes.aprovar", "Aprovar requisições", "requisicoes"),
        ("requisicoes.rejeitar", "Rejeitar requisições", "requisicoes"),
        ("requisicoes.gerenciar", "Gerenciar requisições", "requisicoes"),
        ("requisicoes.atender", "Atender requisições", "requisicoes"),
        ("requisicoes.cancelar", "Cancelar requisições", "requisicoes")
    ]
    
    existing_names = [p['nome'] for p in requisicoes_permissions]
    
    print(f"\n🔧 Criando permissões faltantes...")
    for nome, descricao, categoria in required_permissions:
        if nome not in existing_names:
            print(f"Criando: {nome}")
            create_permission(token, nome, descricao, categoria)
        else:
            print(f"✅ Já existe: {nome}")
    
    print(f"\n✅ Verificação concluída!")

if __name__ == "__main__":
    main()