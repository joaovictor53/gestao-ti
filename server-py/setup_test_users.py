#!/usr/bin/env python3
"""
Script para configurar usuários de teste para validação do sistema RBAC.
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import get_db
from app import models
from sqlalchemy.orm import Session
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password):
    return pwd_context.hash(password)

def setup_test_users():
    """Configura usuários de teste para validação RBAC"""
    db = next(get_db())
    
    try:
        print("🔧 Configurando usuários de teste...")
        
        # Verificar se departamento existe
        dept_rh = db.query(models.Departamento).filter(models.Departamento.nome == "RH").first()
        if not dept_rh:
            dept_rh = models.Departamento(
                nome="RH",
                descricao="Recursos Humanos"
            )
            db.add(dept_rh)
            db.commit()
            db.refresh(dept_rh)
            print("✅ Departamento RH criado")
        
        # Verificar se função RH existe
        funcao_rh = db.query(models.Funcao).filter(models.Funcao.nome == "RH").first()
        if not funcao_rh:
            print("❌ Função RH não encontrada. Execute o script de migração RBAC primeiro.")
            return False
        
        # Verificar se função Admin existe
        funcao_admin = db.query(models.Funcao).filter(models.Funcao.nome == "Administrador").first()
        if not funcao_admin:
            print("❌ Função Administrador não encontrada. Execute o script de migração RBAC primeiro.")
            return False
        
        # Criar/atualizar usuário admin
        admin_user = db.query(models.Usuario).filter(models.Usuario.email == "admin@teste.com").first()
        if not admin_user:
            admin_user = models.Usuario(
                nome="Admin Teste",
                email="admin@teste.com",
                senha=get_password_hash("123456"),
                tipo="admin",
                ativo=True,
                departamento_id=dept_rh.id
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)
            print("✅ Usuário admin criado")
        else:
            # Atualizar senha se necessário
            admin_user.senha = get_password_hash("123456")
            admin_user.ativo = True
            db.commit()
            print("✅ Usuário admin atualizado")
        
        # Associar função admin
        if funcao_admin not in admin_user.funcoes:
            admin_user.funcoes.append(funcao_admin)
            db.commit()
            print("✅ Função Administrador associada ao usuário admin")
        
        # Criar/atualizar usuário RH
        rh_user = db.query(models.Usuario).filter(models.Usuario.email == "rh@teste.com").first()
        if not rh_user:
            rh_user = models.Usuario(
                nome="RH Teste",
                email="rh@teste.com",
                senha=get_password_hash("123456"),
                tipo="funcionario",
                ativo=True,
                departamento_id=dept_rh.id
            )
            db.add(rh_user)
            db.commit()
            db.refresh(rh_user)
            print("✅ Usuário RH criado")
        else:
            # Atualizar senha se necessário
            rh_user.senha = get_password_hash("123456")
            rh_user.ativo = True
            db.commit()
            print("✅ Usuário RH atualizado")
        
        # Associar função RH
        if funcao_rh not in rh_user.funcoes:
            rh_user.funcoes.append(funcao_rh)
            db.commit()
            print("✅ Função RH associada ao usuário RH")
        
        # Verificar permissões dos usuários
        print("\n📋 Verificando permissões dos usuários:")
        
        # Verificar permissões do usuário admin
        admin_permissions = []
        for funcao in admin_user.funcoes:
            for perm in funcao.permissoes:
                admin_permissions.append(perm.nome)
        print(f"Admin ({admin_user.email}): {len(admin_permissions)} permissões")
        
        # Verificar permissões do usuário RH
        rh_permissions = []
        for funcao in rh_user.funcoes:
            for perm in funcao.permissoes:
                rh_permissions.append(perm.nome)
        print(f"RH ({rh_user.email}): {len(rh_permissions)} permissões")
        print(f"Permissões RH: {', '.join(sorted(rh_permissions))}")
        
        # Verificar se RH tem permissões de chamados mas não de almoxarifado
        has_chamados_criar = "chamados.criar" in rh_permissions
        has_almoxarifado_criar = "almoxarifado.criar" in rh_permissions
        
        print(f"\n✅ RH pode criar chamados: {has_chamados_criar}")
        print(f"✅ RH NÃO pode criar materiais almoxarifado: {not has_almoxarifado_criar}")
        
        if has_chamados_criar and not has_almoxarifado_criar:
            print("\n🎉 Usuários de teste configurados corretamente!")
            return True
        else:
            print("\n❌ Configuração de permissões incorreta")
            return False
            
    except Exception as e:
        print(f"❌ Erro ao configurar usuários de teste: {e}")
        db.rollback()
        return False
    finally:
        db.close()

if __name__ == "__main__":
    success = setup_test_users()
    if success:
        print("\n✅ Usuários de teste prontos para validação RBAC")
        print("Credenciais:")
        print("- Admin: admin@teste.com / 123456")
        print("- RH: rh@teste.com / 123456")
    else:
        print("\n❌ Falha na configuração dos usuários de teste")
        sys.exit(1)