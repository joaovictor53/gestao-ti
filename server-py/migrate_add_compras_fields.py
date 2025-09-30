#!/usr/bin/env python3
"""
Script de migração para adicionar campos específicos de requisições de compras
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine, text
from app.database import DATABASE_URL

def run_migration():
    """Executa a migração para adicionar campos de requisições de compras"""
    engine = create_engine(DATABASE_URL)
    
    print("🚀 Iniciando migração para adicionar campos de requisições de compras...")
    
    try:
        with engine.connect() as connection:
            # Lista de campos a serem adicionados
            fields_to_add = [
                ("descricao_materiais", "TEXT"),
                ("justificativa_compra", "TEXT"),
                ("valor_estimado", "VARCHAR(20)"),
                ("urgencia", "VARCHAR(20) DEFAULT 'NORMAL'")
            ]
            
            for field_name, field_type in fields_to_add:
                # Verificar se a coluna já existe
                result = connection.execute(text(f"""
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name = 'requisicoes' AND column_name = '{field_name}'
                """))
                
                if result.fetchone():
                    print(f"⚠️  Coluna '{field_name}' já existe na tabela requisicoes")
                    continue
                
                # Adicionar a coluna
                print(f"📝 Adicionando coluna '{field_name}' à tabela requisicoes...")
                connection.execute(text(f"""
                    ALTER TABLE requisicoes 
                    ADD COLUMN {field_name} {field_type}
                """))
            
            # Commit das alterações
            connection.commit()
            
            print("✅ Migração concluída com sucesso!")
            print("📋 Campos específicos para requisições de compras foram adicionados")
            
    except Exception as e:
        print(f"❌ Erro durante a migração: {e}")
        raise

if __name__ == "__main__":
    run_migration()