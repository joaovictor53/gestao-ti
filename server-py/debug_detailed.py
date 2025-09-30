import requests
import json
import traceback

BASE_URL = "http://localhost:8000"

def login_admin():
    """Login como admin"""
    login_data = {
        "email": "admin@teste.com",
        "senha": "admin123"
    }
    
    response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
    if response.status_code == 200:
        token = response.json()["access_token"]
        print("✅ Login realizado com sucesso")
        return token
    else:
        print(f"❌ Erro no login: {response.status_code}")
        print(f"Response: {response.text}")
        return None

def test_get_compras(token):
    """Testar GET /api/requisicoes/compras"""
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        print("\n🧪 Testando GET /api/requisicoes/compras")
        response = requests.get(f"{BASE_URL}/api/requisicoes/compras", headers=headers)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Sucesso! Encontradas {len(data)} requisições")
            return True
        else:
            print(f"❌ Erro: {response.status_code}")
            print(f"Response: {response.text}")
            
            # Tentar capturar mais detalhes do erro
            try:
                error_detail = response.json()
                print(f"Detalhes do erro: {json.dumps(error_detail, indent=2)}")
            except:
                pass
            return False
            
    except Exception as e:
        print(f"❌ Exceção: {str(e)}")
        traceback.print_exc()
        return False

def test_post_compras(token):
    """Testar POST /api/requisicoes/compras"""
    headers = {"Authorization": f"Bearer {token}"}
    
    # Dados de teste simples
    data = {
        "departamento_id": 1,  # Usando ID 1 que deve existir
        "justificativa": "Teste de debug detalhado",
        "descricao_materiais": "Material de teste para debug detalhado",
        "justificativa_compra": "Necessário para debug do sistema",
        "valor_estimado": "100.00",
        "urgencia": "NORMAL"
    }
    
    try:
        print("\n🧪 Testando POST /api/requisicoes/compras")
        print(f"Dados enviados: {json.dumps(data, indent=2, ensure_ascii=False)}")
        
        response = requests.post(f"{BASE_URL}/api/requisicoes/compras", json=data, headers=headers)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 201:
            result = response.json()
            print(f"✅ Sucesso! Requisição criada com ID: {result.get('id')}")
            return True
        else:
            print(f"❌ Erro: {response.status_code}")
            print(f"Response: {response.text}")
            
            # Tentar capturar mais detalhes do erro
            try:
                error_detail = response.json()
                print(f"Detalhes do erro: {json.dumps(error_detail, indent=2)}")
            except:
                pass
            return False
            
    except Exception as e:
        print(f"❌ Exceção: {str(e)}")
        traceback.print_exc()
        return False

def test_get_departamentos(token):
    """Testar se conseguimos listar departamentos"""
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        print("\n🧪 Testando GET /api/departamentos")
        response = requests.get(f"{BASE_URL}/api/departamentos", headers=headers)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Sucesso! Encontrados {len(data)} departamentos")
            if data:
                print(f"Primeiro departamento: ID {data[0]['id']} - {data[0]['nome']}")
            return True
        else:
            print(f"❌ Erro: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Exceção: {str(e)}")
        return False

def main():
    print("🚀 Debug detalhado de endpoints")
    print("=" * 50)
    
    # Login
    token = login_admin()
    if not token:
        return
    
    # Testar departamentos primeiro
    test_get_departamentos(token)
    
    # Testar endpoints de requisições
    get_success = test_get_compras(token)
    post_success = test_post_compras(token)
    
    print("\n📊 Resultados:")
    print(f"  GET /requisicoes/compras: {'✅' if get_success else '❌'}")
    print(f"  POST /requisicoes/compras: {'✅' if post_success else '❌'}")

if __name__ == "__main__":
    main()