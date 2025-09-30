#!/usr/bin/env python3
"""
Script para criar usuário RH para teste de permissões
"""

import sys
import os
from sqlalchemy.orm import sessionmaker
from sqlalchemy.exc import IntegrityError

# Adicionar o diretório app ao path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app import models
from app.database import get_db, engine
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_rh_user():
    """Criar usuário RH para teste"""
    db = next(get_db())
    
    try:
        # Verificar se usuário RH já existe
        existing_user = db.query(models.Usuario).filter(models.Usuario.email == "rh@test.com").first()
        if existing_user:
            print("✅ Usuário RH já existe")
            
            # Verificar se tem a função RH
            rh_role = db.query(models.Funcao).filter(models.Funcao.nome == "RH").first()
            if rh_role:
                user_role = db.query(models.UsuarioFuncao).filter(
                    models.UsuarioFuncao.usuario_id == existing_user.id,
                    models.UsuarioFuncao.funcao_id == rh_role.id
                ).first()
                
                if not user_role:
                    # Adicionar função RH ao usuário
                    usuario_funcao = models.UsuarioFuncao(
                        usuario_id=existing_user.id,
                        funcao_id=rh_role.id
                    )
                    db.add(usuario_funcao)
                    db.commit()
                    print("✅ Função RH adicionada ao usuário")
                else:
                    print("✅ Usuário já tem função RH")
            
            return existing_user
        
        # Criar usuário RH
        hashed_password = pwd_context.hash("123456")
        
        user = models.Usuario(
            nome="Usuário RH Teste",
            email="rh@test.com",
            senha=hashed_password,
            ativo=True
        )
        
        db.add(user)
        db.commit()
        db.refresh(user)
        
        # Buscar função RH
        rh_role = db.query(models.Funcao).filter(models.Funcao.nome == "RH").first()
        if rh_role:
            # Associar função RH ao usuário
            usuario_funcao = models.UsuarioFuncao(
                usuario_id=user.id,
                funcao_id=rh_role.id
            )
            db.add(usuario_funcao)
            db.commit()
            print("✅ Usuário RH criado com sucesso")
        else:
            print("❌ Função RH não encontrada")
            return None
        
        return user
        
    except IntegrityError as e:
        print(f"❌ Erro de integridade: {e}")
        db.rollback()
        return None
    except Exception as e:
        print(f"❌ Erro: {e}")
        db.rollback()
        return None
    finally:
        db.close()

def main():
    """Função principal"""
    print("👤 Criando usuário RH para teste...")
    
    user = create_rh_user()
    if user:
        print("✅ Usuário RH está pronto para teste")
    else:
        print("❌ Falha ao criar usuário")
        sys.exit(1)

if __name__ == "__main__":
    main()