#!/usr/bin/env python3
"""
Script para debugar o endpoint de equipamentos
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import get_db
from app.models import Equipamento, Usuario
from sqlalchemy.orm import Session
import traceback

def test_equipamentos_query():
    """Testa a consulta de equipamentos diretamente"""
    try:
        # Obter sessão do banco
        db_gen = get_db()
        db: Session = next(db_gen)
        
        print("=== TESTE DIRETO DA CONSULTA DE EQUIPAMENTOS ===")
        
        # Testar consulta básica
        print("\n1. Testando consulta básica...")
        equipamentos = db.query(Equipamento).all()
        print(f"Total de equipamentos: {len(equipamentos)}")
        
        # Testar consulta com filtro ativo
        print("\n2. Testando consulta com filtro ativo...")
        equipamentos_ativos = db.query(Equipamento).filter(Equipamento.ativo == True).all()
        print(f"Equipamentos ativos: {len(equipamentos_ativos)}")
        
        # Mostrar alguns equipamentos
        print("\n3. Primeiros 3 equipamentos:")
        for i, eq in enumerate(equipamentos_ativos[:3]):
            print(f"  {i+1}. ID: {eq.id}, Nome: {eq.nome}, Tipo: {eq.tipo}")
        
        # Testar formatação como no endpoint
        print("\n4. Testando formatação como no endpoint...")
        equipamentos_formatados = []
        for equipamento in equipamentos_ativos:
            eq_dict = {
                "id": equipamento.id,
                "nome": equipamento.nome,
                "tipo": equipamento.tipo,
                "marca": equipamento.marca,
                "modelo": equipamento.modelo,
                "numero_serie": equipamento.numero_serie,
                "localizacao": equipamento.localizacao,
                "status": equipamento.status,
                "data_aquisicao": equipamento.data_aquisicao.isoformat() if equipamento.data_aquisicao else None,
                "valor_aquisicao": float(equipamento.valor_aquisicao) if equipamento.valor_aquisicao else None,
                "observacoes": equipamento.observacoes,
                "ativo": equipamento.ativo,
                "created_at": equipamento.created_at.isoformat() if equipamento.created_at else None,
                "updated_at": equipamento.updated_at.isoformat() if equipamento.updated_at else None
            }
            equipamentos_formatados.append(eq_dict)
        
        print(f"Formatação concluída: {len(equipamentos_formatados)} equipamentos")
        
        # Mostrar primeiro equipamento formatado
        if equipamentos_formatados:
            print(f"\nPrimeiro equipamento formatado:")
            for key, value in equipamentos_formatados[0].items():
                print(f"  {key}: {value}")
        
        print("\n=== TESTE CONCLUÍDO COM SUCESSO ===")
        
    except Exception as e:
        print(f"\n=== ERRO ENCONTRADO ===")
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
    test_equipamentos_query()