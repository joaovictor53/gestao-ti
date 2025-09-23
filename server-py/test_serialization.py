#!/usr/bin/env python3
"""
Script para testar a serialização do EquipamentoOut
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import get_db
from app.models import Equipamento
from app import schemas
from sqlalchemy.orm import Session
import traceback

def test_equipamento_serialization():
    """Testa a serialização do EquipamentoOut"""
    try:
        # Obter sessão do banco
        db_gen = get_db()
        db: Session = next(db_gen)
        
        print("=== TESTE DE SERIALIZAÇÃO EQUIPAMENTO ===")
        
        # Buscar equipamento ID 3
        equipamento = db.query(Equipamento).filter(Equipamento.id == 3).first()
        
        if not equipamento:
            print("Equipamento ID 3 não encontrado")
            return
        
        print(f"Equipamento encontrado: {equipamento.nome}")
        print(f"Campos do equipamento:")
        for attr in dir(equipamento):
            if not attr.startswith('_') and not callable(getattr(equipamento, attr)):
                value = getattr(equipamento, attr)
                print(f"  {attr}: {value} ({type(value).__name__})")
        
        print("\n=== TESTANDO SERIALIZAÇÃO ===")
        
        # Tentar serializar com EquipamentoOut
        try:
            equipamento_out = schemas.EquipamentoOut.model_validate(equipamento)
            print("Serialização EquipamentoOut: SUCESSO")
            
            # Converter para dict
            equipamento_dict = equipamento_out.model_dump()
            print(f"Conversão para dict: SUCESSO")
            print(f"Campos serializados: {list(equipamento_dict.keys())}")
            
        except Exception as e:
            print(f"ERRO na serialização EquipamentoOut:")
            print(f"  Tipo: {type(e).__name__}")
            print(f"  Mensagem: {str(e)}")
            print(f"  Traceback:")
            traceback.print_exc()
        
        print("\n=== TESTE CONCLUÍDO ===")
        
    except Exception as e:
        print(f"\n=== ERRO GERAL ===")
        print(f"Tipo do erro: {type(e).__name__}")
        print(f"Mensagem: {str(e)}")
        print(f"\nTraceback completo:")
        traceback.print_exc()
    
    finally:
        try:
            db.close()
        except:
            pass

if __name__ == "__main__":
    test_equipamento_serialization()