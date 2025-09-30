#!/usr/bin/env python3
"""
Script para testar as permissões do usuário RH no frontend
"""

import requests
import json

# Configurações
BASE_URL = "http://localhost:8000"
LOGIN_URL = f"{BASE_URL}/api/auth/login"
USER_INFO_URL = f"{BASE_URL}/api/auth/me"

def login(email, password):
    """Realiza login e retorna o token"""
    try:
        response = requests.post(LOGIN_URL, json={
            "email": email,
            "senha": password
        })
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Login realizado com sucesso!")
            print(f"   Token: {data.get('access_token', 'N/A')[:50]}...")
            return data.get('access_token')
        else:
            print(f"❌ Erro no login: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Erro na requisição de login: {e}")
        return None

def get_user_info(token):
    """Obtém informações do usuário logado"""
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(USER_INFO_URL, headers=headers)
        
        if response.status_code == 200:
            user_data = response.json()
            print(f"\n📋 Informações do usuário:")
            print(f"   Nome: {user_data.get('nome', 'N/A')}")
            print(f"   Email: {user_data.get('email', 'N/A')}")
            print(f"   Departamento: {user_data.get('departamento', {}).get('nome', 'N/A')}")
            print(f"   Tipo: {user_data.get('tipo', 'N/A')}")
            
            # Verificar funções
            funcoes = user_data.get('funcoes', [])
            print(f"\n🔧 Funções ({len(funcoes)}):")
            for funcao in funcoes:
                print(f"   - {funcao.get('nome', 'N/A')}")
            
            # Verificar permissões
            permissoes = user_data.get('permissoes', [])
            print(f"\n🔑 Permissões ({len(permissoes)}):")
            requisicoes_perms = []
            for perm in permissoes:
                if isinstance(perm, dict):
                    nome = perm.get('nome', '')
                elif isinstance(perm, str):
                    nome = perm
                else:
                    nome = str(perm)
                
                print(f"   - {nome}")
                if 'requisic' in nome.lower():
                    requisicoes_perms.append(nome)
            
            print(f"\n📋 Permissões de requisições encontradas ({len(requisicoes_perms)}):")
            for perm in requisicoes_perms:
                print(f"   - {perm}")
            
            # Verificar especificamente a permissão requisicoes.visualizar
            has_visualizar = any('requisicoes.visualizar' in str(perm) for perm in permissoes)
            print(f"\n🔍 Tem permissão 'requisicoes.visualizar': {has_visualizar}")
            
            return user_data
            
        else:
            print(f"❌ Erro ao obter informações do usuário: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Erro na requisição de informações do usuário: {e}")
        return None

def main():
    print("🧪 Testando permissões do usuário RH no frontend")
    print("=" * 50)
    
    # Credenciais do usuário RH de teste
    email = "rh@teste.com"
    password = "123456"
    
    print(f"📧 Fazendo login com: {email}")
    
    # Fazer login
    token = login(email, password)
    if not token:
        print("❌ Não foi possível fazer login. Encerrando teste.")
        return
    
    # Obter informações do usuário
    user_info = get_user_info(token)
    if not user_info:
        print("❌ Não foi possível obter informações do usuário.")
        return
    
    print("\n✅ Teste concluído!")

if __name__ == "__main__":
    main()