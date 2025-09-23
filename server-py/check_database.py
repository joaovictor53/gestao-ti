#!/usr/bin/env python3
"""
Script para verificar o estado atual do banco de dados
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import inspect, text
from app.database import engine
from app.models import Base

def check_database_status():
    """Verifica o estado atual do banco de dados"""
    try:
        print("🔍 Verificando estado do banco de dados...")
        
        # Criar inspector para verificar tabelas
        inspector = inspect(engine)
        
        # Listar tabelas existentes
        existing_tables = inspector.get_table_names()
        print(f"\n📊 Tabelas existentes no banco ({len(existing_tables)}):")
        for table in sorted(existing_tables):
            print(f"  ✓ {table}")
        
        # Listar tabelas definidas nos modelos
        model_tables = list(Base.metadata.tables.keys())
        print(f"\n📋 Tabelas definidas nos modelos ({len(model_tables)}):")
        for table in sorted(model_tables):
            print(f"  • {table}")
        
        # Verificar tabelas faltantes
        missing_tables = set(model_tables) - set(existing_tables)
        if missing_tables:
            print(f"\n⚠️  Tabelas faltantes ({len(missing_tables)}):")
            for table in sorted(missing_tables):
                print(f"  ❌ {table}")
        else:
            print("\n✅ Todas as tabelas dos modelos estão presentes no banco!")
        
        # Verificar tabelas extras (que existem no banco mas não nos modelos)
        extra_tables = set(existing_tables) - set(model_tables)
        if extra_tables:
            print(f"\n📝 Tabelas extras no banco ({len(extra_tables)}):")
            for table in sorted(extra_tables):
                print(f"  + {table}")
        
        # Testar conexão
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            print(f"\n🔗 Conexão com banco: ✅ OK")
        
        return {
            'existing_tables': existing_tables,
            'model_tables': model_tables,
            'missing_tables': list(missing_tables),
            'extra_tables': list(extra_tables),
            'connection_ok': True
        }
        
    except Exception as e:
        print(f"❌ Erro ao verificar banco de dados: {e}")
        return {
            'existing_tables': [],
            'model_tables': [],
            'missing_tables': [],
            'extra_tables': [],
            'connection_ok': False,
            'error': str(e)
        }

if __name__ == "__main__":
    print("🚀 Iniciando verificação do banco de dados...")
    status = check_database_status()
    
    if status['connection_ok']:
        print("\n✅ Verificação concluída com sucesso!")
    else:
        print(f"\n❌ Verificação falhou: {status.get('error', 'Erro desconhecido')}")