#!/usr/bin/env python3
"""
Teste específico do endpoint de requisições de material
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_material_endpoint():
    """Testar especificamente o endpoint de material"""
    print("🧪 TESTE DO ENDPOINT DE MATERIAL")
    print("=" * 50)
    
    # 1. Login
    print("\n1️⃣ Fazendo login...")
    login_data = {
        "email": "admin@teste.com",
        "senha": "admin123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data, timeout=10)
        if response.status_code != 200:
            print(f"❌ Erro no login: {response.status_code}")
            print(f"Resposta: {response.text}")
            return
        
        token = response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        print("✅ Login realizado com sucesso")
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Erro de conexão no login: {e}")
        return
    
    # 2. Testar endpoint geral primeiro
    print("\n2️⃣ Testando GET /api/requisicoes (geral)...")
    try:
        response = requests.get(f"{BASE_URL}/api/requisicoes", headers=headers, timeout=10)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            requisicoes = response.json()
            print(f"✅ Encontradas {len(requisicoes)} requisições")
        else:
            print(f"❌ Erro: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Erro de conexão: {e}")
    
    # 3. Testar endpoint de material
    print("\n3️⃣ Testando GET /api/requisicoes/material...")
    try:
        response = requests.get(f"{BASE_URL}/api/requisicoes/material", headers=headers, timeout=10)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            requisicoes_material = response.json()
            print(f"✅ Encontradas {len(requisicoes_material)} requisições de material")
            if requisicoes_material:
                print(f"   Primeira requisição: ID {requisicoes_material[0]['id']} - Tipo: {requisicoes_material[0]['tipo']}")
        else:
            print(f"❌ Erro: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Erro de conexão: {e}")
    
    # 4. Testar com parâmetros de query
    print("\n4️⃣ Testando GET /api/requisicoes/material com parâmetros...")
    try:
        response = requests.get(f"{BASE_URL}/api/requisicoes/material?status=PENDENTE", headers=headers, timeout=10)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            requisicoes_material = response.json()
            print(f"✅ Encontradas {len(requisicoes_material)} requisições de material pendentes")
        else:
            print(f"❌ Erro: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Erro de conexão: {e}")
    
    # 5. Verificar se o servidor está respondendo
    print("\n5️⃣ Testando conectividade básica...")
    try:
        response = requests.get(f"{BASE_URL}/", timeout=5)
        print(f"Status da raiz: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Servidor não está respondendo: {e}")

if __name__ == "__main__":
    test_material_endpoint()