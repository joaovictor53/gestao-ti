#!/usr/bin/env python3
"""
Script para criar dados de teste para o almoxarifado
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.database import engine, get_db
from app.models import MaterialAlmoxarifado
from datetime import datetime

def create_test_materials():
    """Criar materiais de teste para o almoxarifado"""
    db = next(get_db())
    
    # Verificar se já existem materiais
    existing_count = db.query(MaterialAlmoxarifado).count()
    if existing_count > 0:
        print(f"Já existem {existing_count} materiais no banco. Pulando criação.")
        return
    
    # Materiais de teste
    test_materials = [
        {
            "nome": "Papel A4 75g",
            "codigo_interno": "PAP001",
            "categoria": "MATERIAL_EXPEDIENTE",
            "unidade_medida": "Resma",
            "quantidade_atual": 50,
            "quantidade_minima": 10,
            "valor_unitario": "25.90",
            "descricao": "Papel sulfite A4 75g/m² - Papelaria Central - Estante A1"
        },
        {
            "nome": "Caneta Esferográfica Azul",
            "codigo_interno": "CAN001",
            "categoria": "MATERIAL_EXPEDIENTE",
            "unidade_medida": "Unidade",
            "quantidade_atual": 200,
            "quantidade_minima": 50,
            "valor_unitario": "1.50",
            "descricao": "Caneta esferográfica azul - Papelaria Central - Gaveta B2"
        },
        {
            "nome": "Detergente Neutro 500ml",
            "codigo_interno": "DET001",
            "categoria": "MATERIAL_LIMPEZA",
            "unidade_medida": "Frasco",
            "quantidade_atual": 15,
            "quantidade_minima": 5,
            "valor_unitario": "8.90",
            "descricao": "Detergente neutro 500ml - Distribuidora Limpeza Total - Armário C1"
        },
        {
            "nome": "Papel Higiênico Dupla Folha",
            "codigo_interno": "PAP002",
            "categoria": "MATERIAL_LIMPEZA",
            "unidade_medida": "Pacote",
            "quantidade_atual": 30,
            "quantidade_minima": 10,
            "valor_unitario": "12.50",
            "descricao": "Papel higiênico dupla folha - Distribuidora Limpeza Total - Estante D1"
        },
        {
            "nome": "Grampeador Médio",
            "codigo_interno": "GRA001",
            "categoria": "MATERIAL_EXPEDIENTE",
            "unidade_medida": "Unidade",
            "quantidade_atual": 8,
            "quantidade_minima": 3,
            "valor_unitario": "35.00",
            "descricao": "Grampeador médio - Papelaria Central - Prateleira E1"
        },
        {
            "nome": "Álcool em Gel 70%",
            "codigo_interno": "ALC001",
            "categoria": "MATERIAL_LIMPEZA",
            "unidade_medida": "Frasco",
            "quantidade_atual": 25,
            "quantidade_minima": 8,
            "valor_unitario": "15.90",
            "descricao": "Álcool em gel 70% - Farmácia Hospitalar - Armário C2"
        },
        {
            "nome": "Toner HP LaserJet P1102",
            "codigo_interno": "TON001",
            "categoria": "MATERIAL_EXPEDIENTE",
            "unidade_medida": "Unidade",
            "quantidade_atual": 3,
            "quantidade_minima": 2,
            "valor_unitario": "180.00",
            "descricao": "Toner HP LaserJet P1102 - TechSupply - Armário F1"
        },
        {
            "nome": "Vassoura de Piaçava",
            "codigo_interno": "VAS001",
            "categoria": "MATERIAL_LIMPEZA",
            "unidade_medida": "Unidade",
            "quantidade_atual": 6,
            "quantidade_minima": 2,
            "valor_unitario": "22.50",
            "descricao": "Vassoura de piaçava - Distribuidora Limpeza Total - Depósito G1"
        }
    ]
    
    try:
        for material_data in test_materials:
            material = MaterialAlmoxarifado(**material_data)
            db.add(material)
        
        db.commit()
        print(f"✅ Criados {len(test_materials)} materiais de teste com sucesso!")
        
        # Listar os materiais criados
        print("\n📦 Materiais criados:")
        for material in db.query(MaterialAlmoxarifado).all():
            print(f"  - {material.codigo_interno}: {material.nome} (Estoque: {material.quantidade_atual})")
            
    except Exception as e:
        db.rollback()
        print(f"❌ Erro ao criar materiais: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    print("🚀 Criando dados de teste para o almoxarifado...")
    create_test_materials()
    print("✨ Processo concluído!")