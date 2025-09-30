#!/usr/bin/env python3

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import get_db
from app import models
from sqlalchemy.orm import Session

def debug_rh_pessoas_permissions():
    """Debug das permissões do usuário RH para acessar a página de pessoas"""
    
    db = next(get_db())
    
    try:
        # Buscar usuário RH
        rh_user = db.query(models.Usuario).filter(models.Usuario.email == "rh@teste.com").first()
        
        if not rh_user:
            print("❌ Usuário RH não encontrado!")
            return
        
        print("=== DEBUG DE PERMISSÕES RH PARA PESSOAS ===\n")
        print(f"Usuário: {rh_user.nome} ({rh_user.email})")
        print(f"Departamento: {rh_user.departamento.nome if rh_user.departamento else 'Nenhum'}")
        print(f"Ativo: {rh_user.ativo}")
        
        # Listar todas as permissões do usuário RH
        print("\n=== TODAS AS PERMISSÕES DO USUÁRIO RH ===")
        all_permissions = []
        for funcao in rh_user.funcoes:
            print(f"\nFunção: {funcao.nome}")
            for permissao in funcao.permissoes:
                all_permissions.append(permissao.nome)
                print(f"  - {permissao.nome}: {permissao.descricao}")
        
        # Filtrar permissões relacionadas a pessoas
        print("\n=== PERMISSÕES RELACIONADAS A PESSOAS ===")
        pessoas_permissions = [p for p in all_permissions if 'pessoas' in p.lower()]
        
        if pessoas_permissions:
            for perm in pessoas_permissions:
                print(f"✅ {perm}")
        else:
            print("❌ Nenhuma permissão relacionada a 'pessoas' encontrada!")
        
        # Verificar todas as permissões disponíveis relacionadas a pessoas
        print("\n=== PERMISSÕES DE PESSOAS DISPONÍVEIS NO SISTEMA ===")
        pessoas_perms_sistema = db.query(models.Permissao).filter(
            models.Permissao.nome.like('%pessoas%')
        ).all()
        
        if pessoas_perms_sistema:
            for perm in pessoas_perms_sistema:
                has_permission = perm.nome in all_permissions
                status = "✅" if has_permission else "❌"
                print(f"{status} {perm.nome}: {perm.descricao}")
        else:
            print("❌ Nenhuma permissão de 'pessoas' encontrada no sistema!")
        
        # Verificar se existem permissões similares (pessoa, funcionario, etc.)
        print("\n=== PERMISSÕES SIMILARES (pessoa, funcionario, usuario) ===")
        similar_keywords = ['pessoa', 'funcionario', 'usuario', 'user']
        
        for keyword in similar_keywords:
            similar_perms = db.query(models.Permissao).filter(
                models.Permissao.nome.like(f'%{keyword}%')
            ).all()
            
            if similar_perms:
                print(f"\nPermissões com '{keyword}':")
                for perm in similar_perms:
                    has_permission = perm.nome in all_permissions
                    status = "✅" if has_permission else "❌"
                    print(f"  {status} {perm.nome}: {perm.descricao}")
        
        print("\n" + "="*60)
        print(f"TOTAL DE PERMISSÕES DO USUÁRIO RH: {len(all_permissions)}")
        
    except Exception as e:
        print(f"Erro ao buscar informações: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    debug_rh_pessoas_permissions()