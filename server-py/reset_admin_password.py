import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Usuario
from passlib.context import CryptContext

def reset_admin_password():
    """Resetar senha do admin"""
    
    # Carregar variáveis de ambiente
    load_dotenv()
    DATABASE_URL = os.getenv("DATABASE_URL")
    
    # Conectar ao banco
    engine = create_engine(DATABASE_URL)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    # Configurar hash de senha
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    
    try:
        # Buscar usuário admin
        admin_user = db.query(Usuario).filter(Usuario.email == "admin@teste.com").first()
        
        if admin_user:
            # Resetar senha para "admin123"
            new_password = "admin123"
            hashed_password = pwd_context.hash(new_password)
            
            admin_user.senha = hashed_password
            db.commit()
            
            print(f"✅ Senha do admin resetada com sucesso!")
            print(f"  Email: {admin_user.email}")
            print(f"  Nova senha: {new_password}")
            
        else:
            print("❌ Usuário admin não encontrado")
                
    except Exception as e:
        print(f"❌ Erro: {str(e)}")
        db.rollback()
        
    finally:
        db.close()

if __name__ == "__main__":
    reset_admin_password()