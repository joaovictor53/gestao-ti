import requests
import json

BASE_URL = "http://localhost:8000"

def test_simple():
    """Teste simples dos endpoints"""
    
    # 1. Login
    print("🔐 Fazendo login...")
    login_data = {
        "email": "admin@teste.com",
        "senha": "admin123"
    }
    
    response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
    if response.status_code != 200:
        print(f"❌ Erro no login: {response.status_code}")
        print(f"Response: {response.text}")
        return
    
    token = response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("✅ Login realizado com sucesso")
    
    # 2. Testar endpoint simples primeiro
    print("\n🧪 Testando GET /api/usuarios (endpoint conhecido)")
    response = requests.get(f"{BASE_URL}/api/usuarios", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print("✅ Endpoint de usuários funcionando")
    else:
        print(f"❌ Erro: {response.text}")
    
    # 3. Testar endpoint de requisições geral
    print("\n🧪 Testando GET /api/requisicoes (endpoint geral)")
    response = requests.get(f"{BASE_URL}/api/requisicoes", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Encontradas {len(data)} requisições")
    else:
        print(f"❌ Erro: {response.text}")
    
    # 4. Testar endpoint específico de compras
    print("\n🧪 Testando GET /api/requisicoes/compras")
    response = requests.get(f"{BASE_URL}/api/requisicoes/compras", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Encontradas {len(data)} requisições de compras")
    else:
        print(f"❌ Erro: {response.text}")
        # Tentar capturar mais detalhes
        try:
            error_detail = response.json()
            print(f"Detalhes: {json.dumps(error_detail, indent=2)}")
        except:
            pass

if __name__ == "__main__":
    test_simple()