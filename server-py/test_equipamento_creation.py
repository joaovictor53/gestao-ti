#!/usr/bin/env python3
"""
Script para testar a criação de equipamentos após as correções
"""

import requests
import json
from datetime import date

BASE_URL = "http://localhost:8000"

def test_equipamento_creation():
    print("🧪 Testando criação de equipamento...")
    
    # Primeiro, vamos fazer login para obter o token
    login_data = {
        "email": "admin@teste.com",
        "senha": "123456"
    }
    
    try:
        # Login
        print("🔐 Fazendo login...")
        login_response = requests.post(
            f"{BASE_URL}/api/auth/login", 
            json=login_data,
            headers={"Content-Type": "application/json"}
        )
        
        if login_response.status_code != 200:
            print(f"❌ Erro no login: {login_response.status_code}")
            print(f"Resposta: {login_response.text}")
            return
        
        token_data = login_response.json()
        token = token_data.get("access_token")
        
        if not token:
            print("❌ Token não encontrado na resposta do login")
            return
        
        print("✅ Login realizado com sucesso!")
        
        # Headers com autenticação
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        # Dados do equipamento para teste
        equipamento_data = {
            "nome": "Notebook Dell Teste",
            "descricao": "Notebook para teste de criação",
            "tipo": "NOTEBOOK",
            "modelo_id": None,  # Sem modelo por enquanto
            "numero_serie": f"TEST{date.today().strftime('%Y%m%d')}001",
            "status": "ATIVO",
            "localizacao": "TI - Sala de Testes",
            "data_aquisicao": date.today().isoformat(),
            "observacoes": "Equipamento criado para teste após correções",
            "data_ultima_manutencao": None,
            "periodicidade_manutencao_meses": 6
        }
        
        print("📝 Criando equipamento...")
        print(f"Dados: {json.dumps(equipamento_data, indent=2, default=str)}")
        
        # Criar equipamento
        response = requests.post(
            f"{BASE_URL}/api/equipamentos",
            headers=headers,
            json=equipamento_data
        )
        
        print(f"📊 Status da resposta: {response.status_code}")
        
        if response.status_code == 201:
            print("✅ Equipamento criado com sucesso!")
            equipamento_criado = response.json()
            print(f"📋 Equipamento criado:")
            print(f"   ID: {equipamento_criado.get('id')}")
            print(f"   Nome: {equipamento_criado.get('nome')}")
            print(f"   Patrimônio: {equipamento_criado.get('patrimonio')}")
            print(f"   Tipo: {equipamento_criado.get('tipo')}")
            print(f"   Status: {equipamento_criado.get('status')}")
        else:
            print(f"❌ Erro ao criar equipamento: {response.status_code}")
            print(f"Resposta: {response.text}")
            
            # Tentar obter mais detalhes do erro
            try:
                error_data = response.json()
                print(f"Detalhes do erro: {json.dumps(error_data, indent=2)}")
            except:
                pass
    
    except requests.exceptions.ConnectionError:
        print("❌ Erro de conexão. Verifique se o servidor está rodando.")
    except Exception as e:
        print(f"❌ Erro inesperado: {str(e)}")

if __name__ == "__main__":
    test_equipamento_creation()