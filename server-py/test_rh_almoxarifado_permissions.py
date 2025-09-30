#!/usr/bin/env python3
"""
Teste para validar que usuário RH não consegue criar/editar/excluir materiais do almoxarifado
"""

import requests
import json
import sys
import os

# Configuração da API
BASE_URL = "http://localhost:8000"
API_URL = f"{BASE_URL}/api"

def test_rh_almoxarifado_permissions():
    """Testa se usuário RH não consegue acessar endpoints de escrita do almoxarifado"""
    
    print("🧪 Testando permissões de usuário RH no almoxarifado...")
    
    # 1. Fazer login como usuário RH
    print("\n1. Fazendo login como usuário RH...")
    login_data = {
        "email": "rh@test.com",
        "senha": "123456"
    }
    
    try:
        response = requests.post(f"{API_URL}/auth/login", json=login_data)
        if response.status_code != 200:
            print(f"❌ Erro no login: {response.status_code} - {response.text}")
            return False
        
        token = response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        print("✅ Login realizado com sucesso")
        
    except Exception as e:
        print(f"❌ Erro na conexão: {e}")
        return False
    
    # 2. Testar criação de material (deve falhar)
    print("\n2. Testando criação de material (deve falhar)...")
    material_data = {
        "nome": "Material Teste RH",
        "descricao": "Teste de permissão",
        "categoria": "teste",
        "unidade_medida": "un",
        "estoque_atual": 10,
        "estoque_minimo": 5
    }
    
    try:
        response = requests.post(f"{API_URL}/almoxarifado/materiais", json=material_data, headers=headers)
        if response.status_code == 403:
            print("✅ Criação de material bloqueada corretamente (403 Forbidden)")
        else:
            print(f"❌ Criação de material deveria ter sido bloqueada, mas retornou: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Erro no teste de criação: {e}")
        return False
    
    # 3. Testar edição de material (deve falhar)
    print("\n3. Testando edição de material (deve falhar)...")
    update_data = {
        "nome": "Material Editado",
        "descricao": "Teste de edição"
    }
    
    try:
        response = requests.put(f"{API_URL}/almoxarifado/materiais/1", json=update_data, headers=headers)
        if response.status_code == 403:
            print("✅ Edição de material bloqueada corretamente (403 Forbidden)")
        else:
            print(f"❌ Edição de material deveria ter sido bloqueada, mas retornou: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Erro no teste de edição: {e}")
        return False
    
    # 4. Testar exclusão de material (deve falhar)
    print("\n4. Testando exclusão de material (deve falhar)...")
    
    try:
        response = requests.delete(f"{API_URL}/almoxarifado/materiais/1", headers=headers)
        if response.status_code == 403:
            print("✅ Exclusão de material bloqueada corretamente (403 Forbidden)")
        else:
            print(f"❌ Exclusão de material deveria ter sido bloqueada, mas retornou: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Erro no teste de exclusão: {e}")
        return False
    
    # 5. Testar criação de movimentação (deve falhar)
    print("\n5. Testando criação de movimentação (deve falhar)...")
    movimentacao_data = {
        "material_id": 1,
        "tipo": "entrada",
        "quantidade": 5,
        "observacoes": "Teste RH"
    }
    
    try:
        response = requests.post(f"{API_URL}/almoxarifado/movimentacoes", json=movimentacao_data, headers=headers)
        if response.status_code == 403:
            print("✅ Criação de movimentação bloqueada corretamente (403 Forbidden)")
        else:
            print(f"❌ Criação de movimentação deveria ter sido bloqueada, mas retornou: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Erro no teste de movimentação: {e}")
        return False
    
    print("\n✅ Todos os testes de permissão passaram! Usuário RH não consegue criar/editar/excluir materiais do almoxarifado.")
    return True

def main():
    """Função principal"""
    print("🔒 Teste de Permissões RBAC - Usuário RH vs Almoxarifado")
    print("=" * 60)
    
    success = test_rh_almoxarifado_permissions()
    
    if success:
        print("\n🎉 Teste concluído com sucesso!")
        sys.exit(0)
    else:
        print("\n💥 Teste falhou!")
        sys.exit(1)

if __name__ == "__main__":
    main()