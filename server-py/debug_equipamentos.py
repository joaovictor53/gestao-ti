#!/usr/bin/env python3
"""
Script para debugar o problema do endpoint de equipamentos
"""

import sys
import traceback
sys.path.append('.')

from app.database import SessionLocal
from app.models import Equipamento, Departamento, Usuario
from app import schemas
from sqlalchemy.orm import joinedload

def test_basic_query():
    """Teste básico de consulta"""
    print("=== TESTE BÁSICO DE CONSULTA ===")
    db = SessionLocal()
    try:
        count = db.query(Equipamento).filter(Equipamento.ativo == True).count()
        print(f"Total de equipamentos ativos: {count}")
        return True
    except Exception as e:
        print(f"Erro na consulta básica: {e}")
        traceback.print_exc()
        return False
    finally:
        db.close()

def test_query_with_joins():
    """Teste de consulta com joins"""
    print("\n=== TESTE DE CONSULTA COM JOINS ===")
    db = SessionLocal()
    try:
        equipamentos = db.query(Equipamento).options(
            joinedload(Equipamento.departamento),
            joinedload(Equipamento.usuario_responsavel)
        ).filter(Equipamento.ativo == True).limit(3).all()
        
        print(f"Equipamentos encontrados com joins: {len(equipamentos)}")
        
        for eq in equipamentos:
            print(f"- ID: {eq.id}, Nome: {eq.nome}")
            print(f"  Departamento: {eq.departamento}")
            print(f"  Usuario responsavel: {eq.usuario_responsavel}")
            
        return True
    except Exception as e:
        print(f"Erro na consulta com joins: {e}")
        traceback.print_exc()
        return False
    finally:
        db.close()

def test_serialization():
    """Teste de serialização"""
    print("\n=== TESTE DE SERIALIZAÇÃO ===")
    db = SessionLocal()
    try:
        equipamento = db.query(Equipamento).options(
            joinedload(Equipamento.departamento),
            joinedload(Equipamento.usuario_responsavel)
        ).filter(Equipamento.ativo == True).first()
        
        if not equipamento:
            print("Nenhum equipamento encontrado")
            return False
            
        print(f"Testando serialização do equipamento: {equipamento.nome}")
        
        # Teste com schema atual
        try:
            eq_out = schemas.EquipamentoOut.model_validate(equipamento)
            eq_dict = eq_out.model_dump()
            print("Serialização com EquipamentoOut: OK")
            print(f"Campos serializados: {list(eq_dict.keys())}")
            return True
        except Exception as e:
            print(f"Erro na serialização: {e}")
            traceback.print_exc()
            return False
            
    except Exception as e:
        print(f"Erro geral na serialização: {e}")
        traceback.print_exc()
        return False
    finally:
        db.close()

def test_endpoint_logic():
    """Teste da lógica do endpoint"""
    print("\n=== TESTE DA LÓGICA DO ENDPOINT ===")
    db = SessionLocal()
    try:
        # Simular a lógica do endpoint
        query = db.query(Equipamento).filter(Equipamento.ativo == True)
        equipamentos = query.order_by(Equipamento.nome).all()
        
        print(f"Equipamentos encontrados: {len(equipamentos)}")
        
        # Simular a resposta do endpoint modificado
        result = []
        for eq in equipamentos:
            try:
                item = {
                    "id": eq.id,
                    "nome": eq.nome,
                    "patrimonio": eq.patrimonio,
                    "tipo": eq.tipo,
                    "status": eq.status,
                    "marca": eq.marca,
                    "modelo": eq.modelo
                }
                result.append(item)
            except Exception as e:
                print(f"Erro ao processar equipamento {eq.id}: {e}")
                traceback.print_exc()
        
        response = {"equipamentos": result, "total": len(result)}
        print(f"Resposta simulada: {len(response['equipamentos'])} equipamentos")
        return True
        
    except Exception as e:
        print(f"Erro na lógica do endpoint: {e}")
        traceback.print_exc()
        return False
    finally:
        db.close()

if __name__ == "__main__":
    print("Iniciando debug do endpoint de equipamentos...\n")
    
    tests = [
        test_basic_query,
        test_query_with_joins,
        test_serialization,
        test_endpoint_logic
    ]
    
    results = []
    for test in tests:
        try:
            result = test()
            results.append(result)
        except Exception as e:
            print(f"Erro no teste {test.__name__}: {e}")
            results.append(False)
    
    print(f"\n=== RESUMO DOS TESTES ===")
    print(f"Testes executados: {len(tests)}")
    print(f"Testes bem-sucedidos: {sum(results)}")
    print(f"Testes falharam: {len(tests) - sum(results)}")
    
    if all(results):
        print("✅ Todos os testes passaram!")
    else:
        print("❌ Alguns testes falharam!")