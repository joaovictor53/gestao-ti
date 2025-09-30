#!/usr/bin/env python3
"""
Script para debugar o problema de login da Maria Santos
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import get_db
from app import models
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def debug_maria_login():
    print("=== DEBUG DO LOGIN DA MARIA SANTOS ===\n")
    
    db = next(get_db())
    
    try:
        # Buscar usuário Maria Santos
        maria = db.query(models.Usuario).filter(
            models.Usuario.email == "maria.santos@empresa.com"
        ).first()
        
        if not maria:
            print("❌ Usuário Maria Santos não encontrado!")
            return
            
        print(f"✅ Usuário encontrado: {maria.email}")
        print(f"   ID: {maria.id}")
        print(f"   Ativo: {maria.ativo}")
        print(f"   Hash da senha atual: {maria.senha[:50]}...")
        
        # Testar verificação de senha
        senha_teste = "123456"
        print(f"\n🔍 Testando senha: {senha_teste}")
        
        # Verificar se a senha está correta
        senha_valida = pwd_context.verify(senha_teste, maria.senha)
        print(f"   Senha válida: {senha_valida}")
        
        if not senha_valida:
            print("\n🔧 Gerando novo hash para a senha...")
            novo_hash = pwd_context.hash(senha_teste)
            print(f"   Novo hash: {novo_hash[:50]}...")
            
            # Atualizar no banco
            maria.senha = novo_hash
            db.commit()
            
            # Verificar novamente
            senha_valida_nova = pwd_context.verify(senha_teste, maria.senha)
            print(f"   Verificação após update: {senha_valida_nova}")
            
        # Verificar se o usuário está ativo
        if not maria.ativo:
            print("\n⚠️ Usuário está inativo! Ativando...")
            maria.ativo = True
            db.commit()
            
        # Verificar permissões
        print(f"\n📋 Verificando permissões...")
        if maria.funcoes:
            print(f"   Funções: {len(maria.funcoes)}")
            for funcao in maria.funcoes:
                print(f"   - {funcao.nome} (ativo: {funcao.ativo})")
                if funcao.permissoes:
                    pessoas_perms = [p for p in funcao.permissoes if 'pessoas' in p.nome]
                    if pessoas_perms:
                        print(f"     Permissões de pessoas: {[p.nome for p in pessoas_perms]}")
        else:
            print("   ❌ Usuário não possui funções!")
            
    except Exception as e:
        print(f"❌ Erro: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    debug_maria_login()