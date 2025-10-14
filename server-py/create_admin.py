"""
Script para criar usuário administrador
Execute: python create_admin.py
"""

import sys
from pathlib import Path

# Adicionar o diretório raiz ao path
sys.path.insert(0, str(Path(__file__).parent))

from sqlalchemy.orm import Session
from app.database import SessionLocal
from app import models
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_admin():
    """Cria um usuário administrador padrão"""
    db = SessionLocal()
    
    try:
        print("=" * 60)
        print("CRIANDO USUÁRIO ADMINISTRADOR")
        print("=" * 60)
        
        # Verificar se já existe
        existing_user = db.query(models.Usuario).filter(
            models.Usuario.email == "admin@admin.com"
        ).first()
        
        if existing_user:
            print(f"\n⚠️  Usuário admin@admin.com já existe!")
            print(f"   ID: {existing_user.id}")
            print(f"   Nome: {existing_user.nome}")
            print(f"   Ativo: {existing_user.ativo}")
            
            resposta = input("\nDeseja redefinir a senha para 'admin'? (s/n): ")
            if resposta.lower() == 's':
                existing_user.senha = pwd_context.hash("admin")
                existing_user.ativo = True
                db.commit()
                print("✅ Senha redefinida com sucesso!")
                print("   Email: admin@admin.com")
                print("   Senha: admin")
            return
        
        # Verificar se existe departamento
        departamento = db.query(models.Departamento).filter(
            models.Departamento.nome == "TI"
        ).first()
        
        if not departamento:
            print("\nCriando departamento TI...")
            departamento = models.Departamento(
                nome="TI",
                descricao="Departamento de Tecnologia da Informação",
                ativo=True
            )
            db.add(departamento)
            db.commit()
            db.refresh(departamento)
            print(f"✅ Departamento criado: {departamento.nome}")
        
        # Criar usuário admin
        print("\nCriando usuário administrador...")
        admin_user = models.Usuario(
            nome="Administrador",
            email="admin@admin.com",
            senha=pwd_context.hash("admin"),
            tipo="admin",
            ativo=True,
            departamento_id=departamento.id
        )
        
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        
        print("\n✅ USUÁRIO ADMINISTRADOR CRIADO COM SUCESSO!")
        print("=" * 60)
        print(f"ID: {admin_user.id}")
        print(f"Nome: {admin_user.nome}")
        print(f"Email: {admin_user.email}")
        print(f"Senha: admin")
        print(f"Tipo: {admin_user.tipo}")
        print(f"Departamento: {departamento.nome}")
        print("=" * 60)
        
        # Criar função Administrador se não existir
        print("\nVerificando função Administrador...")
        funcao_admin = db.query(models.Funcao).filter(
            models.Funcao.nome == "Administrador"
        ).first()
        
        if not funcao_admin:
            print("Criando função Administrador...")
            funcao_admin = models.Funcao(
                nome="Administrador",
                descricao="Acesso total ao sistema",
                ativo=True
            )
            db.add(funcao_admin)
            db.commit()
            db.refresh(funcao_admin)
            print(f"✅ Função criada: {funcao_admin.nome}")
        
        # Atribuir função ao usuário
        print("\nAtribuindo função Administrador ao usuário...")
        user_funcao = db.query(models.UsuarioFuncao).filter(
            models.UsuarioFuncao.usuario_id == admin_user.id,
            models.UsuarioFuncao.funcao_id == funcao_admin.id
        ).first()
        
        if not user_funcao:
            user_funcao = models.UsuarioFuncao(
                usuario_id=admin_user.id,
                funcao_id=funcao_admin.id
            )
            db.add(user_funcao)
            db.commit()
            print("✅ Função atribuída ao usuário")
        else:
            print("✅ Usuário já possui a função Administrador")
        
        print("\n" + "=" * 60)
        print("CONFIGURAÇÃO CONCLUÍDA")
        print("=" * 60)
        print("\nAgora você pode fazer login com:")
        print("  Email: admin@admin.com")
        print("  Senha: admin")
        print("\n⚠️  LEMBRE-SE DE ALTERAR A SENHA APÓS O PRIMEIRO LOGIN!")
        
    except Exception as e:
        print(f"\n❌ Erro ao criar usuário: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_admin()

