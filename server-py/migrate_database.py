#!/usr/bin/env python3
"""
Script para executar migrações do banco de dados
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import inspect, text
from app.database import engine, create_tables
from app.models import Base

def run_migrations():
    """Executa as migrações do banco de dados"""
    try:
        print("🚀 Iniciando migrações do banco de dados...")
        
        # Verificar estado antes da migração
        inspector = inspect(engine)
        tables_before = set(inspector.get_table_names())
        print(f"📊 Tabelas antes da migração: {len(tables_before)}")
        
        # Executar create_tables (que é idempotente)
        print("🔧 Executando create_tables()...")
        create_tables()
        print("✅ create_tables() executado com sucesso!")
        
        # Verificar estado após a migração
        inspector = inspect(engine)
        tables_after = set(inspector.get_table_names())
        print(f"📊 Tabelas após a migração: {len(tables_after)}")
        
        # Verificar se novas tabelas foram criadas
        new_tables = tables_after - tables_before
        if new_tables:
            print(f"🆕 Novas tabelas criadas ({len(new_tables)}):")
            for table in sorted(new_tables):
                print(f"  ✓ {table}")
        else:
            print("ℹ️  Nenhuma nova tabela foi criada (todas já existiam)")
        
        # Verificar se todas as tabelas dos modelos estão presentes
        model_tables = set(Base.metadata.tables.keys())
        missing_tables = model_tables - tables_after
        
        if missing_tables:
            print(f"⚠️  Tabelas ainda faltantes ({len(missing_tables)}):")
            for table in sorted(missing_tables):
                print(f"  ❌ {table}")
            return False
        else:
            print("✅ Todas as tabelas dos modelos estão presentes!")
        
        # Testar conexão final
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            print("🔗 Conexão final: ✅ OK")
        
        return True
        
    except Exception as e:
        print(f"❌ Erro durante migração: {e}")
        return False

def verify_table_structure():
    """Verifica a estrutura das tabelas principais"""
    try:
        print("\n🔍 Verificando estrutura das tabelas...")
        
        inspector = inspect(engine)
        
        # Verificar algumas tabelas importantes
        important_tables = ['equipamentos', 'marcas', 'modelos', 'usuarios', 'departamentos']
        
        for table_name in important_tables:
            if table_name in inspector.get_table_names():
                columns = inspector.get_columns(table_name)
                print(f"📋 {table_name}: {len(columns)} colunas")
                
                # Mostrar algumas colunas importantes
                key_columns = [col['name'] for col in columns[:5]]
                print(f"   Colunas: {', '.join(key_columns)}{'...' if len(columns) > 5 else ''}")
            else:
                print(f"❌ {table_name}: não encontrada")
        
        return True
        
    except Exception as e:
        print(f"❌ Erro ao verificar estrutura: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Iniciando processo de migração...")
    
    # Executar migrações
    if run_migrations():
        print("\n✅ Migrações executadas com sucesso!")
        
        # Verificar estrutura
        if verify_table_structure():
            print("\n✅ Estrutura das tabelas verificada!")
        
        print("\n🎉 Processo de migração concluído com sucesso!")
    else:
        print("\n❌ Falha no processo de migração!")
        sys.exit(1)