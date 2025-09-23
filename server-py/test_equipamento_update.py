#!/usr/bin/env python3

import requests
import json
import sys

# Configuração da API
BASE_URL = "http://localhost:8000"
LOGIN_URL = f"{BASE_URL}/api/auth/login"
EQUIPAMENTOS_URL = f"{BASE_URL}/api/equipamentos"

def test_equipamento_update():
    """Testa a atualização de equipamentos"""
    
    # 1. Fazer login
    print("1. Fazendo login...")
    login_data = {
        "email": "admin@teste.com",
        "senha": "123456"
    }
    
    response = requests.post(LOGIN_URL, json=login_data)
    if response.status_code != 200:
        print(f"❌ Erro no login: {response.status_code}")
        print(response.text)
        return False
    
    token_data = response.json()
    token = token_data.get("access_token")
    print(f"✅ Login realizado com sucesso")
    
    # Headers com autenticação
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # 2. Listar equipamentos para pegar um ID
    print("\n2. Listando equipamentos...")
    response = requests.get(EQUIPAMENTOS_URL, headers=headers)
    if response.status_code != 200:
        print(f"❌ Erro ao listar equipamentos: {response.status_code}")
        print(response.text)
        return False
    
    equipamentos = response.json()
    if not equipamentos:
        print("❌ Nenhum equipamento encontrado para testar")
        return False
    
    equipamento = equipamentos[0]
    equipamento_id = equipamento["id"]
    print(f"✅ Equipamento encontrado: ID {equipamento_id} - {equipamento['nome']}")
    
    # 3. Testar atualização do equipamento (sem marca_id)
    print(f"\n3. Testando atualização do equipamento {equipamento_id}...")
    update_data = {
        "nome": f"{equipamento['nome']} - ATUALIZADO",
        "tipo": equipamento["tipo"],
        "status": equipamento["status"],
        "observacoes": "Teste de atualização via API"
    }
    
    # Se o equipamento tem modelo_id, incluir na atualização
    if equipamento.get("modelo_id"):
        update_data["modelo_id"] = equipamento["modelo_id"]
    
    print(f"Dados de atualização: {json.dumps(update_data, indent=2)}")
    
    response = requests.put(f"{EQUIPAMENTOS_URL}/{equipamento_id}", 
                          json=update_data, headers=headers)
    
    if response.status_code != 200:
        print(f"❌ Erro na atualização: {response.status_code}")
        print(response.text)
        return False
    
    equipamento_atualizado = response.json()
    print(f"✅ Equipamento atualizado com sucesso!")
    print(f"Nome atualizado: {equipamento_atualizado['nome']}")
    print(f"Observações: {equipamento_atualizado.get('observacoes', 'N/A')}")
    
    # 4. Verificar se a atualização foi persistida
    print(f"\n4. Verificando se a atualização foi persistida...")
    response = requests.get(f"{EQUIPAMENTOS_URL}/{equipamento_id}", headers=headers)
    if response.status_code != 200:
        print(f"❌ Erro ao buscar equipamento atualizado: {response.status_code}")
        return False
    
    equipamento_verificado = response.json()
    if equipamento_verificado["nome"] == equipamento_atualizado["nome"]:
        print("✅ Atualização persistida corretamente!")
        return True
    else:
        print("❌ Atualização não foi persistida corretamente")
        return False

if __name__ == "__main__":
    print("=== TESTE DE ATUALIZAÇÃO DE EQUIPAMENTOS ===\n")
    
    try:
        success = test_equipamento_update()
        if success:
            print("\n🎉 TODOS OS TESTES PASSARAM!")
            sys.exit(0)
        else:
            print("\n💥 ALGUNS TESTES FALHARAM!")
            sys.exit(1)
    except Exception as e:
        print(f"\n💥 ERRO INESPERADO: {e}")
        sys.exit(1)