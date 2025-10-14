"""
Script de diagnóstico para testar autenticação
Execute: python -m app.scripts.test_auth
"""

import sys
from pathlib import Path

# Adicionar o diretório raiz ao path
sys.path.insert(0, str(Path(__file__).parent))

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app import models, auth
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def test_database_connection():
    """Testa conexão com o banco de dados"""
    print("=" * 60)
    print("1. TESTANDO CONEXÃO COM BANCO DE DADOS")
    print("=" * 60)
    try:
        db = SessionLocal()
        # Tentar uma query simples
        from sqlalchemy import text
        result = db.execute(text("SELECT 1")).scalar()
        print("✅ Conexão com banco de dados OK")
        db.close()
        return True
    except Exception as e:
        print(f"❌ Erro ao conectar com banco de dados: {e}")
        return False

def list_users():
    """Lista todos os usuários do sistema"""
    print("\n" + "=" * 60)
    print("2. LISTANDO USUÁRIOS NO BANCO DE DADOS")
    print("=" * 60)
    try:
        db = SessionLocal()
        users = db.query(models.Usuario).all()
        
        if not users:
            print("⚠️  NENHUM USUÁRIO ENCONTRADO NO BANCO DE DADOS!")
            print("\nPara criar um usuário admin, execute:")
            print("  python -m app.scripts.create_admin")
        else:
            print(f"✅ Total de usuários: {len(users)}\n")
            for user in users:
                print(f"ID: {user.id}")
                print(f"  Nome: {user.nome}")
                print(f"  Email: {user.email}")
                print(f"  Tipo: {user.tipo}")
                print(f"  Ativo: {user.ativo}")
                print(f"  Senha (hash): {user.senha[:50]}...")
                print("-" * 40)
        
        db.close()
        return len(users) > 0
    except Exception as e:
        print(f"❌ Erro ao listar usuários: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_authentication(email: str = "admin@admin.com", senha: str = "admin"):
    """Testa autenticação com credenciais"""
    print("\n" + "=" * 60)
    print(f"3. TESTANDO AUTENTICAÇÃO")
    print("=" * 60)
    print(f"Email: {email}")
    print(f"Senha: {senha}")
    print("-" * 60)
    
    try:
        db = SessionLocal()
        
        # Buscar usuário
        user = db.query(models.Usuario).filter(models.Usuario.email == email).first()
        
        if not user:
            print(f"❌ Usuário com email '{email}' NÃO ENCONTRADO")
            print("\nUsuários disponíveis:")
            all_users = db.query(models.Usuario).all()
            for u in all_users:
                print(f"  - {u.email} ({u.nome})")
            return False
        
        print(f"✅ Usuário encontrado: {user.nome}")
        print(f"   ID: {user.id}")
        print(f"   Email: {user.email}")
        print(f"   Ativo: {user.ativo}")
        
        if not user.ativo:
            print("❌ USUÁRIO INATIVO - não pode fazer login")
            return False
        
        # Testar senha
        print(f"\nTestando senha...")
        senha_valida = auth.verify_password(senha, user.senha)
        
        if senha_valida:
            print("✅ SENHA VÁLIDA")
            
            # Testar geração de token
            token = auth.create_access_token(data={"sub": user.email, "id": user.id})
            print(f"✅ Token gerado com sucesso")
            print(f"   Token: {token[:50]}...")
            
            return True
        else:
            print("❌ SENHA INVÁLIDA")
            print("\nTentando verificar se a senha está em texto plano...")
            if user.senha == senha:
                print("⚠️  SENHA ESTÁ EM TEXTO PLANO!")
                print("   Criando novo hash...")
                user.senha = pwd_context.hash(senha)
                db.commit()
                print("✅ Senha atualizada para hash bcrypt")
                return True
            else:
                print("❌ Senha não confere de nenhuma forma")
                return False
        
    except Exception as e:
        print(f"❌ Erro durante autenticação: {e}")
        import traceback
        traceback.print_exc()
        return False
    finally:
        db.close()

def test_login_endpoint_simulation():
    """Simula o que acontece no endpoint de login"""
    print("\n" + "=" * 60)
    print("4. SIMULANDO ENDPOINT DE LOGIN")
    print("=" * 60)
    
    try:
        db = SessionLocal()
        email = "admin@admin.com"
        senha = "admin"
        
        print(f"Tentando autenticar: {email}")
        user = auth.authenticate_user(db, email, senha)
        
        if not user:
            print("❌ authenticate_user retornou False")
            print("   O login FALHARIA no endpoint")
            return False
        
        print(f"✅ authenticate_user retornou usuário: {user.nome}")
        print("   O login PASSARIA no endpoint")
        
        # Verificar funções e permissões
        print("\nCarregando funções e permissões...")
        user_funcoes = db.query(models.Funcao).join(
            models.UsuarioFuncao, models.Funcao.id == models.UsuarioFuncao.funcao_id
        ).filter(
            models.UsuarioFuncao.usuario_id == user.id,
            models.Funcao.ativo == True
        ).all()
        
        print(f"✅ Funções encontradas: {len(user_funcoes)}")
        for funcao in user_funcoes:
            print(f"   - {funcao.nome}")
        
        permissoes = set()
        for funcao in user_funcoes:
            funcao_permissoes = db.query(models.Permissao).join(
                models.FuncaoPermissao, models.Permissao.id == models.FuncaoPermissao.permissao_id
            ).filter(models.FuncaoPermissao.funcao_id == funcao.id).all()
            
            for permissao in funcao_permissoes:
                permissoes.add(permissao.nome)
        
        print(f"✅ Permissões encontradas: {len(permissoes)}")
        if permissoes:
            for perm in sorted(permissoes)[:10]:  # Mostrar apenas 10 primeiras
                print(f"   - {perm}")
            if len(permissoes) > 10:
                print(f"   ... e mais {len(permissoes) - 10} permissões")
        
        return True
        
    except Exception as e:
        print(f"❌ Erro na simulação: {e}")
        import traceback
        traceback.print_exc()
        return False
    finally:
        db.close()

def main():
    """Executa todos os testes"""
    print("\n" + "🔍" * 30)
    print("DIAGNÓSTICO DE AUTENTICAÇÃO - TI VISTA ÁGIL")
    print("🔍" * 30 + "\n")
    
    # Teste 1: Conexão
    if not test_database_connection():
        print("\n❌ Falha crítica: não foi possível conectar ao banco de dados")
        return
    
    # Teste 2: Listar usuários
    has_users = list_users()
    
    # Teste 3: Autenticação
    if has_users:
        test_authentication()
        
        # Teste 4: Simulação do endpoint
        test_login_endpoint_simulation()
    
    print("\n" + "=" * 60)
    print("DIAGNÓSTICO CONCLUÍDO")
    print("=" * 60)
    print("\nSe houver problemas, verifique:")
    print("1. Se o banco de dados está acessível")
    print("2. Se há usuários cadastrados")
    print("3. Se as senhas estão corretas")
    print("4. Se o backend está rodando na porta 8000")
    print("5. Se não há erros de CORS")
    print("\nPara criar um usuário admin:")
    print("  python -m app.scripts.create_admin")

if __name__ == "__main__":
    main()

