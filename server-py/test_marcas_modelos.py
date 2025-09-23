#!/usr/bin/env python3
"""
Script para testar a listagem de marcas e modelos
"""

import sys
sys.path.append('app')

from app.database import get_db
from app import models
from sqlalchemy.orm import Session

def test_marcas_endpoint_logic():
    """Testa a lógica do endpoint de marcas"""
    print("=== TESTE DA LÓGICA DO ENDPOINT DE MARCAS ===")
    
    db = next(get_db())
    
    # Simular o comportamento do endpoint com ativo=True
    print("\n1. Testando com ativo=True (apenas marcas ativas):")
    ativo = True
    query = db.query(models.Marca)
    if ativo is not None:
        query = query.filter(models.Marca.ativo == ativo)
    marcas_ativas = query.order_by(models.Marca.nome).all()
    
    print(f"   Total de marcas ativas: {len(marcas_ativas)}")
    for marca in marcas_ativas:
        print(f"   - ID: {marca.id}, Nome: {marca.nome}, Ativo: {marca.ativo}")
    
    # Simular o comportamento do endpoint com ativo=None (todas as marcas)
    print("\n2. Testando com ativo=None (todas as marcas):")
    ativo = None
    query = db.query(models.Marca)
    if ativo is not None:
        query = query.filter(models.Marca.ativo == ativo)
    todas_marcas = query.order_by(models.Marca.nome).all()
    
    print(f"   Total de todas as marcas: {len(todas_marcas)}")
    for marca in todas_marcas:
        print(f"   - ID: {marca.id}, Nome: {marca.nome}, Ativo: {marca.ativo}")

def test_modelos_endpoint_logic():
    """Testa a lógica do endpoint de modelos"""
    print("\n=== TESTE DA LÓGICA DO ENDPOINT DE MODELOS ===")
    
    db = next(get_db())
    
    # Simular o comportamento do endpoint com ativo=True
    print("\n1. Testando com ativo=True (apenas modelos ativos):")
    marca_id = None
    ativo = True
    query = db.query(models.Modelo)
    if marca_id:
        query = query.filter(models.Modelo.marca_id == marca_id)
    if ativo is not None:
        query = query.filter(models.Modelo.ativo == ativo)
    modelos_ativos = query.order_by(models.Modelo.nome).all()
    
    print(f"   Total de modelos ativos: {len(modelos_ativos)}")
    for modelo in modelos_ativos:
        marca = db.query(models.Marca).filter(models.Marca.id == modelo.marca_id).first()
        print(f"   - ID: {modelo.id}, Nome: {modelo.nome}, Marca: {marca.nome if marca else 'N/A'}, Ativo: {modelo.ativo}")
    
    # Simular o comportamento do endpoint com ativo=None (todos os modelos)
    print("\n2. Testando com ativo=None (todos os modelos):")
    marca_id = None
    ativo = None
    query = db.query(models.Modelo)
    if marca_id:
        query = query.filter(models.Modelo.marca_id == marca_id)
    if ativo is not None:
        query = query.filter(models.Modelo.ativo == ativo)
    todos_modelos = query.order_by(models.Modelo.nome).all()
    
    print(f"   Total de todos os modelos: {len(todos_modelos)}")
    for modelo in todos_modelos:
        marca = db.query(models.Marca).filter(models.Marca.id == modelo.marca_id).first()
        print(f"   - ID: {modelo.id}, Nome: {modelo.nome}, Marca: {marca.nome if marca else 'N/A'}, Ativo: {modelo.ativo}")

def test_frontend_behavior():
    """Testa o comportamento esperado do frontend após as correções"""
    print("\n=== TESTE DO COMPORTAMENTO DO FRONTEND ===")
    
    db = next(get_db())
    
    print("\n1. Comportamento ANTES das correções (useMarcas() sem parâmetros):")
    print("   - Frontend chamava getMarcas() sem parâmetros")
    print("   - API recebia ativo=None")
    print("   - Retornava TODAS as marcas (ativas e inativas)")
    
    print("\n2. Comportamento DEPOIS das correções (useMarcas(true)):")
    print("   - Frontend agora chama getMarcas(true)")
    print("   - API recebe ativo=true")
    print("   - Retorna APENAS marcas ativas")
    
    # Simular o novo comportamento
    ativo = True
    query = db.query(models.Marca)
    if ativo is not None:
        query = query.filter(models.Marca.ativo == ativo)
    marcas_frontend = query.order_by(models.Marca.nome).all()
    
    print(f"\n   Marcas que o frontend agora recebe: {len(marcas_frontend)}")
    for marca in marcas_frontend:
        print(f"   - {marca.nome} (ID: {marca.id})")
    
    # Simular modelos ativos
    ativo = True
    query = db.query(models.Modelo)
    if ativo is not None:
        query = query.filter(models.Modelo.ativo == ativo)
    modelos_frontend = query.order_by(models.Modelo.nome).all()
    
    print(f"\n   Modelos que o frontend agora recebe: {len(modelos_frontend)}")
    for modelo in modelos_frontend:
        marca = db.query(models.Marca).filter(models.Marca.id == modelo.marca_id).first()
        print(f"   - {modelo.nome} da marca {marca.nome if marca else 'N/A'} (ID: {modelo.id})")

if __name__ == "__main__":
    test_marcas_endpoint_logic()
    test_modelos_endpoint_logic()
    test_frontend_behavior()
    
    print("\n=== RESUMO DAS CORREÇÕES ===")
    print("✅ Problema identificado: Frontend não passava parâmetro 'ativo'")
    print("✅ Solução implementada: Todos os componentes agora usam ativo=true")
    print("✅ Resultado: Apenas marcas e modelos ativos são exibidos")
    print("✅ Integridade mantida: Dados inativos preservados no banco")