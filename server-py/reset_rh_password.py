#!/usr/bin/env python3
"""
Script para resetar a senha do usuário RH
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import get_db
from app import models
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def reset_rh_password():
    print("=== RESET DA SENHA DO USUÁRIO RH ===\n")
    
    db = next(get_db())
    
    try:
        # Buscar usuário RH
        usuario_rh = db.query(models.Usuario).filter(
            models.Usuario.email == "maria.santos@empresa.com"
        ).first()
        
        if not usuario_rh:
            print("❌ Usuário RH não encontrado!")
            return
            
        print(f"✅ Usuário encontrado: {usuario_rh.email}")
        print(f"   Nome: {usuario_rh.pessoa.nome if usuario_rh.pessoa else 'N/A'}")
        print(f"   Ativo: {usuario_rh.ativo}")
        
        # Resetar senha para "123456"
        nova_senha = "123456"
        senha_hash = pwd_context.hash(nova_senha)
        
        usuario_rh.senha_hash = senha_hash
        db.commit()
        
        print(f"\n✅ Senha resetada com sucesso para: {nova_senha}")
        
    except Exception as e:
        print(f"❌ Erro ao resetar senha: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    reset_rh_password()