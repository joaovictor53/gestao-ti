#!/usr/bin/env python3
"""
Atribui a função 'Administrador' ao usuário admin@teste.com e verifica permissões via API.
"""

import sys
import os
import json

# Ajustar path para importar módulos da aplicação
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.database import get_db
from app.models import Usuario, Funcao, UsuarioFuncao

BACKEND_URL = "http://localhost:8000"


def assign_admin_role(email: str = "admin@teste.com") -> dict:
    """Atribui a função Administrador ao usuário informado."""
    db = next(get_db())
    result = {"assigned": False, "details": {}}

    try:
        user = db.query(Usuario).filter(Usuario.email == email).first()
        if not user:
            result["details"]["error"] = f"Usuário com email {email} não encontrado"
            return result

        admin_role = db.query(Funcao).filter(Funcao.nome == "Administrador", Funcao.ativo == True).first()
        if not admin_role:
            result["details"]["error"] = "Função 'Administrador' não encontrada ou inativa"
            return result

        # Remover funções antigas do usuário
        db.query(UsuarioFuncao).filter(UsuarioFuncao.usuario_id == user.id).delete()
        # Adicionar função Administrador
        db.add(UsuarioFuncao(usuario_id=user.id, funcao_id=admin_role.id))
        db.commit()

        result["assigned"] = True
        result["details"]["usuario_id"] = user.id
        result["details"]["funcao_id"] = admin_role.id
        result["details"]["funcao_nome"] = admin_role.nome
        return result
    except Exception as e:
        result["details"]["error"] = str(e)
        return result


def verify_permissions(email: str = "admin@teste.com", senha: str = "123456") -> dict:
    """Faz login e consulta /api/auth/me para verificar funções e permissões agregadas."""
    import requests

    verification = {"login_ok": False, "me_ok": False, "user": None, "funcoes": [], "permissoes": []}

    try:
        # Login
        login_resp = requests.post(f"{BACKEND_URL}/api/auth/login", json={"email": email, "senha": senha})
        if login_resp.status_code != 200:
            verification["error"] = f"Login falhou: {login_resp.status_code} - {login_resp.text}"
            return verification
        token_data = login_resp.json()
        token = token_data.get("access_token")
        user_info = token_data.get("user")
        verification["login_ok"] = True
        verification["user"] = user_info

        # /api/auth/me
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        me_resp = requests.get(f"{BACKEND_URL}/api/auth/me", headers=headers)
        if me_resp.status_code != 200:
            verification["error"] = f"/api/auth/me falhou: {me_resp.status_code} - {me_resp.text}"
            return verification
        me_data = me_resp.json()
        verification["me_ok"] = True
        # Extrair nomes das funções e permissões
        funcoes = [f.get("nome") for f in me_data.get("funcoes", [])]
        permissoes = me_data.get("permissoes", [])
        verification["funcoes"] = funcoes
        verification["permissoes"] = permissoes
        return verification
    except Exception as e:
        verification["error"] = f"Erro de verificação: {e}"
        return verification


def main():
    print("🚀 Atribuindo função 'Administrador' ao usuário admin@teste.com...")
    assign_result = assign_admin_role("admin@teste.com")
    print("Resultado da atribuição:")
    print(json.dumps(assign_result, ensure_ascii=False, indent=2))

    print("\n🔍 Verificando permissões via API...")
    verify_result = verify_permissions("admin@teste.com", "123456")
    print("Resultado da verificação:")
    print(json.dumps(verify_result, ensure_ascii=False, indent=2))

    # Feedback amigável
    if assign_result.get("assigned") and verify_result.get("me_ok"):
        funcoes = verify_result.get("funcoes", [])
        permissoes = verify_result.get("permissoes", [])
        print("\n✅ Sucesso: Função atribuída e permissões carregadas!")
        print(f"Funções: {funcoes}")
        print(f"Permissões (total {len(permissoes)}): exemplos -> {permissoes[:10]}")
    else:
        print("\n⚠ Algo não deu certo. Veja os detalhes acima. Se o backend não estiver rodando, inicie-o e execute novamente este script.")


if __name__ == "__main__":
    main()