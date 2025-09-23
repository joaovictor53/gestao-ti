#!/usr/bin/env python3
"""
Script para testar os endpoints do almoxarifado
"""

import requests
import json

def test_endpoints():
    """Testar endpoints do almoxarifado"""
    print("=== TESTE DOS ENDPOINTS DO ALMOXARIFADO ===")
    print()
    
    base_url = "http://localhost:8000"
    
    # Primeiro, fazer login para obter token
    print("1. Fazendo login...")
    login_data = {
        "email": "admin@teste.com",
        "senha": "123456"
    }
    
    try:
        response = requests.post(f"{base_url}/api/auth/login", json=login_data)
        if response.status_code == 200:
            token = response.json().get("access_token")
            headers = {"Authorization": f"Bearer {token}"}
            print("✅ Login realizado com sucesso!")
        else:
            print(f"❌ Erro no login: {response.status_code} - {response.text}")
            return
    except Exception as e:
        print(f"❌ Erro na conexão para login: {e}")
        return
    
    print()
    
    # Testar endpoint de materiais
    print("2. Testando endpoint /api/almoxarifado/materiais...")
    try:
        response = requests.get(f"{base_url}/api/almoxarifado/materiais", headers=headers)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            materiais = response.json()
            print(f"✅ Sucesso! Encontrados {len(materiais)} materiais")
            for material in materiais[:3]:  # Mostrar apenas os 3 primeiros
                print(f"  - {material['nome']} ({material['categoria']})")
        else:
            print(f"❌ Erro: {response.text}")
    except Exception as e:
        print(f"❌ Erro na conexão: {e}")
    
    print()
    
    # Testar endpoint de materiais com categoria MATERIAL_LIMPEZA
    print("3. Testando endpoint /api/almoxarifado/materiais?categoria=MATERIAL_LIMPEZA...")
    try:
        response = requests.get(f"{base_url}/api/almoxarifado/materiais?categoria=MATERIAL_LIMPEZA", headers=headers)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            materiais = response.json()
            print(f"✅ Sucesso! Encontrados {len(materiais)} materiais de limpeza")
            for material in materiais:
                print(f"  - {material['nome']} (Qtd: {material['quantidade_atual']})")
        else:
            print(f"❌ Erro: {response.text}")
    except Exception as e:
        print(f"❌ Erro na conexão: {e}")
    
    print()
    
    # Testar endpoint de movimentações
    print("4. Testando endpoint /api/almoxarifado/movimentacoes?limit=50...")
    try:
        response = requests.get(f"{base_url}/api/almoxarifado/movimentacoes?limit=50", headers=headers)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            movimentacoes = response.json()
            print(f"✅ Sucesso! Encontradas {len(movimentacoes)} movimentações")
            for mov in movimentacoes[:3]:  # Mostrar apenas as 3 primeiras
                print(f"  - Material ID {mov['material_id']}: {mov['tipo']} de {mov['quantidade']} unidades")
        else:
            print(f"❌ Erro: {response.text}")
    except Exception as e:
        print(f"❌ Erro na conexão: {e}")
    
    print()
    print("=== TESTE CONCLUÍDO ===")

if __name__ == "__main__":
    test_endpoints()