#!/usr/bin/env python3
"""
Teste que simula exatamente as requisições do frontend
"""

import requests
import json

# Configurações
BASE_URL = "http://localhost:8000"
FRONTEND_URL = "http://localhost:8081"

def test_frontend_simulation():
    print("🔍 SIMULAÇÃO DAS REQUISIÇÕES DO FRONTEND")
    print("=" * 60)
    
    session = requests.Session()
    
    # Headers que o frontend normalmente envia
    headers = {
        'Content-Type': 'application/json',
        'Origin': FRONTEND_URL,
        'Referer': f'{FRONTEND_URL}/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
    
    try:
        # 1. Login
        print("1️⃣ Fazendo login...")
        login_data = {
            "email": "admin@teste.com",
            "senha": "admin123"
        }
        
        response = session.post(
            f"{BASE_URL}/api/auth/login",
            json=login_data,
            headers=headers,
            timeout=10
        )
        
        if response.status_code == 200:
            token_data = response.json()
            token = token_data.get('access_token')
            print(f"✅ Login realizado com sucesso")
            
            # Adicionar token aos headers
            headers['Authorization'] = f'Bearer {token}'
        else:
            print(f"❌ Erro no login: {response.status_code}")
            return
        
        # 2. Teste do endpoint que está falhando
        print("\n2️⃣ Testando GET /api/requisicoes/material...")
        
        # Teste com diferentes configurações
        test_configs = [
            {"url": f"{BASE_URL}/api/requisicoes/material", "desc": "URL básica"},
            {"url": f"{BASE_URL}/api/requisicoes/material?", "desc": "URL com ? no final"},
            {"url": f"{BASE_URL}/api/requisicoes/material?status=", "desc": "URL com parâmetro vazio"},
        ]
        
        for config in test_configs:
            print(f"\n   Testando: {config['desc']}")
            print(f"   URL: {config['url']}")
            
            try:
                response = session.get(
                    config['url'],
                    headers=headers,
                    timeout=10
                )
                
                print(f"   Status: {response.status_code}")
                if response.status_code == 200:
                    data = response.json()
                    print(f"   ✅ Sucesso - {len(data)} requisições encontradas")
                else:
                    print(f"   ❌ Erro: {response.text}")
                    
            except requests.exceptions.ConnectionError as e:
                print(f"   ❌ Erro de conexão: {e}")
            except requests.exceptions.Timeout as e:
                print(f"   ❌ Timeout: {e}")
            except Exception as e:
                print(f"   ❌ Erro inesperado: {e}")
        
        # 3. Teste de outros endpoints para comparação
        print("\n3️⃣ Testando outros endpoints para comparação...")
        
        other_endpoints = [
            "/api/requisicoes",
            "/api/requisicoes/compras",
            "/api/departamentos"
        ]
        
        for endpoint in other_endpoints:
            try:
                response = session.get(
                    f"{BASE_URL}{endpoint}",
                    headers=headers,
                    timeout=10
                )
                print(f"   {endpoint}: Status {response.status_code}")
                
            except Exception as e:
                print(f"   {endpoint}: ❌ Erro - {e}")
        
        # 4. Teste de conectividade básica
        print("\n4️⃣ Teste de conectividade básica...")
        try:
            response = requests.get(f"{BASE_URL}/", timeout=5)
            print(f"   Raiz do servidor: Status {response.status_code}")
        except Exception as e:
            print(f"   ❌ Erro na conectividade básica: {e}")
            
    except Exception as e:
        print(f"❌ Erro geral: {e}")

if __name__ == "__main__":
    test_frontend_simulation()