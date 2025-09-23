#!/usr/bin/env python3
"""
Script para criar a tabela de pessoas no banco de dados
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.database import engine, get_db
from app.models import Base, Pessoa, Usuario, Departamento, TipoPessoaEnum
from datetime import datetime

def create_pessoas_table():
    """Cria a tabela de pessoas no banco de dados"""
    try:
        # Criar todas as tabelas (incluindo a nova tabela pessoas)
        Base.metadata.create_all(bind=engine)
        print("✅ Tabela de pessoas criada com sucesso!")
        return True
    except Exception as e:
        print(f"❌ Erro ao criar tabela de pessoas: {e}")
        return False

def create_sample_pessoas():
    """Cria algumas pessoas de exemplo"""
    db = next(get_db())
    try:
        # Verificar se já existem pessoas
        existing_pessoas = db.query(Pessoa).count()
        if existing_pessoas > 0:
            print(f"ℹ️  Já existem {existing_pessoas} pessoas no banco de dados.")
            return

        # Buscar departamentos existentes
        departamentos = db.query(Departamento).all()
        if not departamentos:
            print("⚠️  Nenhum departamento encontrado. Criando departamento padrão...")
            dept_geral = Departamento(
                nome="Geral",
                descricao="Departamento geral para pessoas sem departamento específico",
                ativo=True
            )
            db.add(dept_geral)
            db.commit()
            db.refresh(dept_geral)
            departamentos = [dept_geral]

        # Criar pessoas de exemplo
        pessoas_exemplo = [
            {
                "nome": "João Silva",
                "email": "joao.silva@empresa.com",
                "tipo": TipoPessoaEnum.COLABORADOR,
                "documento": "123.456.789-00",
                "departamento_id": departamentos[0].id
            },
            {
                "nome": "Maria Santos",
                "email": "maria.santos@empresa.com", 
                "tipo": TipoPessoaEnum.COLABORADOR,
                "documento": "987.654.321-00",
                "departamento_id": departamentos[0].id
            },
            {
                "nome": "Carlos Visitante",
                "email": "carlos.visitante@email.com",
                "tipo": TipoPessoaEnum.VISITANTE,
                "documento": "111.222.333-44"
            },
            {
                "nome": "Ana Prestadora",
                "email": "ana.prestadora@terceiros.com",
                "tipo": TipoPessoaEnum.PRESTADOR_SERVICO,
                "empresa": "Empresa Terceirizada Ltda",
                "documento": "555.666.777-88"
            }
        ]

        for pessoa_data in pessoas_exemplo:
            pessoa = Pessoa(**pessoa_data)
            db.add(pessoa)

        db.commit()
        print(f"✅ {len(pessoas_exemplo)} pessoas de exemplo criadas com sucesso!")

    except Exception as e:
        print(f"❌ Erro ao criar pessoas de exemplo: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("🚀 Iniciando criação da tabela de pessoas...")
    
    if create_pessoas_table():
        print("📝 Criando pessoas de exemplo...")
        create_sample_pessoas()
        print("✅ Processo concluído com sucesso!")
    else:
        print("❌ Falha na criação da tabela.")