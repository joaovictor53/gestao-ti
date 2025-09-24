from fastapi import HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from .database import get_db
from .models import Usuario, Funcao, Permissao, UsuarioFuncao, FuncaoPermissao
from . import schemas
import jwt

# Configuração JWT
SECRET_KEY = "sua-chave-secreta-muito-segura-aqui"
ALGORITHM = "HS256"

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = schemas.TokenData(email=email)
    except jwt.PyJWTError:
        raise credentials_exception
    user = db.query(Usuario).filter(Usuario.email == token_data.email).first()
    if user is None:
        raise credentials_exception
    
    # Carregar funções e permissões do usuário
    user_funcoes = db.query(Funcao).join(
        UsuarioFuncao, Funcao.id == UsuarioFuncao.funcao_id
    ).filter(
        UsuarioFuncao.usuario_id == user.id,
        Funcao.ativo == True
    ).all()
    
    # Carregar todas as permissões das funções do usuário
    permissoes = set()
    for funcao in user_funcoes:
        funcao_permissoes = db.query(Permissao).join(
            FuncaoPermissao, Permissao.id == FuncaoPermissao.permissao_id
        ).filter(FuncaoPermissao.funcao_id == funcao.id).all()
        
        for permissao in funcao_permissoes:
            permissoes.add(permissao.nome)
    
    # Adicionar as listas ao objeto user para facilitar o acesso
    user.funcoes = user_funcoes
    user.permissoes = list(permissoes)
    
    return user

def has_permission(required_permission: str):
    """Dependência para verificar se o usuário tem uma permissão específica"""
    def permission_checker(current_user: Usuario = Depends(get_current_user)):
        if not hasattr(current_user, 'permissoes') or required_permission not in current_user.permissoes:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permissão necessária: {required_permission}"
            )
        return current_user
    return permission_checker

def has_any_permission(required_permissions: list):
    """Dependência para verificar se o usuário tem pelo menos uma das permissões especificadas"""
    def permission_checker(current_user: Usuario = Depends(get_current_user)):
        if not hasattr(current_user, 'permissoes'):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Usuário sem permissões definidas"
            )
        
        user_permissions = set(current_user.permissoes)
        required_permissions_set = set(required_permissions)
        
        if not user_permissions.intersection(required_permissions_set):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Uma das seguintes permissões é necessária: {', '.join(required_permissions)}"
            )
        return current_user
    return permission_checker