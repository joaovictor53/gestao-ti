#!/usr/bin/env python3
"""
Script para adicionar a coluna pessoa_id à tabela usuarios
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import text
from app.database import engine

def fix_usuarios_table():
    """Adiciona a coluna pessoa_id à tabela usuarios se ela não existir"""
    try:
        with engine.connect() as conn:
            # Verificar se a coluna pessoa_id já existe
            result = conn.execute(text("""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name = 'usuarios' AND column_name = 'pessoa_id'
            """))
            
            if result.fetchone() is None:
                # Adicionar a coluna pessoa_id
                conn.execute(text("""
                    ALTER TABLE usuarios 
                    ADD COLUMN pessoa_id INTEGER REFERENCES pessoas(id)
                """))
                conn.commit()
                print("✅ Coluna pessoa_id adicionada à tabela usuarios com sucesso!")
            else:
                print("ℹ️  Coluna pessoa_id já existe na tabela usuarios.")
                
        return True
    except Exception as e:
        print(f"❌ Erro ao adicionar coluna pessoa_id: {e}")
        return False

if __name__ == "__main__":
    print("🔧 Corrigindo estrutura da tabela usuarios...")
    if fix_usuarios_table():
        print("✅ Correção concluída com sucesso!")
    else:
        print("❌ Falha na correção da tabela.")