import os
import sys
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import traceback

# Carregar variáveis de ambiente
load_dotenv()

# Adicionar o diretório do projeto ao path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import models, schemas

def test_requisicao_serialization():
    """Testar serialização de requisições"""
    try:
        # Configurar banco de dados
        DATABASE_URL = os.getenv("DATABASE_URL")
        if not DATABASE_URL:
            print("❌ DATABASE_URL não encontrada")
            return
            
        engine = create_engine(DATABASE_URL)
        SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        db = SessionLocal()
        
        print("🔍 Testando serialização de requisições...")
        
        # Buscar uma requisição
        requisicao = db.query(models.Requisicao).first()
        
        if not requisicao:
            print("❌ Nenhuma requisição encontrada no banco")
            return
            
        print(f"✅ Requisição encontrada: ID {requisicao.id}")
        print(f"   Tipo: {requisicao.tipo}")
        print(f"   Status: {requisicao.status}")
        print(f"   Solicitante ID: {requisicao.solicitante_id}")
        
        # Testar acesso aos relacionamentos
        try:
            print(f"   Solicitante: {requisicao.solicitante.nome if requisicao.solicitante else 'None'}")
        except Exception as e:
            print(f"❌ Erro ao acessar solicitante: {e}")
            
        try:
            print(f"   Departamento: {requisicao.departamento.nome if requisicao.departamento else 'None'}")
        except Exception as e:
            print(f"❌ Erro ao acessar departamento: {e}")
            
        try:
            print(f"   Itens: {len(requisicao.itens) if requisicao.itens else 0}")
        except Exception as e:
            print(f"❌ Erro ao acessar itens: {e}")
        
        # Tentar serializar com Pydantic
        try:
            requisicao_out = schemas.RequisicaoOut.model_validate(requisicao)
            print("✅ Serialização com Pydantic bem-sucedida")
            print(f"   JSON: {requisicao_out.model_dump_json()[:200]}...")
        except Exception as e:
            print(f"❌ Erro na serialização Pydantic: {e}")
            print(f"   Traceback: {traceback.format_exc()}")
        
        db.close()
        
    except Exception as e:
        print(f"❌ Erro geral: {e}")
        print(f"   Traceback: {traceback.format_exc()}")

if __name__ == "__main__":
    test_requisicao_serialization()