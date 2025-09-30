#!/usr/bin/env python3
"""
Script para verificar usuários no sistema
"""

import requests
import json
import sys

API_BASE_URL = "http://localhost:8000"

def test_login_user(email, senha="123456"):
    """Testa o login de um usuário específico"""
    print(f"\n🔐 Testando login do usuário {email}...")
    
    try:
        response = requests.post(
            f"{API_BASE_URL}/api/auth/login",
            json={
                "email": email,
                "senha": senha
            },
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Login de {email} realizado com sucesso!")
            print(f"Dados do usuário: {json.dumps(data['user'], indent=2, ensure_ascii=False)}")
            return data['access_token'], data['user']
        else:
            print(f"❌ Erro no login de {email}: {response.status_code}")
            print(f"Resposta: {response.text}")
            return None, None
            
    except Exception as e:
        print(f"❌ Erro na requisição de login de {email}: {e}")
        return None, None

def test_auth_me(token):
    """Testa o endpoint /api/auth/me"""
    print("\n👤 Testando endpoint /api/auth/me...")
    
    try:
        response = requests.get(
            f"{API_BASE_URL}/api/auth/me",
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
        )
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Endpoint /api/auth/me funcionando!")
            print(f"Dados do usuário: {json.dumps(data, indent=2, ensure_ascii=False)}")
            return data
        else:
            print(f"❌ Erro no /api/auth/me: {response.status_code}")
            print(f"Resposta: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Erro na requisição /api/auth/me: {e}")
        return None

def main():
    print("🚀 Verificando usuário Maria Santos...\n")
    
    # Tentar fazer login com Maria Santos
    emails_to_try = [
        "maria.santos@empresa.com",
        "rh@teste.com",
        "admin@teste.com"
    ]
    
    for email in emails_to_try:
        print(f"\n{'='*60}")
        print(f"Testando usuário: {email}")
        print(f"{'='*60}")
        
        token, user_data = test_login_user(email)
        
        if token:
            print(f"\n📊 Análise do usuário {email}:")
            print(f"  - ID: {user_data.get('id')}")
            print(f"  - Nome: {user_data.get('nome')}")
            print(f"  - Email: {user_data.get('email')}")
            print(f"  - Tipo: {user_data.get('tipo', 'NÃO DEFINIDO')}")
            print(f"  - Departamento ID: {user_data.get('departamento_id')}")
            print(f"  - Funções: {user_data.get('funcoes', [])}")
            print(f"  - Permissões: {user_data.get('permissoes', [])}")
            
            # Testar endpoint /me
            me_data = test_auth_me(token)
            if me_data:
                print(f"\n📊 Dados do /me para {email}:")
                print(f"  - ID: {me_data.get('id')}")
                print(f"  - Nome: {me_data.get('nome')}")
                print(f"  - Email: {me_data.get('email')}")
                print(f"  - Tipo: {me_data.get('tipo', 'NÃO DEFINIDO')}")
                print(f"  - Departamento ID: {me_data.get('departamento_id')}")
                print(f"  - Funções: {me_data.get('funcoes', [])}")
                print(f"  - Permissões: {me_data.get('permissoes', [])}")
            
            # Verificar permissões de requisições
            permissoes = user_data.get('permissoes', [])
            requisicoes_perms = [p for p in permissoes if 'requisicoes' in p.lower()]
            
            print(f"\n🎯 Verificação de permissões de requisições:")
            if requisicoes_perms:
                print(f"✅ Permissões de requisições: {requisicoes_perms}")
            else:
                print("❌ Nenhuma permissão de requisições encontrada")
                print(f"Todas as permissões: {permissoes}")
            
            # Verificar se o tipo é 'rh'
            tipo = user_data.get('tipo')
            if tipo == 'rh':
                print("✅ Tipo 'rh' confirmado - deveria ter acesso às requisições")
            else:
                print(f"⚠️ Tipo '{tipo}' - verificando sistema de permissões legadas")
        
        print("\n" + "="*60)

if __name__ == "__main__":
    main()