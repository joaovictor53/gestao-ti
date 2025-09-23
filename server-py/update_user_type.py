import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import sessionmaker
from app.database import engine
from app.models import Usuario

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def update_user_type():
    db = SessionLocal()
    try:
        print("🔄 Atualizando tipo do usuário de limpeza...")
        
        # Buscar o usuário
        user = db.query(Usuario).filter(Usuario.email == "limpeza@teste.com").first()
        
        if user:
            print(f"👤 Usuário encontrado: {user.nome} (tipo atual: {user.tipo})")
            user.tipo = "servicos_gerais"
            db.commit()
            print(f"✅ Tipo atualizado para: {user.tipo}")
        else:
            print("❌ Usuário não encontrado")
            
    except Exception as e:
        print(f"❌ Erro: {e}")
        db.rollback()
    finally:
        db.close()
        print("✨ Processo concluído!")

if __name__ == "__main__":
    update_user_type()