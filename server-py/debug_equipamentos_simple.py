#!/usr/bin/env python3
"""
Script de debug simples para testar endpoints de equipamentos
"""

import requests
import json
import sys

def test_equipamentos_endpoint():
    base_url = "http://localhost:8000"
    
    try:
        # 1. Fazer login
        print("1. Fazendo login...")
        login_data = {
            "email": "admin@teste.com",
            "senha": "123456"
        }
        
        login_response = requests.post(
            f"{base_url}/api/auth/login",
            json=login_data,
            headers={"Content-Type": "application/json"}
        )
        
        if login_response.status_code != 200:
            print(f"Erro no login: {login_response.status_code}")
            print(f"Resposta: {login_response.text}")
            return
        
        token = login_response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        print("Login OK!")
        
        # 2. Testar endpoint de equipamentos
        print("\n2. Testando endpoint de equipamentos...")
        
        try:
            equipamentos_response = requests.get(
                f"{base_url}/api/equipamentos",
                headers=headers,
                timeout=10
            )
            
            print(f"Status Code: {equipamentos_response.status_code}")
            print(f"Headers: {dict(equipamentos_response.headers)}")
            
            if equipamentos_response.status_code == 200:
                data = equipamentos_response.json()
                print(f"Sucesso! Total de equipamentos: {data.get('total', 'N/A')}")
                if 'equipamentos' in data and len(data['equipamentos']) > 0:
                    print(f"Primeiro equipamento: {data['equipamentos'][0]}")
            else:
                print(f"Erro {equipamentos_response.status_code}")
                print(f"Resposta: {equipamentos_response.text}")
                
        except requests.exceptions.Timeout:
            print("Timeout na requisição")
        except requests.exceptions.ConnectionError:
            print("Erro de conexão")
        except Exception as e:
            print(f"Erro inesperado: {e}")
            
        # 3. Testar endpoint de teste simples
        print("\n3. Testando endpoint de teste...")
        try:
            test_response = requests.get(
                f"{base_url}/api/test/equipamentos",
                headers=headers,
                timeout=10
            )
            
            print(f"Status Code: {test_response.status_code}")
            if test_response.status_code == 200:
                data = test_response.json()
                print(f"Teste OK: {data}")
            else:
                print(f"Erro: {test_response.text}")
                
        except Exception as e:
            print(f"Erro no teste: {e}")
            
    except Exception as e:
        print(f"Erro geral: {e}")

if __name__ == "__main__":
    test_equipamentos_endpoint()