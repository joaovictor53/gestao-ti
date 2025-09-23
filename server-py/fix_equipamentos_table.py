#!/usr/bin/env python3
"""
Script para corrigir a estrutura da tabela de equipamentos
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import text, inspect
from app.database import engine

def fix_equipamentos_table():
    """Corrige a estrutura da tabela de equipamentos"""
    try:
        print("🔧 Corrigindo estrutura da tabela de equipamentos...")
        
        with engine.connect() as conn:
            # Verificar estrutura atual
            inspector = inspect(engine)
            columns = inspector.get_columns('equipamentos')
            column_names = [col['name'] for col in columns]
            
            print(f"📋 Colunas atuais: {column_names}")
            
            # Verificar se modelo_id existe
            if 'modelo_id' not in column_names:
                print("➕ Adicionando coluna modelo_id...")
                conn.execute(text("""
                    ALTER TABLE equipamentos 
                    ADD COLUMN modelo_id INTEGER REFERENCES modelos(id)
                """))
                conn.commit()
                print("✅ Coluna modelo_id adicionada!")
            else:
                print("✅ Coluna modelo_id já existe!")
            
            # Verificar se data_aquisicao existe
            if 'data_aquisicao' not in column_names:
                print("➕ Adicionando coluna data_aquisicao...")
                conn.execute(text("""
                    ALTER TABLE equipamentos 
                    ADD COLUMN data_aquisicao DATE
                """))
                conn.commit()
                print("✅ Coluna data_aquisicao adicionada!")
            else:
                print("✅ Coluna data_aquisicao já existe!")
            
            # Verificar se usuario_responsavel_id existe
            if 'usuario_responsavel_id' not in column_names:
                print("➕ Adicionando coluna usuario_responsavel_id...")
                conn.execute(text("""
                    ALTER TABLE equipamentos 
                    ADD COLUMN usuario_responsavel_id INTEGER REFERENCES usuarios(id)
                """))
                conn.commit()
                print("✅ Coluna usuario_responsavel_id adicionada!")
            else:
                print("✅ Coluna usuario_responsavel_id já existe!")
            
            # Verificar se data_ultima_manutencao existe
            if 'data_ultima_manutencao' not in column_names:
                print("➕ Adicionando coluna data_ultima_manutencao...")
                conn.execute(text("""
                    ALTER TABLE equipamentos 
                    ADD COLUMN data_ultima_manutencao DATE
                """))
                conn.commit()
                print("✅ Coluna data_ultima_manutencao adicionada!")
            else:
                print("✅ Coluna data_ultima_manutencao já existe!")
            
            # Verificar se periodicidade_manutencao_meses existe
            if 'periodicidade_manutencao_meses' not in column_names:
                print("➕ Adicionando coluna periodicidade_manutencao_meses...")
                conn.execute(text("""
                    ALTER TABLE equipamentos 
                    ADD COLUMN periodicidade_manutencao_meses INTEGER DEFAULT 6
                """))
                conn.commit()
                print("✅ Coluna periodicidade_manutencao_meses adicionada!")
            else:
                print("✅ Coluna periodicidade_manutencao_meses já existe!")
            
            # Remover colunas antigas se existirem
            if 'marca' in column_names:
                print("🗑️ Removendo coluna marca antiga...")
                conn.execute(text("ALTER TABLE equipamentos DROP COLUMN marca"))
                conn.commit()
                print("✅ Coluna marca removida!")
            
            if 'modelo' in column_names:
                print("🗑️ Removendo coluna modelo antiga...")
                conn.execute(text("ALTER TABLE equipamentos DROP COLUMN modelo"))
                conn.commit()
                print("✅ Coluna modelo removida!")
        
        print("✅ Estrutura da tabela equipamentos corrigida!")
        return True
        
    except Exception as e:
        print(f"❌ Erro ao corrigir tabela: {e}")
        return False

def verify_equipamentos_structure():
    """Verifica a estrutura final da tabela equipamentos"""
    try:
        print("\n🔍 Verificando estrutura final...")
        
        inspector = inspect(engine)
        columns = inspector.get_columns('equipamentos')
        
        expected_columns = [
            'id', 'nome', 'descricao', 'tipo', 'modelo_id', 'numero_serie',
            'patrimonio', 'status', 'localizacao', 'departamento_id',
            'usuario_responsavel_id', 'data_aquisicao', 'valor_aquisicao',
            'garantia_ate', 'observacoes', 'data_ultima_manutencao',
            'periodicidade_manutencao_meses', 'ativo', 'criadoEm', 'atualizadoEm'
        ]
        
        actual_columns = [col['name'] for col in columns]
        
        print(f"📊 Colunas encontradas ({len(actual_columns)}):")
        for col in sorted(actual_columns):
            status = "✅" if col in expected_columns else "❓"
            print(f"  {status} {col}")
        
        missing = set(expected_columns) - set(actual_columns)
        if missing:
            print(f"\n❌ Colunas faltantes: {list(missing)}")
            return False
        
        print(f"\n✅ Estrutura da tabela equipamentos está correta!")
        return True
        
    except Exception as e:
        print(f"❌ Erro na verificação: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Iniciando correção da tabela equipamentos...")
    
    if fix_equipamentos_table():
        if verify_equipamentos_structure():
            print(f"\n🎉 TABELA EQUIPAMENTOS CORRIGIDA COM SUCESSO! 🎉")
        else:
            print(f"\n❌ Problemas na estrutura final!")
            sys.exit(1)
    else:
        print(f"\n❌ Falha na correção da tabela!")
        sys.exit(1)