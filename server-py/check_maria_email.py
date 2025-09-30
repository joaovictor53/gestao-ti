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

def main():
    print("🔍 Verificando email da Maria Santos...")
    
    # Login como admin
    token = login(ADMIN_EMAIL, ADMIN_PASSWORD)
    if not token:
        return
    
    print("✅ Login realizado com sucesso")
    
    # Buscar usuários
    users = get_users(token)
    
    print(f"📋 Usuários encontrados: {len(users)}")
    for user in users:
        print(f"  - ID: {user['id']}")
        print(f"    Nome: {user['nome']}")
        print(f"    Email: {user['email']}")
        print(f"    Ativo: {user.get('ativo', 'N/A')}")
        print(f"    Funções: {len(user.get('funcoes', []))}")
        for funcao in user.get('funcoes', []):
            print(f"      - {funcao.get('nome', 'N/A')}")
        print()

if __name__ == "__main__":
    main()