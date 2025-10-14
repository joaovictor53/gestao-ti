"""
Script para configurar o módulo de Portaria:
- Criar tabela de visitas
- Criar permissão portaria.visualizar
- Criar função Porteiro
- Associar permissão à função
"""
import sys
import os
from pathlib import Path

# Adicionar o diretório raiz ao path
root_dir = Path(__file__).parent
sys.path.insert(0, str(root_dir))

from app.database import engine, SessionLocal
from app.models import Base, Visita
from sqlalchemy import text

def create_visitas_table():
    """Criar a tabela de visitas"""
    print("\n[*] Criando tabela de visitas...")
    
    try:
        # Criar apenas a tabela Visita
        Visita.__table__.create(engine, checkfirst=True)
        print("[OK] Tabela 'visitas' criada com sucesso!")
        return True
    except Exception as e:
        print(f"[ERRO] Erro ao criar tabela: {e}")
        return False

def create_permission():
    """Criar permissão portaria.visualizar"""
    print("\n[*] Criando permissao portaria.visualizar...")
    
    db = SessionLocal()
    try:
        # Verificar se a permissão já existe
        result = db.execute(text("SELECT id FROM permissoes WHERE nome = 'portaria.visualizar'"))
        existing = result.fetchone()
        
        if existing:
            print("[INFO] Permissao 'portaria.visualizar' ja existe!")
            return existing[0]
        
        # Criar a permissão
        result = db.execute(text("""
            INSERT INTO permissoes (nome, descricao, categoria, "criadoEm")
            VALUES ('portaria.visualizar', 'Visualizar e gerenciar portaria', 'portaria', CURRENT_TIMESTAMP)
        """))
        db.commit()
        
        # Obter o ID da permissão criada
        result = db.execute(text("SELECT id FROM permissoes WHERE nome = 'portaria.visualizar'"))
        permission_id = result.fetchone()[0]
        
        print(f"[OK] Permissao 'portaria.visualizar' criada com sucesso! (ID: {permission_id})")
        return permission_id
    except Exception as e:
        db.rollback()
        print(f"[ERRO] Erro ao criar permissao: {e}")
        return None
    finally:
        db.close()

def create_role(permission_id):
    """Criar função Porteiro e associar permissão"""
    print("\n[*] Criando funcao Porteiro...")
    
    db = SessionLocal()
    try:
        # Verificar se a função já existe
        result = db.execute(text("SELECT id FROM funcoes WHERE nome = 'Porteiro'"))
        existing = result.fetchone()
        
        if existing:
            print("[INFO] Funcao 'Porteiro' ja existe!")
            role_id = existing[0]
        else:
            # Criar a função
            result = db.execute(text("""
                INSERT INTO funcoes (nome, descricao, ativo, "criadoEm", "atualizadoEm")
                VALUES ('Porteiro', 'Responsavel pelo controle de acesso fisico', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
            """))
            db.commit()
            
            # Obter o ID da função criada
            result = db.execute(text("SELECT id FROM funcoes WHERE nome = 'Porteiro'"))
            role_id = result.fetchone()[0]
            
            print(f"[OK] Funcao 'Porteiro' criada com sucesso! (ID: {role_id})")
        
        # Verificar se a associação já existe
        result = db.execute(text("""
            SELECT * FROM funcao_permissoes 
            WHERE funcao_id = :role_id AND permissao_id = :permission_id
        """), {"role_id": role_id, "permission_id": permission_id})
        
        if result.fetchone():
            print("[INFO] Permissao ja esta associada a funcao!")
        else:
            # Associar permissão à função
            db.execute(text("""
                INSERT INTO funcao_permissoes (funcao_id, permissao_id)
                VALUES (:role_id, :permission_id)
            """), {"role_id": role_id, "permission_id": permission_id})
            db.commit()
            
            print("[OK] Permissao associada a funcao com sucesso!")
        
        return True
    except Exception as e:
        db.rollback()
        print(f"[ERRO] Erro ao criar funcao: {e}")
        return False
    finally:
        db.close()

def main():
    print("=" * 60)
    print("CONFIGURACAO DO MODULO DE PORTARIA")
    print("=" * 60)
    
    # 1. Criar tabela de visitas
    if not create_visitas_table():
        print("\n[ERRO] Falha ao criar tabela. Abortando...")
        return False
    
    # 2. Criar permissão
    permission_id = create_permission()
    if not permission_id:
        print("\n[ERRO] Falha ao criar permissao. Abortando...")
        return False
    
    # 3. Criar função e associar permissão
    if not create_role(permission_id):
        print("\n[ERRO] Falha ao criar funcao. Abortando...")
        return False
    
    print("\n" + "=" * 60)
    print("CONFIGURACAO CONCLUIDA COM SUCESSO!")
    print("=" * 60)
    print("\nProximos passos:")
    print("1. Reinicie o backend")
    print("2. Acesse Configuracoes -> Gerenciar Funcoes")
    print("3. Atribua a funcao 'Porteiro' a um usuario")
    print("4. O usuario podera acessar o modulo de Portaria")
    print("\n")
    
    return True

if __name__ == "__main__":
    try:
        success = main()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"\n[ERRO] Erro fatal: {e}")
        sys.exit(1)
