#!/usr/bin/env python3
"""
Script final para testar requisições com dados válidos
"""

import requests
import json
from typing import Dict, Any, List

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

def login_test_user() -> str:
    """Fazer login como usuário de teste e retornar token"""
    response = requests.post(f"{API_URL}/auth/login", json={
        "email": "teste.requisicoes@teste.com",
        "senha": "123456"
    })
    
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Login usuário teste realizado com sucesso")
        return data["access_token"]
    else:
        print(f"❌ Erro no login usuário teste: {response.status_code} - {response.text}")
        return ""

def get_departments(token: str) -> List[Dict[str, Any]]:
    """Obter departamentos disponíveis"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/departamentos", headers=headers)
    
    if response.status_code == 200:
        departments = response.json()
        print(f"✅ Encontrados {len(departments)} departamentos")
        if departments:
            print("📋 Departamentos disponíveis:")
            for dept in departments[:3]:
                print(f"  - {dept['nome']} (ID: {dept['id']})")
        return departments
    else:
        print(f"❌ Erro ao buscar departamentos: {response.status_code} - {response.text}")
        return []

def get_materials(token: str) -> List[Dict[str, Any]]:
    """Obter materiais disponíveis"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/almoxarifado/materiais", headers=headers)
    
    if response.status_code == 200:
        materials = response.json()
        print(f"✅ Encontrados {len(materials)} materiais")
        if materials:
            print("📦 Materiais disponíveis:")
            for mat in materials[:3]:
                print(f"  - {mat['nome']} (ID: {mat['id']})")
        return materials
    else:
        print(f"❌ Erro ao buscar materiais: {response.status_code} - {response.text}")
        return []

def test_requisitions_comprehensive(token: str, user_type: str, dept_id: int, material_id: int):
    """Testar requisições de forma abrangente"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print(f"\n🧪 Testando requisições para {user_type}")
    print("=" * 50)
    
    # 1. Testar GET requisições de compras (sem parâmetros)
    print("📋 Testando GET /requisicoes/compras...")
    response = requests.get(f"{API_URL}/requisicoes/compras", headers=headers)
    print(f"  Status: {response.status_code}")
    if response.status_code >= 400:
        print(f"  Erro: {response.text[:200]}")
    elif response.status_code == 200:
        data = response.json()
        print(f"  ✅ Sucesso! Encontradas {len(data)} requisições de compras")
    
    # 2. Testar POST requisição de material
    print("\n📝 Testando POST /requisicoes/material...")
    material_data = {
        "departamento_id": dept_id,
        "justificativa": "Teste automatizado de requisição de material",
        "itens": [
            {
                "material_id": material_id,
                "quantidade_solicitada": 2
            }
        ]
    }
    
    response = requests.post(f"{API_URL}/requisicoes/material", json=material_data, headers=headers)
    print(f"  Status: {response.status_code}")
    if response.status_code >= 400:
        print(f"  Erro: {response.text[:200]}")
    elif response.status_code in [200, 201]:
        data = response.json()
        print(f"  ✅ Sucesso! Requisição criada com ID {data.get('id', 'N/A')}")
    
    # 3. Testar POST requisição de compras
    print("\n🛒 Testando POST /requisicoes/compras...")
    compras_data = {
        "departamento_id": dept_id,
        "justificativa": "Teste automatizado de requisição de compras",
        "descricao_materiais": "Material de escritório para teste",
        "justificativa_compra": "Necessário para operações de teste",
        "valor_estimado": "150.75",
        "urgencia": "NORMAL"
    }
    
    response = requests.post(f"{API_URL}/requisicoes/compras", json=compras_data, headers=headers)
    print(f"  Status: {response.status_code}")
    if response.status_code >= 400:
        print(f"  Erro: {response.text[:200]}")
    elif response.status_code in [200, 201]:
        data = response.json()
        print(f"  ✅ Sucesso! Requisição criada com ID {data.get('id', 'N/A')}")

def main():
    """Função principal"""
    print("🚀 Teste final abrangente do sistema de requisições")
    print("=" * 60)
    
    # Login como admin
    admin_token = login_admin()
    if not admin_token:
        print("❌ Não foi possível fazer login como admin")
        return
    
    # Login como usuário de teste
    test_token = login_test_user()
    if not test_token:
        print("❌ Não foi possível fazer login como usuário de teste")
        return
    
    # Obter dados necessários
    departments = get_departments(admin_token)
    materials = get_materials(admin_token)
    
    if not departments:
        print("❌ Nenhum departamento encontrado")
        return
    
    if not materials:
        print("❌ Nenhum material encontrado")
        return
    
    dept_id = departments[0]['id']
    material_id = materials[0]['id']
    
    # Testar com admin
    test_requisitions_comprehensive(admin_token, "Administrador", dept_id, material_id)
    
    # Testar com usuário de teste
    test_requisitions_comprehensive(test_token, "Usuário Teste", dept_id, material_id)
    
    print("\n🎉 Testes finais concluídos!")

if __name__ == "__main__":
    main()