#!/usr/bin/env python3
"""
Script para criar usuário de teste com acesso ao almoxarifado
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.database import engine, get_db
from app.models import Usuario, Departamento
from passlib.context import CryptContext
from datetime import datetime

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_test_user():
    """Criar usuário de teste com acesso ao almoxarifado"""
    db = next(get_db())
    
    try:
        # Verificar se já existe departamento RH
        dept_rh = db.query(Departamento).filter(Departamento.nome.ilike('%RH%')).first()
        if not dept_rh:
            # Criar departamento RH
            dept_rh = Departamento(
                nome="RH - Recursos Humanos",
                descricao="Departamento de Recursos Humanos com acesso total ao almoxarifado",
                ativo=True
            )
            db.add(dept_rh)
            db.commit()
            db.refresh(dept_rh)
            print(f"✅ Departamento RH criado: {dept_rh.nome}")
        else:
            print(f"📋 Departamento RH já existe: {dept_rh.nome}")
        
        # Verificar se já existe usuário admin
        existing_user = db.query(Usuario).filter(Usuario.email == "admin@teste.com").first()
        if existing_user:
            print(f"👤 Usuário admin já existe: {existing_user.email}")
            return
        
        # Criar usuário admin com acesso ao almoxarifado
        hashed_password = pwd_context.hash("123456")
        
        admin_user = Usuario(
            nome="Administrador Teste",
            email="admin@teste.com",
            senha=hashed_password,
            tipo="admin",
            ativo=True,
            departamento_id=dept_rh.id
        )
        
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        
        print(f"✅ Usuário admin criado com sucesso!")
        print(f"   Email: admin@teste.com")
        print(f"   Senha: 123456")
        print(f"   Departamento: {dept_rh.nome}")
        print(f"   Tipo: {admin_user.tipo}")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Erro ao criar usuário: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    print("🚀 Criando usuário de teste para o almoxarifado...")
    create_test_user()
    print("✨ Processo concluído!")