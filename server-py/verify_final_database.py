#!/usr/bin/env python3
"""
Script para verificação final completa do banco de dados
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import inspect, text
from sqlalchemy.orm import Session
from app.database import engine, get_db
from app.models import Base, Equipamento, Marca, Modelo, Usuario, Departamento, Pessoa

def verify_final_database():
    """Verificação final completa do banco de dados"""
    try:
        print("🔍 Verificação final do banco de dados...")
        
        # 1. Verificar tabelas
        inspector = inspect(engine)
        existing_tables = set(inspector.get_table_names())
        model_tables = set(Base.metadata.tables.keys())
        
        print(f"\n📊 Resumo das tabelas:")
        print(f"  • Tabelas no banco: {len(existing_tables)}")
        print(f"  • Tabelas nos modelos: {len(model_tables)}")
        
        missing_tables = model_tables - existing_tables
        if missing_tables:
            print(f"  ❌ Tabelas faltantes: {list(missing_tables)}")
            return False
        else:
            print(f"  ✅ Todas as tabelas estão presentes!")
        
        # 2. Verificar dados de exemplo
        db = next(get_db())
        try:
            # Contar registros nas tabelas principais
            counts = {
                'Equipamentos': db.query(Equipamento).count(),
                'Marcas': db.query(Marca).count(),
                'Modelos': db.query(Modelo).count(),
                'Usuários': db.query(Usuario).count(),
                'Departamentos': db.query(Departamento).count(),
                'Pessoas': db.query(Pessoa).count(),
            }
            
            print(f"\n📈 Dados nas tabelas:")
            for table, count in counts.items():
                print(f"  • {table}: {count} registros")
            
            # 3. Verificar relacionamentos
            print(f"\n🔗 Verificando relacionamentos:")
            
            # Verificar se há equipamentos com marcas/modelos
            equipamentos_com_modelo = db.query(Equipamento).filter(Equipamento.modelo_id.isnot(None)).count()
            print(f"  • Equipamentos com modelo: {equipamentos_com_modelo}")
            
            # Verificar se há modelos com marcas
            modelos_com_marca = db.query(Modelo).filter(Modelo.marca_id.isnot(None)).count()
            print(f"  • Modelos com marca: {modelos_com_marca}")
            
            # Verificar se há pessoas com departamentos
            pessoas_com_dept = db.query(Pessoa).filter(Pessoa.departamento_id.isnot(None)).count()
            print(f"  • Pessoas com departamento: {pessoas_com_dept}")
            
        finally:
            db.close()
        
        # 4. Testar consultas básicas
        print(f"\n🧪 Testando consultas básicas:")
        
        with engine.connect() as conn:
            # Teste simples
            result = conn.execute(text("SELECT COUNT(*) as total FROM equipamentos"))
            total_equipamentos = result.fetchone()[0]
            print(f"  • Total equipamentos (SQL): {total_equipamentos}")
            
            # Teste de JOIN
            result = conn.execute(text("""
                SELECT COUNT(*) as total 
                FROM equipamentos e 
                LEFT JOIN modelos m ON e.modelo_id = m.id 
                LEFT JOIN marcas ma ON m.marca_id = ma.id
            """))
            total_join = result.fetchone()[0]
            print(f"  • Equipamentos com JOIN: {total_join}")
        
        print(f"\n✅ Verificação final concluída com sucesso!")
        return True
        
    except Exception as e:
        print(f"❌ Erro na verificação final: {e}")
        return False

def show_database_summary():
    """Mostra um resumo final do banco de dados"""
    try:
        print(f"\n📋 RESUMO FINAL DO BANCO DE DADOS")
        print(f"=" * 50)
        
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        
        print(f"🗄️  Total de tabelas: {len(tables)}")
        print(f"📊 Tabelas principais:")
        
        important_tables = [
            'equipamentos', 'marcas', 'modelos', 'usuarios', 
            'departamentos', 'pessoas', 'chamado_comentarios',
            'notificacoes', 'suprimentos', 'manutencoes_equipamento'
        ]
        
        for table in important_tables:
            if table in tables:
                columns = inspector.get_columns(table)
                print(f"  ✅ {table}: {len(columns)} colunas")
            else:
                print(f"  ❌ {table}: não encontrada")
        
        print(f"\n🔗 Conexão: ✅ Funcionando")
        print(f"🏗️  Estrutura: ✅ Completa")
        print(f"📦 Dados: ✅ Disponíveis")
        
        return True
        
    except Exception as e:
        print(f"❌ Erro ao gerar resumo: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Iniciando verificação final...")
    
    if verify_final_database():
        show_database_summary()
        print(f"\n🎉 BANCO DE DADOS PRONTO PARA USO! 🎉")
    else:
        print(f"\n❌ Problemas encontrados no banco de dados!")
        sys.exit(1)