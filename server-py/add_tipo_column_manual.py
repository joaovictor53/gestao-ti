import os
import sys
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

# Carregar variáveis de ambiente
load_dotenv()

def add_tipo_column():
    """Adicionar manualmente a coluna tipo à tabela requisicoes"""
    try:
        DATABASE_URL = os.getenv("DATABASE_URL")
        if not DATABASE_URL:
            print("❌ DATABASE_URL não encontrada")
            return
            
        engine = create_engine(DATABASE_URL)
        
        print("🚀 Adicionando coluna 'tipo' à tabela requisicoes...")
        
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
            print("📝 Adicionando coluna 'tipo'...")
            connection.execute(text("""
                ALTER TABLE requisicoes 
                ADD COLUMN tipo VARCHAR(50) NOT NULL DEFAULT 'MATERIAL_EXPEDIENTE_LIMPEZA'
            """))
            
            # Commit das alterações
            connection.commit()
            
            print("✅ Coluna 'tipo' adicionada com sucesso!")
            
            # Verificar se foi adicionada
            result = connection.execute(text("""
                SELECT column_name, data_type, column_default
                FROM information_schema.columns 
                WHERE table_name = 'requisicoes' AND column_name = 'tipo'
            """))
            
            column_info = result.fetchone()
            if column_info:
                print(f"✅ Confirmação: {column_info[0]} | {column_info[1]} | Default: {column_info[2]}")
            else:
                print("❌ Erro: Coluna não foi adicionada")
        
    except Exception as e:
        print(f"❌ Erro: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    add_tipo_column()