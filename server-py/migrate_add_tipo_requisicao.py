#!/usr/bin/env python3
"""
Script de migração para adicionar a coluna 'tipo' à tabela requisicoes
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine, text
from app.database import DATABASE_URL
from app.models import TipoRequisicaoEnum

def run_migration():
    """Executa a migração para adicionar a coluna tipo"""
    engine = create_engine(DATABASE_URL)
    
    print("🚀 Iniciando migração para adicionar coluna 'tipo' à tabela requisicoes...")
    
    try:
        with engine.connect() as connection:
            # Verificar se a coluna já existe
            result = connection.execute(text("""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name = 'requisicoes' AND column_name = 'tipo'
            """))
            
            if result.fetchone():
                print("⚠️  Coluna 'tipo' já existe na tabela requisicoes")
                return
            
            # Adicionar a coluna tipo
            print("📝 Adicionando coluna 'tipo' à tabela requisicoes...")
            connection.execute(text("""
                ALTER TABLE requisicoes 
                ADD COLUMN tipo VARCHAR(50) NOT NULL DEFAULT 'MATERIAL_EXPEDIENTE_LIMPEZA'
            """))
            
            # Criar o tipo enum se não existir (PostgreSQL)
            print("📝 Criando tipo enum para tipos de requisição...")
            try:
                connection.execute(text("""
                    CREATE TYPE tiporequisicaoenum AS ENUM ('MATERIAL_EXPEDIENTE_LIMPEZA', 'COMPRAS')
                """))
            except Exception as e:
                if "already exists" in str(e):
                    print("⚠️  Tipo enum já existe")
                else:
                    print(f"⚠️  Erro ao criar enum (pode ser SQLite): {e}")
            
            # Commit das alterações
            connection.commit()
            
            print("✅ Migração concluída com sucesso!")
            print("📋 Todas as requisições existentes foram marcadas como 'MATERIAL_EXPEDIENTE_LIMPEZA'")
            
    except Exception as e:
        print(f"❌ Erro durante a migração: {e}")
        raise

if __name__ == "__main__":
    run_migration()