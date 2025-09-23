#!/usr/bin/env python3
"""
Script para criar dados de teste para o inventário (equipamentos e suprimentos)
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.database import engine, get_db
from app.models import Equipamento, Suprimento, TipoEquipamentoEnum, StatusEquipamentoEnum, TipoSuprimentoEnum, StatusSuprimentoEnum
from datetime import datetime

def create_test_equipments():
    """Criar equipamentos de teste"""
    db = next(get_db())
    
    # Verificar se já existem equipamentos
    existing_count = db.query(Equipamento).count()
    if existing_count > 0:
        print(f"Já existem {existing_count} equipamentos no banco. Pulando criação.")
        return
    
    # Equipamentos de teste
    test_equipments = [
        {
            "nome": "Notebook Dell Inspiron 15",
            "patrimonio": "EQ001",
            "tipo": TipoEquipamentoEnum.NOTEBOOK,
            "marca": "Dell",
            "modelo": "Inspiron 15 3000",
            "numero_serie": "DL123456789",
            "status": StatusEquipamentoEnum.ATIVO,
            "departamento_id": 1,
            "usuario_responsavel_id": 1,
            "localizacao": "Sala 101 - TI",
            "valor_aquisicao": "2500.00",
            "observacoes": "Notebook para desenvolvimento"
        },
        {
            "nome": "Impressora HP LaserJet Pro",
            "patrimonio": "EQ002",
            "tipo": TipoEquipamentoEnum.IMPRESSORA,
            "marca": "HP",
            "modelo": "LaserJet Pro M404dn",
            "numero_serie": "HP987654321",
            "status": StatusEquipamentoEnum.ATIVO,
            "departamento_id": 1,
            "usuario_responsavel_id": 1,
            "localizacao": "Sala 102 - Administração",
            "valor_aquisicao": "800.00",
            "observacoes": "Impressora para documentos administrativos"
        },
        {
            "nome": "Monitor Samsung 24\"",
            "patrimonio": "EQ003",
            "tipo": TipoEquipamentoEnum.MONITOR,
            "marca": "Samsung",
            "modelo": "F24T450FQL",
            "numero_serie": "SM456789123",
            "status": StatusEquipamentoEnum.ATIVO,
            "departamento_id": 1,
            "usuario_responsavel_id": 1,
            "localizacao": "Sala 101 - TI",
            "valor_aquisicao": "600.00",
            "observacoes": "Monitor adicional para workstation"
        },
        {
            "nome": "Roteador TP-Link Archer",
            "patrimonio": "EQ004",
            "tipo": TipoEquipamentoEnum.ROTEADOR,
            "marca": "TP-Link",
            "modelo": "Archer C6",
            "numero_serie": "TP789123456",
            "status": StatusEquipamentoEnum.MANUTENCAO,
            "departamento_id": 1,
            "usuario_responsavel_id": 1,
            "localizacao": "Rack de Rede - Sala 103",
            "valor_aquisicao": "300.00",
            "observacoes": "Roteador principal - em manutenção"
        }
    ]
    
    for equipment_data in test_equipments:
        equipment = Equipamento(**equipment_data)
        db.add(equipment)
    
    db.commit()
    print(f"Criados {len(test_equipments)} equipamentos de teste.")

def create_test_supplies():
    """Criar suprimentos de teste"""
    db = next(get_db())
    
    # Verificar se já existem suprimentos
    existing_count = db.query(Suprimento).count()
    if existing_count > 0:
        print(f"Já existem {existing_count} suprimentos no banco. Pulando criação.")
        return
    
    # Suprimentos de teste
    test_supplies = [
        {
            "nome": "SSD Samsung 500GB",
            "codigo_interno": "SUP001",
            "tipo": TipoSuprimentoEnum.SSD,
            "marca": "Samsung",
            "modelo": "980 EVO",
            "quantidade_atual": 10,
            "quantidade_minima": 3,
            "unidade_medida": "Unidade",
            "valor_unitario": "250.00",
            "fornecedor": "Tech Store",
            "compatibilidade": ["Notebooks", "Desktops"],
            "localizacao": "Almoxarifado - Prateleira A1",
            "observacoes": "SSD para upgrade de notebooks"
        },
        {
            "nome": "Memória RAM DDR4 8GB",
            "codigo_interno": "SUP002",
            "tipo": TipoSuprimentoEnum.MEMORIA,
            "marca": "Kingston",
            "modelo": "ValueRAM 8GB DDR4-2666",
            "quantidade_atual": 15,
            "quantidade_minima": 5,
            "unidade_medida": "Unidade",
            "valor_unitario": "180.00",
            "fornecedor": "Memory Plus",
            "compatibilidade": ["Dell Inspiron", "HP ProDesk", "Lenovo ThinkCentre"],
            "localizacao": "Almoxarifado - Prateleira A2",
            "observacoes": "Memória para expansão de equipamentos"
        },
        {
            "nome": "Cabo HDMI 2m",
            "codigo_interno": "SUP003",
            "tipo": TipoSuprimentoEnum.CABO,
            "marca": "Genérico",
            "modelo": "HDMI 2.0",
            "quantidade_atual": 20,
            "quantidade_minima": 8,
            "unidade_medida": "Unidade",
            "valor_unitario": "25.00",
            "fornecedor": "Cabos & Conectores",
            "compatibilidade": ["Monitores", "Projetores", "TVs"],
            "localizacao": "Almoxarifado - Gaveta B1",
            "observacoes": "Cabos para conexão de monitores"
        },
        {
            "nome": "Toner HP LaserJet",
            "codigo_interno": "SUP004",
            "tipo": TipoSuprimentoEnum.OUTRO,
            "marca": "HP",
            "modelo": "CF410A",
            "quantidade_atual": 5,
            "quantidade_minima": 2,
            "unidade_medida": "Unidade",
            "valor_unitario": "120.00",
            "fornecedor": "Suprimentos Office",
            "compatibilidade": ["HP LaserJet Pro M404dn", "HP LaserJet Pro M428"],
            "localizacao": "Almoxarifado - Prateleira C1",
            "observacoes": "Toner para impressoras HP LaserJet"
        }
    ]
    
    for supply_data in test_supplies:
        supply = Suprimento(**supply_data)
        db.add(supply)
    
    db.commit()
    print(f"Criados {len(test_supplies)} suprimentos de teste.")

def main():
    """Função principal"""
    print("Criando dados de teste para inventário...")
    
    try:
        create_test_equipments()
        create_test_supplies()
        print("Dados de teste criados com sucesso!")
    except Exception as e:
        print(f"Erro ao criar dados de teste: {e}")

if __name__ == "__main__":
    main()