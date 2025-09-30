#!/usr/bin/env python3
"""
Script para testar o acesso do usuário RH aos endpoints de pessoas
"""

import requests
import json

# Configuração da API
BASE_URL = "http://localhost:8000"

def test_rh_pessoas_access():
    print("=== TESTE DE ACESSO DO RH AOS ENDPOINTS DE PESSOAS ===\n")
    
    # 1. Login do usuário RH
    print("1. Fazendo login com usuário RH...")
    login_data = {
        "email": "maria.santos@empresa.com",
        "senha": "123456"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
        print(f"Status do login: {response.status_code}")
        
        if response.status_code != 200:
            print(f"Erro no login: {response.text}")
            return
            
        token_data = response.json()
        token = token_data["access_token"]
        print("✅ Login realizado com sucesso!")
        
        # Headers para as próximas requisições
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        # 2. Testar GET /api/pessoas
        print("\n2. Testando GET /api/pessoas...")
        response = requests.get(f"{BASE_URL}/api/pessoas", headers=headers)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            pessoas = response.json()
            print(f"✅ Sucesso! Encontradas {len(pessoas)} pessoas")
            if pessoas:
                print(f"Primeira pessoa: {pessoas[0].get('nome', 'N/A')}")
        else:
            print(f"❌ Erro: {response.status_code}")
            print(f"Resposta: {response.text}")
        
        # 3. Testar GET /api/pessoas/{id} (se houver pessoas)
        if response.status_code == 200 and pessoas:
            print(f"\n3. Testando GET /api/pessoas/{pessoas[0]['id']}...")
            response = requests.get(f"{BASE_URL}/api/pessoas/{pessoas[0]['id']}", headers=headers)
            print(f"Status: {response.status_code}")
            
            if response.status_code == 200:
                pessoa = response.json()
                print(f"✅ Sucesso! Pessoa: {pessoa.get('nome', 'N/A')}")
            else:
                print(f"❌ Erro: {response.status_code}")
                print(f"Resposta: {response.text}")
        
        # 4. Testar POST /api/pessoas (criar nova pessoa)
        print("\n4. Testando POST /api/pessoas...")
        nova_pessoa = {
            "nome": "Teste RH Pessoa",
            "email": "teste.rh.pessoa@teste.com",
            "telefone": "(92) 99999-9999",
            "departamento_id": 1  # Assumindo que existe departamento com ID 1
        }
        
        response = requests.post(f"{BASE_URL}/api/pessoas", json=nova_pessoa, headers=headers)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 201:
            pessoa_criada = response.json()
            print(f"✅ Sucesso! Pessoa criada: {pessoa_criada.get('nome', 'N/A')} (ID: {pessoa_criada.get('id')})")
            
            # 5. Testar PUT /api/pessoas/{id} (editar pessoa criada)
            print(f"\n5. Testando PUT /api/pessoas/{pessoa_criada['id']}...")
            pessoa_atualizada = {
                "nome": "Teste RH Pessoa Editada",
                "telefone": "(92) 88888-8888"
            }
            
            response = requests.put(f"{BASE_URL}/api/pessoas/{pessoa_criada['id']}", json=pessoa_atualizada, headers=headers)
            print(f"Status: {response.status_code}")
            
            if response.status_code == 200:
                pessoa_editada = response.json()
                print(f"✅ Sucesso! Pessoa editada: {pessoa_editada.get('nome', 'N/A')}")
            else:
                print(f"❌ Erro: {response.status_code}")
                print(f"Resposta: {response.text}")
            
            # 6. Testar DELETE /api/pessoas/{id} (excluir pessoa criada)
            print(f"\n6. Testando DELETE /api/pessoas/{pessoa_criada['id']}...")
            response = requests.delete(f"{BASE_URL}/api/pessoas/{pessoa_criada['id']}", headers=headers)
            print(f"Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ Sucesso! Pessoa excluída")
            else:
                print(f"❌ Erro: {response.status_code}")
                print(f"Resposta: {response.text}")
                
        else:
            print(f"❌ Erro ao criar pessoa: {response.status_code}")
            print(f"Resposta: {response.text}")
        
    except requests.exceptions.ConnectionError:
        print("❌ Erro: Não foi possível conectar ao servidor. Verifique se está rodando na porta 8000.")
    except Exception as e:
        print(f"❌ Erro inesperado: {e}")

if __name__ == "__main__":
    test_rh_pessoas_access()