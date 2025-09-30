#!/usr/bin/env python3
"""
Script de migração para o sistema RBAC
Este script:
1. Cria as permissões básicas do sistema
2. Cria as funções (roles) padrão
3. Associa permissões às funções
4. Migra usuários existentes para o novo sistema
"""

import sys
import os
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.exc import IntegrityError

# Adicionar o diretório app ao path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app import models
from app.database import get_db, engine

def create_permissions(db):
    """Criar permissões básicas do sistema"""
    permissions = [
        # Permissões de usuários
        {"nome": "usuarios.visualizar", "descricao": "Visualizar usuários", "categoria": "usuarios"},
        {"nome": "usuarios.criar", "descricao": "Criar usuários", "categoria": "usuarios"},
        {"nome": "usuarios.editar", "descricao": "Editar usuários", "categoria": "usuarios"},
        {"nome": "usuarios.excluir", "descricao": "Excluir usuários", "categoria": "usuarios"},
        
        # Permissões de chamados
        {"nome": "chamados.visualizar_todos", "descricao": "Visualizar todos os chamados", "categoria": "chamados"},
        {"nome": "chamados.criar", "descricao": "Criar chamados", "categoria": "chamados"},
        {"nome": "chamados.editar_todos", "descricao": "Editar todos os chamados", "categoria": "chamados"},
        {"nome": "chamados.excluir", "descricao": "Excluir chamados", "categoria": "chamados"},
        {"nome": "chamados.gerenciar_status", "descricao": "Gerenciar status dos chamados", "categoria": "chamados"},
        {"nome": "chamados.atribuir", "descricao": "Atribuir chamados", "categoria": "chamados"},
        
        # Permissões de departamentos
        {"nome": "departamentos.visualizar", "descricao": "Visualizar departamentos", "categoria": "departamentos"},
        {"nome": "departamentos.criar", "descricao": "Criar departamentos", "categoria": "departamentos"},
        {"nome": "departamentos.editar", "descricao": "Editar departamentos", "categoria": "departamentos"},
        {"nome": "departamentos.excluir", "descricao": "Excluir departamentos", "categoria": "departamentos"},
        
        # Permissões de pessoas
        {"nome": "pessoas.visualizar", "descricao": "Visualizar pessoas", "categoria": "pessoas"},
        {"nome": "pessoas.criar", "descricao": "Criar pessoas", "categoria": "pessoas"},
        {"nome": "pessoas.editar", "descricao": "Editar pessoas", "categoria": "pessoas"},
        {"nome": "pessoas.excluir", "descricao": "Excluir pessoas", "categoria": "pessoas"},
        
        # Permissões de notificações
        {"nome": "notificacoes.visualizar", "descricao": "Visualizar notificações", "categoria": "notificacoes"},
        {"nome": "notificacoes.criar", "descricao": "Criar notificações", "categoria": "notificacoes"},
        {"nome": "notificacoes.editar", "descricao": "Editar notificações", "categoria": "notificacoes"},
        {"nome": "notificacoes.excluir", "descricao": "Excluir notificações", "categoria": "notificacoes"},
        
        # Permissões de almoxarifado
        {"nome": "almoxarifado.visualizar", "descricao": "Visualizar almoxarifado", "categoria": "almoxarifado"},
        {"nome": "almoxarifado.criar", "descricao": "Criar itens do almoxarifado", "categoria": "almoxarifado"},
        {"nome": "almoxarifado.editar", "descricao": "Editar itens do almoxarifado", "categoria": "almoxarifado"},
        {"nome": "almoxarifado.excluir", "descricao": "Excluir itens do almoxarifado", "categoria": "almoxarifado"},
        {"nome": "almoxarifado.movimentar", "descricao": "Realizar movimentações", "categoria": "almoxarifado"},
        {"nome": "almoxarifado.requisitar", "descricao": "Criar requisições", "categoria": "almoxarifado"},
        {"nome": "almoxarifado.aprovar", "descricao": "Aprovar requisições", "categoria": "almoxarifado"},
        
        # Permissões de inventário
        {"nome": "inventario.visualizar", "descricao": "Visualizar inventário", "categoria": "inventario"},
        {"nome": "inventario.criar", "descricao": "Criar itens do inventário", "categoria": "inventario"},
        {"nome": "inventario.editar", "descricao": "Editar itens do inventário", "categoria": "inventario"},
        {"nome": "inventario.excluir", "descricao": "Excluir itens do inventário", "categoria": "inventario"},
        {"nome": "inventario.manutencao", "descricao": "Gerenciar manutenções", "categoria": "inventario"},
        
        # Permissões de sistema
        {"nome": "permissoes.visualizar", "descricao": "Visualizar permissões", "categoria": "sistema"},
        {"nome": "permissoes.criar", "descricao": "Criar permissões", "categoria": "sistema"},
        {"nome": "permissoes.editar", "descricao": "Editar permissões", "categoria": "sistema"},
        {"nome": "permissoes.excluir", "descricao": "Excluir permissões", "categoria": "sistema"},
        
        {"nome": "funcoes.visualizar", "descricao": "Visualizar funções", "categoria": "sistema"},
        {"nome": "funcoes.criar", "descricao": "Criar funções", "categoria": "sistema"},
        {"nome": "funcoes.editar", "descricao": "Editar funções", "categoria": "sistema"},
        {"nome": "funcoes.excluir", "descricao": "Excluir funções", "categoria": "sistema"},
    ]
    
    created_permissions = {}
    for perm_data in permissions:
        # Verificar se a permissão já existe
        existing = db.query(models.Permissao).filter(models.Permissao.nome == perm_data["nome"]).first()
        if not existing:
            permission = models.Permissao(**perm_data)
            db.add(permission)
            db.commit()
            db.refresh(permission)
            created_permissions[perm_data["nome"]] = permission
            print(f"✓ Permissão criada: {perm_data['nome']}")
        else:
            created_permissions[perm_data["nome"]] = existing
            print(f"- Permissão já existe: {perm_data['nome']}")
    
    return created_permissions

def create_roles(db, permissions):
    """Criar funções (roles) padrão"""
    roles_data = [
        {
            "nome": "Administrador",
            "descricao": "Acesso total ao sistema",
            "permissions": list(permissions.keys())  # Todas as permissões
        },
        {
            "nome": "Técnico",
            "descricao": "Técnico de TI com acesso a chamados e inventário",
            "permissions": [
                "chamados.visualizar_todos", "chamados.criar", "chamados.editar_todos", 
                "chamados.excluir", "chamados.gerenciar_status", "chamados.atribuir",
                "inventario.visualizar", "inventario.criar", "inventario.editar", 
                "inventario.manutencao",
                "notificacoes.visualizar", "notificacoes.criar",
                "pessoas.visualizar"
            ]
        },
        {
            "nome": "RH",
            "descricao": "Recursos Humanos com acesso a pessoas e usuários",
            "permissions": [
                "pessoas.visualizar", "pessoas.criar", "pessoas.editar", "pessoas.excluir",
                "usuarios.visualizar", "usuarios.criar", "usuarios.editar",
                "departamentos.visualizar", "departamentos.criar", "departamentos.editar",
                "chamados.criar", "notificacoes.visualizar"
            ]
        },
        {
            "nome": "Almoxarifado",
            "descricao": "Responsável pelo almoxarifado",
            "permissions": [
                "almoxarifado.visualizar", "almoxarifado.criar", "almoxarifado.editar",
                "almoxarifado.movimentar", "almoxarifado.requisitar", "almoxarifado.aprovar",
                "chamados.criar", "notificacoes.visualizar"
            ]
        },
        {
            "nome": "Usuário",
            "descricao": "Usuário padrão do sistema",
            "permissions": [
                "chamados.criar", "notificacoes.visualizar", "almoxarifado.requisitar"
            ]
        }
    ]
    
    created_roles = {}
    for role_data in roles_data:
        # Verificar se a função já existe
        existing = db.query(models.Funcao).filter(models.Funcao.nome == role_data["nome"]).first()
        if not existing:
            role = models.Funcao(
                nome=role_data["nome"],
                descricao=role_data["descricao"],
                ativo=True
            )
            db.add(role)
            db.commit()
            db.refresh(role)
            
            # Associar permissões à função
            for perm_name in role_data["permissions"]:
                if perm_name in permissions:
                    funcao_permissao = models.FuncaoPermissao(
                        funcao_id=role.id,
                        permissao_id=permissions[perm_name].id
                    )
                    db.add(funcao_permissao)
            
            db.commit()
            created_roles[role_data["nome"]] = role
            print(f"✓ Função criada: {role_data['nome']} com {len(role_data['permissions'])} permissões")
        else:
            created_roles[role_data["nome"]] = existing
            print(f"- Função já existe: {role_data['nome']}")
    
    return created_roles

def migrate_existing_users(db, roles):
    """Migrar usuários existentes para o novo sistema"""
    # Mapeamento de tipos antigos para novas funções
    type_to_role = {
        "admin": "Administrador",
        "tecnico": "Técnico", 
        "rh": "RH",
        "almoxarifado": "Almoxarifado",
        "usuario": "Usuário"
    }
    
    # Buscar usuários que ainda têm o campo tipo
    users = db.query(models.Usuario).all()
    migrated_count = 0
    
    for user in users:
        # Verificar se o usuário já tem funções associadas
        existing_roles = db.query(models.UsuarioFuncao).filter(models.UsuarioFuncao.usuario_id == user.id).count()
        
        if existing_roles == 0:
            # Usuário ainda não migrado
            if hasattr(user, 'tipo') and user.tipo:
                role_name = type_to_role.get(user.tipo, "Usuário")
                if role_name in roles:
                    usuario_funcao = models.UsuarioFuncao(
                        usuario_id=user.id,
                        funcao_id=roles[role_name].id
                    )
                    db.add(usuario_funcao)
                    migrated_count += 1
                    print(f"✓ Usuário {user.nome} migrado de '{user.tipo}' para '{role_name}'")
                else:
                    print(f"⚠ Tipo '{user.tipo}' não encontrado para usuário {user.nome}")
            else:
                # Usuário sem tipo, atribuir função padrão
                usuario_funcao = models.UsuarioFuncao(
                    usuario_id=user.id,
                    funcao_id=roles["Usuário"].id
                )
                db.add(usuario_funcao)
                migrated_count += 1
                print(f"✓ Usuário {user.nome} recebeu função padrão 'Usuário'")
    
    if migrated_count > 0:
        db.commit()
        print(f"✓ {migrated_count} usuários migrados com sucesso")
    else:
        print("- Nenhum usuário precisou ser migrado")

def main():
    """Função principal de migração"""
    print("🚀 Iniciando migração para sistema RBAC...")
    
    # Criar sessão do banco
    db = next(get_db())
    
    try:
        # 1. Criar permissões
        print("\n📋 Criando permissões...")
        permissions = create_permissions(db)
        
        # 2. Criar funções e associar permissões
        print("\n👥 Criando funções...")
        roles = create_roles(db, permissions)
        
        # 3. Migrar usuários existentes
        print("\n🔄 Migrando usuários existentes...")
        migrate_existing_users(db, roles)
        
        print("\n✅ Migração concluída com sucesso!")
        print("\nResumo:")
        print(f"- {len(permissions)} permissões configuradas")
        print(f"- {len(roles)} funções criadas")
        print("\nO sistema RBAC está pronto para uso!")
        
    except Exception as e:
        print(f"\n❌ Erro durante a migração: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    main()