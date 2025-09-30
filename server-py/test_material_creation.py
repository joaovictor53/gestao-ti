#!/usr/bin/env python3

import requests
import json

def test_material_creation():
    """Testa a criação de material de expediente após correção das permissões"""
    
    base_url = "http://localhost:8000"
    
    # 1. Fazer login com usuário RH
    login_data = {
        "email": "rh@teste.com",
        "senha": "123456"
    }
    
    print("1. Fazendo login com usuário RH...")
    login_response = requests.post(f"{base_url}/api/auth/login", json=login_data)
    
    if login_response.status_code != 200:
        print(f"❌ Erro no login: {login_response.status_code} - {login_response.text}")
        return
    
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    print("✅ Login realizado com sucesso!")
    
    # 2. Verificar permissões do usuário
    print("\n2. Verificando permissões do usuário...")
    me_response = requests.get(f"{base_url}/api/auth/me", headers=headers)
    
    if me_response.status_code == 200:
        user_data = me_response.json()
        print(f"Usuário: {user_data['nome']} ({user_data['email']})")
        print(f"Departamento: {user_data.get('departamento', {}).get('nome', 'N/A')}")
    
    # 3. Tentar criar material de expediente
    print("\n3. Tentando criar material de expediente...")
    
    material_data = {
        "nome": "Papel A4 Teste",
        "descricao": "Papel A4 para teste de criação",
        "categoria": "MATERIAL_EXPEDIENTE",
        "unidade_medida": "RESMA",
        "codigo_interno": "PA4-TEST-001",
        "estoque_minimo": 5,
        "estoque_atual": 10,
        "preco_unitario": 25.50
    }
    
    create_response = requests.post(
        f"{base_url}/api/almoxarifado/materiais", 
        json=material_data, 
        headers=headers
    )
    
    print(f"Status da criação: {create_response.status_code}")
    
    if create_response.status_code == 201:
        print("✅ Material criado com sucesso!")
        material = create_response.json()
        print(f"ID: {material['id']}")
        print(f"Nome: {material['nome']}")
        print(f"Categoria: {material['categoria']}")
        print(f"Código: {material['codigo_interno']}")
    else:
        print(f"❌ Erro na criação: {create_response.text}")
    
    # 4. Listar materiais para verificar
    print("\n4. Listando materiais...")
    list_response = requests.get(f"{base_url}/api/almoxarifado/materiais", headers=headers)
    
    if list_response.status_code == 200:
        materiais = list_response.json()
        print(f"Total de materiais: {len(materiais)}")
        
        # Mostrar apenas materiais de expediente
        expediente_materials = [m for m in materiais if m['categoria'] == 'MATERIAL_EXPEDIENTE']
        print(f"Materiais de expediente: {len(expediente_materials)}")
        
        for material in expediente_materials[-3:]:  # Últimos 3
            print(f"  - {material['nome']} ({material['codigo_interno']})")
    else:
        print(f"❌ Erro ao listar materiais: {list_response.status_code}")

if __name__ == "__main__":
    test_material_creation()