#!/usr/bin/env python3

import requests
import json

# Configurações
BASE_URL = "http://localhost:8000"
MARIA_EMAIL = "rh@teste.com"
MARIA_PASSWORD = "123456"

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

def get_user_info(token):
    """Obtém informações do usuário logado"""
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/api/auth/me", headers=headers)
    
    if response.status_code == 200:
        return response.json()
    else:
        print(f"❌ Erro ao buscar informações do usuário: {response.status_code} - {response.text}")
        return None

def test_requisicoes_access(token):
    """Testa o acesso às requisições"""
    headers = {"Authorization": f"Bearer {token}"}
    
    # Testar listagem de requisições
    print("🔍 Testando acesso às requisições...")
    response = requests.get(f"{BASE_URL}/api/requisicoes", headers=headers)
    
    if response.status_code == 200:
        requisicoes = response.json()
        print(f"✅ Acesso às requisições: OK - {len(requisicoes)} requisições encontradas")
        return True
    else:
        print(f"❌ Erro ao acessar requisições: {response.status_code} - {response.text}")
        return False

def main():
    print("🧪 Testando permissões da Maria Santos...")
    
    # Login como Maria
    token = login(MARIA_EMAIL, MARIA_PASSWORD)
    if not token:
        print("❌ Falha no login da Maria Santos")
        return
    
    print("✅ Login da Maria Santos realizado com sucesso")
    
    # Obter informações do usuário
    user_info = get_user_info(token)
    if user_info:
        print(f"👤 Usuário: {user_info.get('nome', 'N/A')}")
        print(f"📧 Email: {user_info.get('email', 'N/A')}")
        print(f"🏷️ Tipo: {user_info.get('tipo', 'N/A')}")
        print(f"🏢 Departamento: {user_info.get('departamento', {}).get('nome', 'N/A')}")
        
        # Verificar funções
        funcoes = user_info.get('funcoes', [])
        print(f"🎭 Funções: {len(funcoes)}")
        for funcao in funcoes:
            print(f"  - {funcao.get('nome', 'N/A')}: {funcao.get('descricao', 'N/A')}")
            permissoes = funcao.get('permissoes', [])
            print(f"    Permissões: {len(permissoes)}")
            for perm in permissoes:
                if 'requisicoes' in perm.get('nome', ''):
                    print(f"      ✓ {perm.get('nome', 'N/A')}")
        
        # Verificar permissões diretas
        permissoes = user_info.get('permissoes', [])
        print(f"🔑 Permissões diretas: {len(permissoes)}")
        
        # Verificar permissões de requisições
        requisicoes_perms = []
        for funcao in funcoes:
            for perm in funcao.get('permissoes', []):
                if isinstance(perm, dict) and 'requisicoes' in perm.get('nome', ''):
                    requisicoes_perms.append(perm.get('nome'))
                elif isinstance(perm, str) and 'requisicoes' in perm:
                    requisicoes_perms.append(perm)
        
        for perm in permissoes:
            if isinstance(perm, dict) and 'requisicoes' in perm.get('nome', ''):
                requisicoes_perms.append(perm.get('nome'))
            elif isinstance(perm, str) and 'requisicoes' in perm:
                requisicoes_perms.append(perm)
        
        print(f"🎯 Permissões de requisições: {len(set(requisicoes_perms))}")
        for perm in set(requisicoes_perms):
            print(f"  ✓ {perm}")
    
    # Testar acesso às requisições
    print(f"\n" + "="*50)
    success = test_requisicoes_access(token)
    
    if success:
        print(f"\n🎉 SUCESSO! Maria Santos tem acesso às requisições!")
    else:
        print(f"\n❌ FALHA! Maria Santos não consegue acessar as requisições.")

if __name__ == "__main__":
    main()