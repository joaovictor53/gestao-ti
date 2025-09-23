from app.database import get_db
from app.models import Usuario, Departamento
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_servicos_gerais_user():
    """Criar usuário de teste para Serviços Gerais"""
    db = next(get_db())
    
    try:
        # Verificar se já existe departamento Serviços Gerais
        dept_sg = db.query(Departamento).filter(
            Departamento.nome.ilike('%serviços gerais%') | 
            Departamento.nome.ilike('%servicos gerais%')
        ).first()
        
        if not dept_sg:
            # Criar departamento Serviços Gerais
            dept_sg = Departamento(
                nome="Serviços Gerais",
                descricao="Departamento de Serviços Gerais com acesso a material de limpeza",
                ativo=True
            )
            db.add(dept_sg)
            db.commit()
            db.refresh(dept_sg)
            print(f"✅ Departamento Serviços Gerais criado: {dept_sg.nome}")
        else:
            print(f"📋 Departamento Serviços Gerais já existe: {dept_sg.nome}")
        
        # Verificar se já existe usuário de limpeza
        existing_user = db.query(Usuario).filter(Usuario.email == "limpeza@teste.com").first()
        if existing_user:
            print(f"👤 Usuário de limpeza já existe: {existing_user.email}")
            return
        
        # Criar usuário de limpeza
        hashed_password = pwd_context.hash("123456")
        
        limpeza_user = Usuario(
            nome="Funcionário Limpeza",
            email="limpeza@teste.com",
            senha=hashed_password,
            tipo="servicos_gerais",
            ativo=True,
            departamento_id=dept_sg.id
        )
        
        db.add(limpeza_user)
        db.commit()
        db.refresh(limpeza_user)
        
        print(f"✅ Usuário de limpeza criado com sucesso!")
        print(f"   Email: limpeza@teste.com")
        print(f"   Senha: 123456")
        print(f"   Departamento: {dept_sg.nome}")
        print(f"   Tipo: {limpeza_user.tipo}")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Erro ao criar usuário: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    print("🚀 Criando usuário de teste para Serviços Gerais...")
    create_servicos_gerais_user()
    print("✨ Processo concluído!")