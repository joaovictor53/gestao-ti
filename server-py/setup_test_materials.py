#!/usr/bin/env python3
"""
Script para configurar materiais de teste para requisições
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

def check_materials(token: str):
    """Verificar materiais existentes"""
    headers = {"Authorization": f"Bearer {token}"}
    
    response = requests.get(f"{API_URL}/almoxarifado/materiais", headers=headers)
    
    if response.status_code == 200:
        materials = response.json()
        print(f"📋 Encontrados {len(materials)} materiais no almoxarifado")
        
        if materials:
            print("📦 Primeiros materiais:")
            for i, material in enumerate(materials[:3]):
                print(f"  {i+1}. ID: {material['id']}, Nome: {material['nome']}")
        
        return materials
    else:
        print(f"❌ Erro ao buscar materiais: {response.status_code} - {response.text}")
        return []

def create_test_material(token: str) -> int:
    """Criar material de teste"""
    headers = {"Authorization": f"Bearer {token}"}
    
    material_data = {
        "nome": "Material de Teste",
        "descricao": "Material criado para testes de requisição",
        "categoria": "LIMPEZA",
        "unidade_medida": "UN",
        "quantidade_atual": 100,
        "quantidade_minima": 10,
        "valor_unitario": "5.50",
        "ativo": True
    }
    
    response = requests.post(f"{API_URL}/almoxarifado/materiais", json=material_data, headers=headers)
    
    if response.status_code in [200, 201]:
        material = response.json()
        print(f"✅ Material de teste criado: ID {material['id']}")
        return material['id']
    else:
        print(f"❌ Erro ao criar material: {response.status_code} - {response.text}")
        return None

def test_requisitions_with_valid_data(token: str, material_id: int):
    """Testar requisições com dados válidos"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print(f"\n🧪 Testando requisições com material ID {material_id}")
    
    # Testar requisição de material
    material_data = {
        "departamento_id": 1,
        "justificativa": "Teste automatizado de requisição de material",
        "itens": [
            {
                "material_id": material_id,
                "quantidade_solicitada": 5
            }
        ]
    }
    
    response = requests.post(f"{API_URL}/requisicoes/material", json=material_data, headers=headers)
    print(f"  POST /requisicoes/material: {response.status_code}")
    if response.status_code >= 400:
        print(f"    Erro: {response.text[:100]}")
    
    # Testar requisição de compras
    compras_data = {
        "departamento_id": 1,
        "justificativa": "Teste automatizado de requisição de compras",
        "descricao_materiais": "Material de teste para compra",
        "justificativa_compra": "Necessário para teste automatizado",
        "valor_estimado": "100.50",  # String como esperado
        "urgencia": "NORMAL"
    }
    
    response = requests.post(f"{API_URL}/requisicoes/compras", json=compras_data, headers=headers)
    print(f"  POST /requisicoes/compras: {response.status_code}")
    if response.status_code >= 400:
        print(f"    Erro: {response.text[:100]}")
    
    # Testar listagem de requisições de compras
    response = requests.get(f"{API_URL}/requisicoes/compras", headers=headers)
    print(f"  GET /requisicoes/compras: {response.status_code}")
    if response.status_code >= 400:
        print(f"    Erro: {response.text[:100]}")

def main():
    """Função principal"""
    print("🚀 Configurando materiais de teste para requisições...")
    
    # Fazer login como admin
    token = login_admin()
    
    if not token:
        print("❌ Não foi possível obter token de acesso")
        return
    
    # Verificar materiais existentes
    materials = check_materials(token)
    
    material_id = None
    if materials:
        material_id = materials[0]['id']
    else:
        # Criar material de teste
        material_id = create_test_material(token)
    
    if material_id:
        # Testar requisições com dados válidos
        test_requisitions_with_valid_data(token, material_id)
    
    print("\n🎉 Processo concluído!")

if __name__ == "__main__":
    main()