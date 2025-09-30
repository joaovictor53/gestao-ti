#!/usr/bin/env python3
"""
Script para testar login de todos os usuários
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import requests
from app.database import get_db
from app import models

# Configuração da API
BASE_URL = "http://localhost:8000"

def test_all_users_login():
    print("=== TESTE DE LOGIN DE TODOS OS USUÁRIOS ===\n")
    
    # Primeiro, vamos buscar todos os usuários no banco
    db = next(get_db())
    
    try:
        usuarios = db.query(models.Usuario).all()
        print(f"Total de usuários no banco: {len(usuarios)}\n")
        
        for usuario in usuarios:
            print(f"Testando usuário: {usuario.email}")
            print(f"  Nome: {usuario.pessoa.nome if usuario.pessoa else 'N/A'}")
            print(f"  Ativo: {usuario.ativo}")
            
            # Testar login com senha padrão
            senhas_teste = ["123456", "senha123", "admin", "password"]
            
            for senha in senhas_teste:
                login_data = {
                    "email": usuario.email,
                    "senha": senha
                }
                
                try:
                    response = requests.get(f"{BASE_URL}/health")
                    if response.status_code != 200:
                        print("  ❌ Servidor não está respondendo")
                        break
                        
                    response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
                    
                    if response.status_code == 200:
                        print(f"  ✅ Login bem-sucedido com senha: {senha}")
                        token_data = response.json()
                        
                        # Testar acesso a pessoas
                        headers = {"Authorization": f"Bearer {token_data['access_token']}"}
                        pessoas_response = requests.get(f"{BASE_URL}/api/pessoas", headers=headers)
                        print(f"  📋 Acesso a pessoas: {pessoas_response.status_code}")
                        
                        if pessoas_response.status_code != 200:
                            print(f"     Erro: {pessoas_response.text}")
                        
                        break
                    elif response.status_code == 401:
                        print(f"  ❌ Senha incorreta: {senha}")
                    else:
                        print(f"  ❌ Erro {response.status_code}: {response.text}")
                        
                except requests.exceptions.ConnectionError:
                    print("  ❌ Erro de conexão - servidor não está rodando?")
                    return
                except Exception as e:
                    print(f"  ❌ Erro inesperado: {e}")
            
            print()
            
    except Exception as e:
        print(f"❌ Erro ao buscar usuários: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    test_all_users_login()