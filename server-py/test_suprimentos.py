#!/usr/bin/env python3
"""
Script para testar os endpoints CRUD de suprimentos
"""

import requests
import json
from datetime import date

BASE_URL = "http://localhost:8000"

def test_suprimentos():
    """Testa os endpoints de suprimentos"""
    
    try:
        # 1. Login
        print("🔐 Fazendo login...")
        login_response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": "admin@teste.com", "senha": "123456"}
        )
        
        if login_response.status_code != 200:
            print(f"❌ Erro no login: {login_response.status_code}")
            print(f"Resposta: {login_response.text}")
            return
        
        token = login_response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        print("✅ Login realizado com sucesso!")
        
        # 2. Testar listagem de suprimentos
        print("\n📋 Testando listagem de suprimentos...")
        response = requests.get(f"{BASE_URL}/api/suprimentos", headers=headers)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            suprimentos = response.json()
            print(f"✅ Total de suprimentos: {len(suprimentos)}")
            if suprimentos:
                print(f"Primeiro suprimento: {suprimentos[0].get('nome', 'N/A')}")
        else:
            print(f"❌ Erro na listagem: {response.text}")
        
        # 3. Testar criação de suprimento
        print("\n📝 Testando criação de suprimento...")
        novo_suprimento = {
            "nome": "SSD Kingston 240GB Teste",
            "descricao": "SSD para teste de criação",
            "tipo": "SSD",  # Valor válido do enum TipoSuprimentoEnum
            "codigo_interno": f"SSD{date.today().strftime('%Y%m%d')}001",
            "unidade_medida": "UNIDADE",
            "quantidade_atual": 5,
            "quantidade_minima": 2,
            "valor_unitario": "180.00",
            "localizacao": "Almoxarifado - Teste",
            "observacoes": "Suprimento criado para teste após correções"
        }
        
        print(f"Dados: {json.dumps(novo_suprimento, indent=2)}")
        
        response = requests.post(
            f"{BASE_URL}/api/suprimentos",
            headers=headers,
            json=novo_suprimento
        )
        
        print(f"📊 Status da resposta: {response.status_code}")
        
        if response.status_code == 201:
            print("✅ Suprimento criado com sucesso!")
            suprimento_criado = response.json()
            print(f"📋 Suprimento criado:")
            print(f"   ID: {suprimento_criado.get('id')}")
            print(f"   Nome: {suprimento_criado.get('nome')}")
            print(f"   Código: {suprimento_criado.get('codigo_interno')}")
            print(f"   Quantidade: {suprimento_criado.get('quantidade_atual')}")
            
            # 4. Testar atualização do suprimento criado
            suprimento_id = suprimento_criado.get('id')
            if suprimento_id:
                print(f"\n✏️ Testando atualização do suprimento {suprimento_id}...")
                update_data = {
                    "quantidade_atual": 75,
                    "observacoes": "Quantidade atualizada para teste"
                }
                
                update_response = requests.put(
                    f"{BASE_URL}/api/suprimentos/{suprimento_id}",
                    headers=headers,
                    json=update_data
                )
                
                if update_response.status_code == 200:
                    print("✅ Suprimento atualizado com sucesso!")
                    suprimento_atualizado = update_response.json()
                    print(f"   Nova quantidade: {suprimento_atualizado.get('quantidade_atual')}")
                else:
                    print(f"❌ Erro na atualização: {update_response.text}")
                
                # 5. Testar busca individual
                print(f"\n🔍 Testando busca individual do suprimento {suprimento_id}...")
                get_response = requests.get(
                    f"{BASE_URL}/api/suprimentos/{suprimento_id}",
                    headers=headers
                )
                
                if get_response.status_code == 200:
                    print("✅ Busca individual funcionando!")
                    suprimento_individual = get_response.json()
                    print(f"   Nome: {suprimento_individual.get('nome')}")
                else:
                    print(f"❌ Erro na busca individual: {get_response.text}")
        else:
            print(f"❌ Erro ao criar suprimento: {response.status_code}")
            print(f"Resposta: {response.text}")
        
        print("\n🎯 Teste de suprimentos concluído!")
        
    except Exception as e:
        print(f"❌ Erro geral: {e}")

if __name__ == "__main__":
    test_suprimentos()