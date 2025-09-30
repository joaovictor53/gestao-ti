#!/usr/bin/env python3

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import get_db
from app import models
from sqlalchemy.orm import Session

def debug_user_permissions():
    """Debug das permissões dos usuários para identificar o problema de acesso ao almoxarifado"""
    
    db = next(get_db())
    
    try:
        # Buscar todos os usuários
        usuarios = db.query(models.Usuario).all()
        
        print("=== DEBUG DE PERMISSÕES DOS USUÁRIOS ===\n")
        
        for usuario in usuarios:
            print(f"Usuário: {usuario.nome} ({usuario.email})")
            print(f"Departamento: {usuario.departamento.nome if usuario.departamento else 'Nenhum'}")
            print(f"Ativo: {usuario.ativo}")
            
            # Listar funções
            print("Funções:")
            for funcao in usuario.funcoes:
                print(f"  - {funcao.nome}")
            
            # Listar permissões
            permissoes = []
            for funcao in usuario.funcoes:
                for permissao in funcao.permissoes:
                    if permissao.nome not in permissoes:
                        permissoes.append(permissao.nome)
            
            print("Permissões:")
            almoxarifado_perms = [p for p in permissoes if 'almoxarifado' in p]
            for perm in sorted(permissoes):
                if 'almoxarifado' in perm:
                    print(f"  ✓ {perm}")
            
            if not almoxarifado_perms:
                print("  (Nenhuma permissão de almoxarifado)")
            
            print("-" * 50)
        
        # Verificar permissões específicas do almoxarifado
        print("\n=== PERMISSÕES DE ALMOXARIFADO DISPONÍVEIS ===")
        almox_permissions = db.query(models.Permissao).filter(
            models.Permissao.nome.like('%almoxarifado%')
        ).all()
        
        for perm in almox_permissions:
            print(f"- {perm.nome}: {perm.descricao}")
        
        # Verificar funções que têm permissões de almoxarifado
        print("\n=== FUNÇÕES COM PERMISSÕES DE ALMOXARIFADO ===")
        funcoes = db.query(models.Funcao).all()
        
        for funcao in funcoes:
            almox_perms = [p.nome for p in funcao.permissoes if 'almoxarifado' in p.nome]
            if almox_perms:
                print(f"Função '{funcao.nome}':")
                for perm in almox_perms:
                    print(f"  - {perm}")
                print()
        
    except Exception as e:
        print(f"Erro ao buscar informações: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    debug_user_permissions()