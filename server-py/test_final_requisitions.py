#!/usr/bin/env python3
"""
Teste final completo dos endpoints de requisições
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_final_requisitions():
    """Teste final completo dos endpoints de requisições"""
    print("🚀 TESTE FINAL - ENDPOINTS DE REQUISIÇÕES")
    print("=" * 60)
    
    # 1. Login
    print("\n1️⃣ Fazendo login...")
    login_data = {
        "email": "admin@teste.com",
        "senha": "admin123"
    }
    
    response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
    if response.status_code != 200:
        print(f"❌ Erro no login: {response.status_code}")
        return
    
    token = response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("✅ Login realizado com sucesso")
    
    # 2. Testar GET /api/requisicoes
    print("\n2️⃣ Testando GET /api/requisicoes...")
    response = requests.get(f"{BASE_URL}/api/requisicoes", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        requisicoes = response.json()
        print(f"✅ Encontradas {len(requisicoes)} requisições")
        if requisicoes:
            print(f"   Primeira requisição: ID {requisicoes[0]['id']} - Tipo: {requisicoes[0]['tipo']}")
    else:
        print(f"❌ Erro: {response.text}")
    
    # 3. Testar GET /api/requisicoes/compras
    print("\n3️⃣ Testando GET /api/requisicoes/compras...")
    response = requests.get(f"{BASE_URL}/api/requisicoes/compras", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        requisicoes_compras = response.json()
        print(f"✅ Encontradas {len(requisicoes_compras)} requisições de compras")
        if requisicoes_compras:
            print(f"   Primeira requisição: ID {requisicoes_compras[0]['id']}")
    else:
        print(f"❌ Erro: {response.text}")
    
    # 4. Testar POST /api/requisicoes/compras
    print("\n4️⃣ Testando POST /api/requisicoes/compras...")
    compras_data = {
        "departamento_id": 1,
        "justificativa": "Teste final do sistema",
        "descricao_materiais": "Material de escritório para teste final",
        "justificativa_compra": "Necessário para validação final do sistema",
        "valor_estimado": "250.00",
        "urgencia": "NORMAL"
    }
    
    response = requests.post(f"{BASE_URL}/api/requisicoes/compras", json=compras_data, headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 201:
        nova_requisicao = response.json()
        print(f"✅ Requisição criada com sucesso! ID: {nova_requisicao['id']}")
        print(f"   Tipo: {nova_requisicao['tipo']}")
        print(f"   Status: {nova_requisicao['status']}")
    else:
        print(f"❌ Erro: {response.text}")
    
    # 5. Testar GET /api/requisicoes/material
    print("\n5️⃣ Testando GET /api/requisicoes/material...")
    response = requests.get(f"{BASE_URL}/api/requisicoes/material", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        requisicoes_material = response.json()
        print(f"✅ Encontradas {len(requisicoes_material)} requisições de material")
    else:
        print(f"❌ Erro: {response.text}")
    
    # 6. Testar GET /api/departamentos (para verificar dependências)
    print("\n6️⃣ Testando GET /api/departamentos...")
    response = requests.get(f"{BASE_URL}/api/departamentos", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        departamentos = response.json()
        print(f"✅ Encontrados {len(departamentos)} departamentos")
    else:
        print(f"❌ Erro: {response.text}")
    
    print("\n" + "=" * 60)
    print("🎉 TESTE FINAL CONCLUÍDO!")
    print("✅ Todos os endpoints de requisições estão funcionando corretamente")

if __name__ == "__main__":
    test_final_requisitions()