#!/usr/bin/env python3
"""
Debug específico para problemas de autenticação do frontend
"""

import requests
import json
import time

# Configurações
BASE_URL = "http://localhost:8000"
FRONTEND_URL = "http://localhost:8081"

def debug_frontend_auth():
    print("🔍 DEBUG DA AUTENTICAÇÃO DO FRONTEND")
    print("=" * 60)
    
    session = requests.Session()
    
    # Headers que o frontend usa
    headers = {
        'Content-Type': 'application/json',
        'Origin': FRONTEND_URL,
        'Referer': f'{FRONTEND_URL}/',
    }
    
    try:
        # 1. Testar endpoint de login
        print("1️⃣ Testando endpoint de login...")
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
        
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            token_data = response.json()
            token = token_data.get('access_token')
            user = token_data.get('user')
            print(f"   ✅ Login realizado com sucesso")
            print(f"   Token: {token[:50]}..." if token else "   ❌ Token não encontrado")
            print(f"   Usuário: {user.get('nome') if user else 'N/A'}")
            
            # Adicionar token aos headers
            headers['Authorization'] = f'Bearer {token}'
            
        else:
            print(f"   ❌ Erro no login: {response.text}")
            return
        
        # 2. Testar se o token é válido
        print("\n2️⃣ Testando validade do token...")
        
        response = session.get(
            f"{BASE_URL}/api/auth/me",
            headers=headers,
            timeout=10
        )
        
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            user_data = response.json()
            print(f"   ✅ Token válido - Usuário: {user_data.get('nome')}")
        else:
            print(f"   ❌ Token inválido: {response.text}")
            return
        
        # 3. Testar endpoint de departamentos (mais simples)
        print("\n3️⃣ Testando endpoint de departamentos...")
        
        response = session.get(
            f"{BASE_URL}/api/departamentos",
            headers=headers,
            timeout=10
        )
        
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Sucesso - {len(data)} departamentos encontrados")
        else:
            print(f"   ❌ Erro: {response.text}")
        
        # 4. Testar endpoint de requisições gerais
        print("\n4️⃣ Testando endpoint de requisições gerais...")
        
        response = session.get(
            f"{BASE_URL}/api/requisicoes",
            headers=headers,
            timeout=10
        )
        
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Sucesso - {len(data)} requisições encontradas")
        else:
            print(f"   ❌ Erro: {response.text}")
        
        # 5. Testar endpoint de material com diferentes abordagens
        print("\n5️⃣ Testando endpoint de material com diferentes abordagens...")
        
        test_urls = [
            f"{BASE_URL}/api/requisicoes/material",
            f"{BASE_URL}/api/requisicoes/material?",
            f"{BASE_URL}/api/requisicoes/material?status=",
            f"{BASE_URL}/api/requisicoes/material?limit=10",
        ]
        
        for url in test_urls:
            print(f"\n   Testando: {url}")
            
            try:
                # Teste com timeout menor
                response = session.get(url, headers=headers, timeout=5)
                print(f"   Status: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    print(f"   ✅ Sucesso - {len(data)} requisições de material")
                else:
                    print(f"   ❌ Erro: {response.text[:100]}")
                    
            except requests.exceptions.ConnectionError as e:
                print(f"   ❌ Erro de conexão: {str(e)[:100]}")
            except requests.exceptions.Timeout as e:
                print(f"   ❌ Timeout: {str(e)[:100]}")
            except Exception as e:
                print(f"   ❌ Erro inesperado: {str(e)[:100]}")
            
            # Pequena pausa entre requisições
            time.sleep(0.5)
        
        # 6. Testar com curl simulado
        print("\n6️⃣ Testando com requisição curl simulada...")
        
        curl_headers = {
            'User-Agent': 'curl/7.68.0',
            'Accept': '*/*',
            'Authorization': f'Bearer {token}'
        }
        
        try:
            response = requests.get(
                f"{BASE_URL}/api/requisicoes/material",
                headers=curl_headers,
                timeout=5
            )
            print(f"   Status com curl: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"   ✅ Sucesso com curl - {len(data)} requisições")
            else:
                print(f"   ❌ Erro com curl: {response.text[:100]}")
                
        except Exception as e:
            print(f"   ❌ Erro com curl: {str(e)[:100]}")
            
    except Exception as e:
        print(f"❌ Erro geral: {e}")

if __name__ == "__main__":
    debug_frontend_auth()