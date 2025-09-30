#!/usr/bin/env python3
"""
Script para verificar as credenciais do usuário RH no banco de dados
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import get_db
from app import models
from sqlalchemy.orm import joinedload

def check_rh_credentials():
    print("=== VERIFICAÇÃO DE CREDENCIAIS DO USUÁRIO RH ===\n")
    
    db = next(get_db())
    
    try:
        # Buscar usuários do departamento RH
        print("1. Buscando usuários do departamento RH...")
        
        # Primeiro, vamos ver todos os usuários
        usuarios = db.query(models.Usuario).options(
            joinedload(models.Usuario.pessoa).joinedload(models.Pessoa.departamento)
        ).all()
        
        print(f"Total de usuários no sistema: {len(usuarios)}\n")
        
        rh_users = []
        for usuario in usuarios:
            if usuario.pessoa and usuario.pessoa.departamento:
                if "rh" in usuario.pessoa.departamento.nome.lower() or "recursos humanos" in usuario.pessoa.departamento.nome.lower():
                    rh_users.append(usuario)
                    
        if not rh_users:
            print("❌ Nenhum usuário do RH encontrado!")
            print("\nTodos os usuários disponíveis:")
            for usuario in usuarios:
                dept_nome = "Sem departamento"
                if usuario.pessoa and usuario.pessoa.departamento:
                    dept_nome = usuario.pessoa.departamento.nome
                print(f"- Email: {usuario.email}")
                print(f"  Nome: {usuario.pessoa.nome if usuario.pessoa else 'N/A'}")
                print(f"  Departamento: {dept_nome}")
                print(f"  Ativo: {usuario.ativo}")
                print()
        else:
            print(f"✅ Encontrados {len(rh_users)} usuários do RH:")
            for usuario in rh_users:
                print(f"- Email: {usuario.email}")
                print(f"  Nome: {usuario.pessoa.nome if usuario.pessoa else 'N/A'}")
                print(f"  Departamento: {usuario.pessoa.departamento.nome}")
                print(f"  Ativo: {usuario.ativo}")
                print()
                
        # Vamos também verificar se existe algum usuário com email específico
        print("2. Verificando emails específicos...")
        emails_teste = [
            "maria.santos@arquidiocese.org.br",
            "rh@arquidiocese.org.br", 
            "maria@arquidiocese.org.br",
            "admin@arquidiocese.org.br"
        ]
        
        for email in emails_teste:
            usuario = db.query(models.Usuario).filter(models.Usuario.email == email).first()
            if usuario:
                dept_nome = "Sem departamento"
                if usuario.pessoa and usuario.pessoa.departamento:
                    dept_nome = usuario.pessoa.departamento.nome
                print(f"✅ Encontrado: {email}")
                print(f"   Nome: {usuario.pessoa.nome if usuario.pessoa else 'N/A'}")
                print(f"   Departamento: {dept_nome}")
                print(f"   Ativo: {usuario.ativo}")
            else:
                print(f"❌ Não encontrado: {email}")
        
    except Exception as e:
        print(f"❌ Erro ao verificar credenciais: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    check_rh_credentials()