#!/usr/bin/env python3
"""
Script para verificar o estado do almoxarifado
"""

import sys
sys.path.append('app')

from app.database import get_db
from app import models

def check_almoxarifado():
    """Verificar estado do almoxarifado"""
    print("=== VERIFICAÇÃO DO ALMOXARIFADO ===")
    print()
    
    db = next(get_db())
    
    # Verificar materiais
    materiais = db.query(models.MaterialAlmoxarifado).all()
    print(f"Total de materiais no almoxarifado: {len(materiais)}")
    
    if materiais:
        print("Materiais encontrados:")
        for material in materiais:
            print(f"  - ID: {material.id}, Nome: {material.nome}, Categoria: {material.categoria}, Ativo: {material.ativo}")
    else:
        print("Nenhum material encontrado no almoxarifado")
    
    print()
    
    # Verificar movimentações
    movimentacoes = db.query(models.MovimentacaoAlmoxarifado).all()
    print(f"Total de movimentações: {len(movimentacoes)}")
    
    if movimentacoes:
        print("Movimentações encontradas:")
        for mov in movimentacoes[:5]:  # Mostrar apenas as 5 primeiras
            print(f"  - ID: {mov.id}, Material ID: {mov.material_id}, Tipo: {mov.tipo}, Quantidade: {mov.quantidade}")
    else:
        print("Nenhuma movimentação encontrada")
    
    print()
    
    # Verificar usuários com acesso ao almoxarifado
    usuarios = db.query(models.Usuario).all()
    print("Usuários e seus departamentos:")
    for user in usuarios:
        dept = db.query(models.Departamento).filter(models.Departamento.id == user.departamento_id).first()
        dept_nome = dept.nome if dept else "N/A"
        print(f"  - {user.nome} ({user.email}) - Dept: {dept_nome} - Tipo: {user.tipo_usuario}")
    
    print()
    
    # Verificar departamentos com acesso ao almoxarifado
    print("Verificando acesso ao almoxarifado por departamento:")
    departamentos = db.query(models.Departamento).all()
    for dept in departamentos:
        print(f"  - {dept.nome}: {dept.descricao}")
    
    print()
    
    # Verificar materiais de limpeza especificamente
    materiais_limpeza = db.query(models.MaterialAlmoxarifado).filter(
        models.MaterialAlmoxarifado.categoria == "MATERIAL_LIMPEZA"
    ).all()
    print(f"Materiais de limpeza: {len(materiais_limpeza)}")
    for material in materiais_limpeza:
        print(f"  - {material.nome} (Qtd: {material.quantidade_atual})")

if __name__ == "__main__":
    check_almoxarifado()