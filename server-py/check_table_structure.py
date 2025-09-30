import os
import sys
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

# Carregar variáveis de ambiente
load_dotenv()

def check_requisicoes_table():
    """Verificar a estrutura da tabela requisicoes"""
    try:
        DATABASE_URL = os.getenv("DATABASE_URL")
        if not DATABASE_URL:
            print("❌ DATABASE_URL não encontrada")
            return
            
        engine = create_engine(DATABASE_URL)
        
        print("🔍 Verificando estrutura da tabela requisicoes...")
        
        with engine.connect() as connection:
            # Verificar colunas da tabela requisicoes
            result = connection.execute(text("""
                SELECT column_name, data_type, is_nullable, column_default
                FROM information_schema.columns 
                WHERE table_name = 'requisicoes'
                ORDER BY ordinal_position
            """))
            
            columns = result.fetchall()
            
            if not columns:
                print("❌ Tabela requisicoes não encontrada")
                return
                
            print("✅ Estrutura da tabela requisicoes:")
            for column in columns:
                print(f"   {column[0]} | {column[1]} | Nullable: {column[2]} | Default: {column[3]}")
                
            # Verificar especificamente a coluna tipo
            tipo_column = [col for col in columns if col[0] == 'tipo']
            if tipo_column:
                print(f"\n✅ Coluna 'tipo' encontrada: {tipo_column[0]}")
            else:
                print("\n❌ Coluna 'tipo' NÃO encontrada")
                
            # Verificar se há dados na tabela
            count_result = connection.execute(text("SELECT COUNT(*) FROM requisicoes"))
            count = count_result.fetchone()[0]
            print(f"\n📊 Total de registros na tabela: {count}")
            
            if count > 0:
                # Mostrar alguns registros
                sample_result = connection.execute(text("SELECT id, solicitante_id, departamento_id, status FROM requisicoes LIMIT 3"))
                samples = sample_result.fetchall()
                print("\n📋 Exemplos de registros:")
                for sample in samples:
                    print(f"   ID: {sample[0]} | Solicitante: {sample[1]} | Depto: {sample[2]} | Status: {sample[3]}")
        
    except Exception as e:
        print(f"❌ Erro: {e}")

if __name__ == "__main__":
    check_requisicoes_table()