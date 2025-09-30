#!/usr/bin/env python3
"""
Script para listar usuários e suas permissões
"""

import requests
import json
from typing import Dict, Any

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

def list_users(token: str) -> None:
    """Listar todos os usuários"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/usuarios", headers=headers)
    
    if response.status_code == 200:
        users = response.json()
        print(f"\n👥 Usuários encontrados ({len(users)}):")
        print("=" * 60)
        
        for user in users:
            print(f"\n📧 Email: {user.get('email', 'N/A')}")
            print(f"👤 Nome: {user.get('nome', 'N/A')}")
            print(f"🏢 Departamento ID: {user.get('departamento_id', 'N/A')}")
            print(f"✅ Ativo: {user.get('ativo', 'N/A')}")
            
            # Listar funções
            if 'funcoes' in user and user['funcoes']:
                print(f"🎭 Funções:")
                for funcao in user['funcoes']:
                    print(f"  - {funcao.get('nome', 'N/A')}")
                    
                    # Listar permissões da função
                    if 'permissoes' in funcao and funcao['permissoes']:
                        print(f"    Permissões:")
                        for perm in funcao['permissoes']:
                            if isinstance(perm, dict):
                                print(f"      • {perm.get('nome', 'N/A')}")
                            else:
                                print(f"      • {perm}")
            else:
                print(f"🎭 Funções: Nenhuma")
            
            print("-" * 40)
    else:
        print(f"❌ Erro ao listar usuários: {response.status_code} - {response.text}")

def list_permissions(token: str) -> None:
    """Listar todas as permissões disponíveis"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/permissoes", headers=headers)
    
    if response.status_code == 200:
        permissions = response.json()
        print(f"\n🔐 Permissões disponíveis ({len(permissions)}):")
        print("=" * 60)
        
        # Agrupar por categoria
        categories = {}
        for perm in permissions:
            category = perm.get('nome', '').split('.')[0] if '.' in perm.get('nome', '') else 'outros'
            if category not in categories:
                categories[category] = []
            categories[category].append(perm)
        
        for category, perms in sorted(categories.items()):
            print(f"\n📂 {category.upper()}:")
            for perm in perms:
                print(f"  • {perm.get('nome', 'N/A')} - {perm.get('descricao', 'N/A')}")
    else:
        print(f"❌ Erro ao listar permissões: {response.status_code} - {response.text}")

def main():
    """Função principal"""
    print("🚀 Listando usuários e permissões...")
    
    # Fazer login
    token = login_admin()
    
    if token:
        # Listar usuários
        list_users(token)
        
        # Listar permissões
        list_permissions(token)
    else:
        print("❌ Não foi possível obter token de acesso")
    
    print("\n🎉 Listagem concluída!")

if __name__ == "__main__":
    main()