#!/usr/bin/env python3
"""
Script para corrigir a estrutura da tabela materiais_almoxarifado
"""

import sys
sys.path.append('app')

from app.database import engine
from sqlalchemy import text

def fix_almoxarifado_table():
    """Corrigir estrutura da tabela materiais_almoxarifado"""
    print("=== CORREÇÃO DA TABELA MATERIAIS_ALMOXARIFADO ===")
    print()
    
    with engine.connect() as conn:
        # Verificar colunas existentes
        result = conn.execute(text("""
            SELECT column_name
            FROM information_schema.columns 
            WHERE table_name = 'materiais_almoxarifado'
        """))
        
        existing_columns = [row[0] for row in result.fetchall()]
        print(f"Colunas existentes: {existing_columns}")
        print()
        
        # Lista de colunas que devem existir
        required_columns = {
            'unidade_medida': 'VARCHAR(20) NOT NULL DEFAULT \'unidade\'',
            'data_validade': 'DATE'
        }
        
        # Adicionar colunas faltantes
        for column_name, column_definition in required_columns.items():
            if column_name not in existing_columns:
                print(f"Adicionando coluna '{column_name}'...")
                try:
                    conn.execute(text(f"""
                        ALTER TABLE materiais_almoxarifado 
                        ADD COLUMN {column_name} {column_definition}
                    """))
                    conn.commit()
                    print(f"✅ Coluna '{column_name}' adicionada com sucesso!")
                except Exception as e:
                    print(f"❌ Erro ao adicionar coluna '{column_name}': {e}")
                    conn.rollback()
            else:
                print(f"✅ Coluna '{column_name}' já existe")
        
        print()
        
        # Verificar estrutura final
        result = conn.execute(text("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns 
            WHERE table_name = 'materiais_almoxarifado'
            ORDER BY ordinal_position
        """))
        
        columns = result.fetchall()
        print("Estrutura final da tabela materiais_almoxarifado:")
        for col in columns:
            print(f"  - {col[0]} ({col[1]}) - Nullable: {col[2]}")
        
        print()
        print("✅ Correção da tabela concluída!")

if __name__ == "__main__":
    fix_almoxarifado_table()