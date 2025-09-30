import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Usuario, Permissao

def check_admin_compras_permissions():
    """Verificar permissões do admin para requisições de compras"""
    
    # Carregar variáveis de ambiente
    load_dotenv()
    DATABASE_URL = os.getenv("DATABASE_URL")
    
    # Conectar ao banco
    engine = create_engine(DATABASE_URL)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        # Buscar usuário admin
        admin_user = db.query(Usuario).filter(Usuario.email == "admin@teste.com").first()
        
        if admin_user:
            print(f"✅ Usuário admin encontrado: {admin_user.nome}")
            
            # Listar todas as permissões do admin
            all_permissions = []
            for funcao in admin_user.funcoes:
                print(f"\n📋 Função: {funcao.nome}")
                for permissao in funcao.permissoes:
                    all_permissions.append(permissao.nome)
                    print(f"  - {permissao.nome}")
            
            # Verificar permissões específicas de compras
            compras_permissions = [
                "requisicoes_compras.visualizar",
                "requisicoes_compras.criar", 
                "requisicoes_compras.receber",
                "requisicoes_compras.gerenciar"
            ]
            
            print(f"\n🔍 Verificando permissões de compras:")
            for perm in compras_permissions:
                has_perm = perm in all_permissions
                status = "✅" if has_perm else "❌"
                print(f"  {status} {perm}")
            
            # Verificar se existem essas permissões no banco
            print(f"\n📊 Permissões de compras no banco:")
            for perm_name in compras_permissions:
                perm = db.query(Permissao).filter(Permissao.nome == perm_name).first()
                if perm:
                    print(f"  ✅ {perm_name} (ID: {perm.id})")
                else:
                    print(f"  ❌ {perm_name} - NÃO EXISTE")
                
        else:
            print("❌ Usuário admin não encontrado")
                
    except Exception as e:
        print(f"❌ Erro: {str(e)}")
        import traceback
        traceback.print_exc()
        
    finally:
        db.close()

if __name__ == "__main__":
    check_admin_compras_permissions()