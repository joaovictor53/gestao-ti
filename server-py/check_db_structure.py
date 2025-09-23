#!/usr/bin/env python3
"""
Script para verificar a estrutura das tabelas do almoxarifado
"""

import sys
sys.path.append('app')

from app.database import engine
from sqlalchemy import text

def check_database_structure():
    """Verificar estrutura do banco de dados"""
    print("=== VERIFICAÇÃO DA ESTRUTURA DO BANCO ===")
    print()
    
    with engine.connect() as conn:
        # Verificar se a tabela existe
        result = conn.execute(text("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name LIKE '%almoxarifado%'
        """))
        
        tables = result.fetchall()
        print("Tabelas do almoxarifado encontradas:")
        for table in tables:
            print(f"  - {table[0]}")
        
        if not tables:
            print("Nenhuma tabela do almoxarifado encontrada!")
            print("As tabelas precisam ser criadas.")
            return False
        else:
            # Verificar estrutura da tabela materiais_almoxarifado
            result = conn.execute(text("""
                SELECT column_name, data_type, is_nullable
                FROM information_schema.columns 
                WHERE table_name = 'materiais_almoxarifado'
                ORDER BY ordinal_position
            """))
            
            columns = result.fetchall()
            print()
            print("Estrutura da tabela materiais_almoxarifado:")
            for col in columns:
                print(f"  - {col[0]} ({col[1]}) - Nullable: {col[2]}")
            
            # Verificar se a coluna data_validade existe
            has_data_validade = any(col[0] == 'data_validade' for col in columns)
            print()
            print(f"Coluna 'data_validade' existe: {has_data_validade}")
            
            if not has_data_validade:
                print("PROBLEMA IDENTIFICADO: Coluna 'data_validade' não existe na tabela!")
                return False
            
            # Verificar estrutura da tabela movimentacoes_almoxarifado
            result = conn.execute(text("""
                SELECT column_name, data_type, is_nullable
                FROM information_schema.columns 
                WHERE table_name = 'movimentacoes_almoxarifado'
                ORDER BY ordinal_position
            """))
            
            columns = result.fetchall()
            print()
            print("Estrutura da tabela movimentacoes_almoxarifado:")
            for col in columns:
                print(f"  - {col[0]} ({col[1]}) - Nullable: {col[2]}")
            
            return True

if __name__ == "__main__":
    check_database_structure()