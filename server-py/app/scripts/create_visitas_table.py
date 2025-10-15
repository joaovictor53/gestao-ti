"""
Script para criar a tabela de visitas no banco de dados
"""
import sys
import os

# Adicionar o diretório pai ao path para importar os módulos
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import engine, Base
from models import Visita

def create_visitas_table():
    """Criar a tabela de visitas"""
    print("Criando tabela de visitas...")
    
    try:
        # Criar apenas a tabela Visita
        Visita.__table__.create(engine, checkfirst=True)
        print("✓ Tabela 'visitas' criada com sucesso!")
    except Exception as e:
        print(f"✗ Erro ao criar tabela: {e}")
        return False
    
    return True

if __name__ == "__main__":
    success = create_visitas_table()
    if success:
        print("\n✓ Migração concluída com sucesso!")
    else:
        print("\n✗ Migração falhou!")
        sys.exit(1)

