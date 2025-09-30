import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Usuario

def check_admin_user():
    """Verificar dados do usuário admin"""
    
    # Carregar variáveis de ambiente
    load_dotenv()
    DATABASE_URL = os.getenv("DATABASE_URL")
    
    # Conectar ao banco
    engine = create_engine(DATABASE_URL)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        # Buscar usuário admin
        admin_user = db.query(Usuario).filter(Usuario.nome == "admin").first()
        
        if admin_user:
            print(f"✅ Usuário admin encontrado:")
            print(f"  ID: {admin_user.id}")
            print(f"  Nome: {admin_user.nome}")
            print(f"  Email: {admin_user.email}")
            print(f"  Ativo: {admin_user.ativo}")
            
            # Verificar se tem funções
            if admin_user.funcoes:
                print(f"  Funções: {[f.nome for f in admin_user.funcoes]}")
            else:
                print("  ⚠️ Sem funções atribuídas")
                
        else:
            print("❌ Usuário admin não encontrado")
            
            # Listar todos os usuários para debug
            print("\n📋 Todos os usuários:")
            users = db.query(Usuario).all()
            for user in users:
                print(f"  - ID: {user.id}, Nome: {user.nome}, Email: {user.email}")
                
    except Exception as e:
        print(f"❌ Erro: {str(e)}")
        
    finally:
        db.close()

if __name__ == "__main__":
    check_admin_user()