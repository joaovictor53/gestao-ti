#!/usr/bin/env python3
"""
Script para verificar as permissões da função RH
"""

import requests
import json

# Configurações
BASE_URL = "http://localhost:8000"
LOGIN_URL = f"{BASE_URL}/api/auth/login"
FUNCOES_URL = f"{BASE_URL}/api/funcoes"
PERMISSOES_URL = f"{BASE_URL}/api/permissoes"

def login():
    """Realiza login como admin"""
    try:
        response = requests.post(LOGIN_URL, json={
            "email": "admin@teste.com",
            "senha": "123456"
        })
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Login realizado com sucesso!")
            return data.get('access_token')
        else:
            print(f"❌ Erro no login: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Erro na requisição de login: {e}")
        return None

def get_funcoes(token):
    """Obtém todas as funções"""
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(FUNCOES_URL, headers=headers)
        
        if response.status_code == 200:
            return response.json()
        else:
            print(f"❌ Erro ao obter funções: {response.status_code} - {response.text}")
            return []
            
    except Exception as e:
        print(f"❌ Erro na requisição de funções: {e}")
        return []

def get_permissoes(token):
    """Obtém todas as permissões"""
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(PERMISSOES_URL, headers=headers)
        
        if response.status_code == 200:
            return response.json()
        else:
            print(f"❌ Erro ao obter permissões: {response.status_code} - {response.text}")
            return []
            
    except Exception as e:
        print(f"❌ Erro na requisição de permissões: {e}")
        return []

def update_funcao_permissions(token, funcao_id, permissao_ids):
    """Atualiza as permissões de uma função"""
    try:
        headers = {"Authorization": f"Bearer {token}"}
        url = f"{FUNCOES_URL}/{funcao_id}"
        
        payload = {
            "permissao_ids": permissao_ids
        }
        
        response = requests.put(url, headers=headers, json=payload)
        
        if response.status_code == 200:
            print(f"✅ Permissões da função atualizadas com sucesso!")
            return True
        else:
            print(f"❌ Erro ao atualizar permissões da função: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Erro na requisição de atualização: {e}")
        return False

def main():
    print("🔍 Verificando permissões da função RH")
    print("=" * 50)
    
    # Fazer login
    token = login()
    if not token:
        print("❌ Não foi possível fazer login. Encerrando.")
        return
    
    # Obter todas as funções
    funcoes = get_funcoes(token)
    print(f"\n📋 Funções encontradas ({len(funcoes)}):")
    
    rh_funcao = None
    for funcao in funcoes:
        print(f"   - {funcao.get('nome', 'N/A')} (ID: {funcao.get('id', 'N/A')})")
        if funcao.get('nome') == 'RH':
            rh_funcao = funcao
    
    if not rh_funcao:
        print("❌ Função RH não encontrada!")
        return
    
    print(f"\n🔧 Função RH encontrada:")
    print(f"   ID: {rh_funcao.get('id')}")
    print(f"   Nome: {rh_funcao.get('nome')}")
    print(f"   Descrição: {rh_funcao.get('descricao', 'N/A')}")
    
    # Verificar permissões da função RH
    rh_permissoes = rh_funcao.get('permissoes', [])
    print(f"\n🔑 Permissões da função RH ({len(rh_permissoes)}):")
    requisicoes_perms = []
    for perm in rh_permissoes:
        nome = perm.get('nome', 'N/A')
        print(f"   - {nome}")
        if 'requisic' in nome.lower():
            requisicoes_perms.append(perm)
    
    print(f"\n📋 Permissões de requisições na função RH ({len(requisicoes_perms)}):")
    for perm in requisicoes_perms:
        print(f"   - {perm.get('nome', 'N/A')}")
    
    # Obter todas as permissões disponíveis
    todas_permissoes = get_permissoes(token)
    print(f"\n🔍 Verificando permissões de requisições disponíveis:")
    
    requisicoes_disponiveis = []
    for perm in todas_permissoes:
        nome = perm.get('nome', '')
        if 'requisic' in nome.lower():
            requisicoes_disponiveis.append(perm)
            print(f"   - {nome} (ID: {perm.get('id')})")
    
    if requisicoes_disponiveis and len(requisicoes_perms) == 0:
        print(f"\n⚠️  A função RH não tem permissões de requisições!")
        print(f"   Vou adicionar as {len(requisicoes_disponiveis)} permissões de requisições à função RH...")
        
        # Obter IDs das permissões atuais da função RH
        current_perm_ids = [p.get('id') for p in rh_permissoes]
        
        # Adicionar IDs das permissões de requisições
        requisicoes_ids = [p.get('id') for p in requisicoes_disponiveis]
        all_perm_ids = current_perm_ids + requisicoes_ids
        
        print(f"   Permissões atuais: {len(current_perm_ids)}")
        print(f"   Permissões de requisições: {len(requisicoes_ids)}")
        print(f"   Total de permissões: {len(all_perm_ids)}")
        
        # Atualizar a função RH
        if update_funcao_permissions(token, rh_funcao.get('id'), all_perm_ids):
            print(f"✅ Função RH atualizada com permissões de requisições!")
        else:
            print(f"❌ Falha ao atualizar a função RH.")
    
    elif len(requisicoes_perms) > 0:
        print(f"✅ A função RH já possui {len(requisicoes_perms)} permissões de requisições!")
    
    print("\n✅ Verificação concluída!")

if __name__ == "__main__":
    main()