from fastapi import HTTPException, Depends, status, Request
from sqlalchemy.orm import Session
from .database import get_db
from .models import Usuario, Funcao, Permissao, UsuarioFuncao, FuncaoPermissao
from . import schemas
import jwt
import os
# from dotenv import load_dotenv
from passlib.context import CryptContext

# Carregar variáveis de ambiente do arquivo .env
# load_dotenv()  # Temporariamente desabilitado devido a problemas de codificação
from datetime import datetime, timedelta
from typing import Optional
import logging

# Configuração de logs de segurança
security_logger = logging.getLogger("security")
security_logger.setLevel(logging.INFO)

# Handler para arquivo de log
if not security_logger.handlers:
    file_handler = logging.FileHandler("security.log")
    file_handler.setLevel(logging.INFO)
    formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
    file_handler.setFormatter(formatter)
    security_logger.addHandler(file_handler)
    
    # Handler para console
    console_handler = logging.StreamHandler()
    console_handler.setLevel(logging.WARNING)
    console_handler.setFormatter(formatter)
    security_logger.addHandler(console_handler)

# Configuração para hash de senhas
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Configuração JWT
SECRET_KEY = os.getenv("SECRET_KEY", "0Ep6U9uBHULMf3JmH52wstOecUWD7lWNy1IhH7cBl2I")
if not SECRET_KEY:
    raise ValueError("❌ SECRET_KEY não encontrada nas variáveis de ambiente! Configure no arquivo .env")

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
REMEMBER_ME_EXPIRE_MINUTES = int(os.getenv("REMEMBER_ME_EXPIRE_MINUTES", f"{30 * 24 * 60}")) # 30 dias por padrão

def verify_password(plain_password, hashed_password):
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        # Em caso de hash inválido/antigo/plaintext, evitar 500 e apenas falhar a autenticação
        return False

def authenticate_user(db: Session, email: str, password: str):
    user = db.query(Usuario).filter(Usuario.email == email).first()
    if not user:
        security_logger.warning(f"❌ Tentativa de login falhou: usuário não encontrado - {email}")
        return False
    if not user.ativo:  # Verificar se o usuário está ativo
        security_logger.warning(f"❌ Tentativa de login falhou: usuário inativo - {email}")
        return False
    if not verify_password(password, user.senha):
        security_logger.warning(f"❌ Tentativa de login falhou: senha incorreta - {email}")
        return False
    
    security_logger.info(f"✅ Login bem-sucedido - {email} (ID: {user.id})")
    return user

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(
    request: Request,
    db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciais não validadas, refaça o login.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # 🔒 SEGURANÇA: Tentar obter token do cookie primeiro (httpOnly)
    token = None
    
    # 1. Tentar cookie httpOnly (prioridade)
    token = request.cookies.get("auth_token")
    
    # 2. Fallback para Authorization header (compatibilidade)
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.replace("Bearer ", "")
    
    if not token:
        raise credentials_exception
    
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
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
            security_logger.warning(f"🚫 Acesso negado: usuário {current_user.email} (ID: {current_user.id}) tentou acessar recurso que requer permissão '{required_permission}'")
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
            security_logger.warning(f"🚫 Acesso negado: usuário {current_user.email} (ID: {current_user.id}) sem permissões definidas")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Usuário sem permissões definidas"
            )
        
        user_permissions = set(current_user.permissoes)
        required_permissions_set = set(required_permissions)
        
        if not user_permissions.intersection(required_permissions_set):
            security_logger.warning(f"🚫 Acesso negado: usuário {current_user.email} (ID: {current_user.id}) tentou acessar recurso que requer uma das permissões: {', '.join(required_permissions)}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Uma das seguintes permissões é necessária: {', '.join(required_permissions)}"
            )
        return current_user
    return permission_checker