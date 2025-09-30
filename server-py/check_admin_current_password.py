#!/usr/bin/env python3
"""
Verificar a senha atual do usuário admin
"""

import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from passlib.context import CryptContext

# Carregar variáveis de ambiente
load_dotenv()

# Configurar conexão com banco
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

# Configurar hash de senha
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def check_admin_password():
    """Verificar a senha atual do admin"""
    print("🔍 Verificando estrutura da tabela usuarios...")
    
    with engine.connect() as conn:
        # Primeiro, verificar a estrutura da tabela
        result = conn.execute(text("""
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'usuarios'
            ORDER BY ordinal_position
        """))
        
        colunas = result.fetchall()
        print("📋 Colunas da tabela usuarios:")
        for coluna in colunas:
            print(f"   - {coluna.column_name} ({coluna.data_type})")
        
        # Buscar dados do admin (usando nome correto da coluna)
        print("\n🔍 Buscando dados do admin...")
        result = conn.execute(text("""
            SELECT * FROM usuarios WHERE email = 'admin@teste.com'
        """))
        
        admin = result.fetchone()
        
        if not admin:
            print("❌ Usuário admin não encontrado!")
            return
        
        print(f"✅ Admin encontrado:")
        # Mostrar todos os campos
        for i, coluna in enumerate(colunas):
            valor = admin[i] if i < len(admin) else "N/A"
            if 'senha' in coluna.column_name.lower():
                print(f"   {coluna.column_name}: {str(valor)[:50]}...")
            else:
                print(f"   {coluna.column_name}: {valor}")
        
        # Encontrar a coluna de senha
        coluna_senha = None
        for i, coluna in enumerate(colunas):
            if 'senha' in coluna.column_name.lower():
                coluna_senha = coluna.column_name
                hash_senha = admin[i]
                break
        
        if not coluna_senha:
            print("❌ Coluna de senha não encontrada!")
            return
        
        print(f"\n🔑 Coluna de senha encontrada: {coluna_senha}")
        
        # Testar senhas possíveis
        senhas_teste = ["123456", "admin123", "admin", "123"]
        
        print("\n🧪 Testando senhas possíveis:")
        for senha in senhas_teste:
            try:
                if pwd_context.verify(senha, hash_senha):
                    print(f"✅ SENHA CORRETA: '{senha}'")
                    return senha
                else:
                    print(f"❌ Senha incorreta: '{senha}'")
            except Exception as e:
                print(f"❌ Erro ao testar senha '{senha}': {e}")
        
        print("\n⚠️ Nenhuma das senhas testadas funcionou!")
        return None

if __name__ == "__main__":
    senha_atual = check_admin_password()
    if senha_atual:
        print(f"\n🎯 A senha atual do admin é: '{senha_atual}'")
    else:
        print("\n❓ Não foi possível determinar a senha atual")