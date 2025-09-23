from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from sqlalchemy import func, Numeric
from sqlalchemy.exc import IntegrityError
import sqlalchemy.exc
from typing import List, Optional
from passlib.context import CryptContext
import jwt
from datetime import datetime, timedelta

from .database import Base, engine, get_db
from . import models, schemas

# Configuração para hash de senhas
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Configuração JWT
SECRET_KEY = "sua-chave-secreta-muito-segura-aqui"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

security = HTTPBearer()

Base.metadata.create_all(bind=engine)

app = FastAPI(title="SGA API (Python)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8080", 
        "http://localhost:8081",
        "http://127.0.0.1:8080",
        "http://127.0.0.1:8081",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://172.16.0.63:8080",
        "http://172.16.0.63:8081"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Funções auxiliares para autenticação
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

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
    user = db.query(models.Usuario).filter(models.Usuario.email == token_data.email).first()
    if user is None:
        raise credentials_exception
    return user

def authenticate_user(db: Session, email: str, password: str):
    user = db.query(models.Usuario).filter(models.Usuario.email == email).first()
    if not user:
        return False
    if not user.ativo:  # Verificar se o usuário está ativo
        return False
    if not verify_password(password, user.senha):
        return False
    return user

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/api/auth/login", response_model=schemas.Token)
def login_for_access_token(form_data: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.email, form_data.senha)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@app.get("/api/auth/me", response_model=schemas.UsuarioOut)
def read_users_me(current_user: models.Usuario = Depends(get_current_user)):
    return current_user

@app.get("/api/chamados", response_model=List[schemas.ChamadoOut])
def list_chamados(current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Admins e técnicos podem ver todos os chamados
    if current_user.tipo in ["admin", "tecnico"]:
        return db.query(models.Chamado).order_by(models.Chamado.criadoEm.desc()).all()
    
    # Usuários normais só veem chamados do seu departamento
    if current_user.departamento_id:
        return db.query(models.Chamado).join(models.Usuario, models.Chamado.criadoPorId == models.Usuario.id).filter(
            models.Usuario.departamento_id == current_user.departamento_id
        ).order_by(models.Chamado.criadoEm.desc()).all()
    
    # Se usuário não tem departamento, retorna lista vazia
    return []

@app.get("/api/chamados/{chamado_id}", response_model=schemas.ChamadoOut)
def get_chamado(chamado_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.Chamado).filter(models.Chamado.id == chamado_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Chamado não encontrado")
    return obj

@app.post("/api/chamados", response_model=schemas.ChamadoOut, status_code=201)
def create_chamado(payload: schemas.ChamadoCreate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = models.Chamado(
        titulo=payload.titulo,
        descricao=payload.descricao,
        status=payload.status or "ABERTO",
        prioridade=payload.prioridade or "MEDIA",
        criadoPorId=current_user.id,  # Usar o usuário autenticado
        atribuidoParaId=payload.atribuidoParaId,
        departamento_id=current_user.departamento_id,  # Associar ao departamento do usuário
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    
    # Criar notificação para administradores e técnicos quando um novo chamado é aberto
    try:
        # Usar o usuário autenticado atual
        criador_nome = current_user.nome
        
        # Criar notificação
        notificacao = models.Notificacao(
            chamado_id=obj.id,
            titulo=f"Novo chamado: {obj.titulo}",
            mensagem=f"Um novo chamado foi aberto por {criador_nome}. Prioridade: {obj.prioridade}",
            tipo="novo_chamado",
            roles=["admin", "tecnico"]  # Notificar administradores e técnicos
        )
        db.add(notificacao)
        db.commit()
    except Exception as e:
        # Log do erro mas não falha a criação do chamado
        print(f"Erro ao criar notificação para chamado {obj.id}: {e}")
    
    return obj

@app.put("/api/chamados/{chamado_id}", response_model=schemas.ChamadoOut)
def update_chamado(chamado_id: int, payload: schemas.ChamadoUpdate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = db.query(models.Chamado).filter(models.Chamado.id == chamado_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Chamado não encontrado")
    
    # Verificar permissões de edição
    if current_user.tipo == "usuario":
        # Usuários normais só podem editar seus próprios chamados
        if obj.criadoPorId != current_user.id:
            raise HTTPException(status_code=403, detail="Você só pode editar chamados criados por você")
        
        # Usuários normais não podem alterar status (exceto para ABERTO)
        if payload.status and payload.status != "ABERTO":
            raise HTTPException(status_code=403, detail="Apenas técnicos e administradores podem alterar o status do chamado")
        
        # Usuários normais não podem atribuir chamados
        if payload.atribuidoParaId is not None:
            raise HTTPException(status_code=403, detail="Apenas técnicos e administradores podem atribuir chamados")
    
    # Guardar valores antigos para comparação
    old_status = obj.status
    old_atribuido_para_id = obj.atribuidoParaId
    
    # Atualizar resolvidoEm quando status muda para RESOLVIDO
    if payload.status == "RESOLVIDO" and obj.status != "RESOLVIDO":
        obj.resolvidoEm = func.now()
    
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    
    # Criar notificações baseadas nas mudanças
    try:
        # Notificação quando chamado é atribuído a um técnico
        if payload.atribuidoParaId and payload.atribuidoParaId != old_atribuido_para_id:
            tecnico = db.query(models.Usuario).filter(models.Usuario.id == payload.atribuidoParaId).first()
            if tecnico:
                notificacao = models.Notificacao(
                    chamado_id=obj.id,
                    titulo=f"Chamado atribuído: {obj.titulo}",
                    mensagem=f"O chamado #{obj.id} foi atribuído para você.",
                    tipo="chamado_atribuido",
                    roles=[tecnico.tipo]  # Notificar apenas o técnico específico
                )
                db.add(notificacao)
        
        # Notificação quando status muda para RESOLVIDO
        if payload.status == "RESOLVIDO" and old_status != "RESOLVIDO":
            # Notificar o criador do chamado
            criador = db.query(models.Usuario).filter(models.Usuario.id == obj.criadoPorId).first()
            if criador:
                notificacao = models.Notificacao(
                    chamado_id=obj.id,
                    titulo=f"Chamado resolvido: {obj.titulo}",
                    mensagem=f"Seu chamado #{obj.id} foi marcado como resolvido.",
                    tipo="chamado_resolvido",
                    roles=[criador.tipo]
                )
                db.add(notificacao)
        
        # Notificação quando status muda para EM_ANDAMENTO
        if payload.status == "EM_ANDAMENTO" and old_status != "EM_ANDAMENTO":
            criador = db.query(models.Usuario).filter(models.Usuario.id == obj.criadoPorId).first()
            if criador:
                notificacao = models.Notificacao(
                    chamado_id=obj.id,
                    titulo=f"Chamado em andamento: {obj.titulo}",
                    mensagem=f"Seu chamado #{obj.id} está sendo trabalhado.",
                    tipo="chamado_em_andamento",
                    roles=[criador.tipo]
                )
                db.add(notificacao)
        
        db.commit()
    except Exception as e:
        # Log do erro mas não falha a atualização do chamado
        print(f"Erro ao criar notificação para atualização do chamado {obj.id}: {e}")
    
    return obj

@app.delete("/api/chamados/{chamado_id}", status_code=204)
def delete_chamado(chamado_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.Chamado).filter(models.Chamado.id == chamado_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Chamado não encontrado")
    db.delete(obj)
    db.commit()
    return None

# Endpoints para Usuários
@app.get("/api/usuarios", response_model=List[schemas.UsuarioOut])
def list_usuarios(current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(models.Usuario).order_by(models.Usuario.nome).all()

@app.get("/api/usuarios/{usuario_id}", response_model=schemas.UsuarioOut)
def get_usuario(usuario_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    return obj

@app.post("/api/usuarios", response_model=schemas.UsuarioOut, status_code=201)
def create_usuario(payload: schemas.UsuarioCreate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário tem permissão para criar usuários (apenas admin)
    if current_user.tipo != "admin":
        raise HTTPException(status_code=403, detail="Acesso negado. Apenas administradores podem criar usuários.")
    
    # Verificar se email já existe
    existing = db.query(models.Usuario).filter(models.Usuario.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email já está em uso")
    
    # Hash da senha
    hashed_password = pwd_context.hash(payload.senha)
    
    obj = models.Usuario(
        nome=payload.nome,
        email=payload.email,
        senha=hashed_password,
        tipo=payload.tipo or "usuario",
        ativo=payload.ativo if payload.ativo is not None else True,
        departamento_id=payload.departamento_id,
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.put("/api/usuarios/{usuario_id}", response_model=schemas.UsuarioOut)
def update_usuario(usuario_id: int, payload: schemas.UsuarioUpdate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário tem permissão para atualizar usuários (apenas admin)
    if current_user.tipo != "admin":
        raise HTTPException(status_code=403, detail="Acesso negado. Apenas administradores podem atualizar usuários.")
    
    obj = db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    
    # Verificar se email já existe (se está sendo alterado)
    if payload.email and payload.email != obj.email:
        existing = db.query(models.Usuario).filter(models.Usuario.email == payload.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email já está em uso")
    
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/usuarios/{usuario_id}", status_code=204)
def delete_usuario(usuario_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário tem permissão para excluir usuários (apenas admin)
    if current_user.tipo != "admin":
        raise HTTPException(status_code=403, detail="Acesso negado. Apenas administradores podem excluir usuários.")
    
    obj = db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    
    # Soft delete - marcar como inativo
    obj.ativo = False
    db.add(obj)
    db.commit()
    db.commit()
    return None

@app.patch("/api/usuarios/{usuario_id}/toggle-status", response_model=schemas.UsuarioOut)
def toggle_usuario_status(usuario_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário atual é admin
    if current_user.tipo != "admin":
        raise HTTPException(status_code=403, detail="Acesso negado")
    
    obj = db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    
    # Não permitir desativar o próprio usuário
    if obj.id == current_user.id:
        raise HTTPException(status_code=400, detail="Não é possível alterar o status do próprio usuário")
    
    # Alternar status
    obj.ativo = not obj.ativo
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.patch("/api/usuarios/{usuario_id}/change-password", response_model=schemas.UsuarioOut)
def change_usuario_password(usuario_id: int, new_password: str, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário atual é admin
    if current_user.tipo != "admin":
        raise HTTPException(status_code=403, detail="Acesso negado")
    
    obj = db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    
    # Validar senha
    if len(new_password) < 6:
        raise HTTPException(status_code=400, detail="A senha deve ter pelo menos 6 caracteres")
    
    # Hash da nova senha
    hashed_password = get_password_hash(new_password)
    obj.senha = hashed_password
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

# Endpoints para Comentários
@app.get("/api/chamados/{chamado_id}/comentarios", response_model=List[schemas.ChamadoComentarioOut])
def list_comentarios(chamado_id: int, db: Session = Depends(get_db)):
    # Verificar se chamado existe
    chamado = db.query(models.Chamado).filter(models.Chamado.id == chamado_id).first()
    if not chamado:
        raise HTTPException(status_code=404, detail="Chamado não encontrado")
    
    return db.query(models.ChamadoComentario).filter(
        models.ChamadoComentario.chamado_id == chamado_id
    ).order_by(models.ChamadoComentario.criadoEm.asc()).all()

@app.post("/api/comentarios", response_model=schemas.ChamadoComentarioOut, status_code=201)
def create_comentario(payload: schemas.ChamadoComentarioCreate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se chamado existe
    chamado = db.query(models.Chamado).filter(models.Chamado.id == payload.chamado_id).first()
    if not chamado:
        raise HTTPException(status_code=404, detail="Chamado não encontrado")
    
    # Validar conteúdo do comentário
    if not payload.conteudo or len(payload.conteudo.strip()) < 3:
        raise HTTPException(status_code=400, detail="Comentário deve ter pelo menos 3 caracteres")
    
    if len(payload.conteudo) > 2000:
        raise HTTPException(status_code=400, detail="Comentário não pode exceder 2000 caracteres")
    
    # Sanitizar conteúdo (remover caracteres perigosos)
    import re
    conteudo_limpo = re.sub(r'[<>"\\]', '', payload.conteudo.strip())
    
    obj = models.ChamadoComentario(
        chamado_id=payload.chamado_id,
        usuario_id=current_user.id,
        conteudo=conteudo_limpo,
        interno=payload.interno or False,
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.put("/api/comentarios/{comentario_id}", response_model=schemas.ChamadoComentarioOut)
def update_comentario(comentario_id: int, payload: schemas.ChamadoComentarioUpdate, db: Session = Depends(get_db)):
    obj = db.query(models.ChamadoComentario).filter(models.ChamadoComentario.id == comentario_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Comentário não encontrado")
    
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/comentarios/{comentario_id}", status_code=204)
def delete_comentario(comentario_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.ChamadoComentario).filter(models.ChamadoComentario.id == comentario_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Comentário não encontrado")
    db.delete(obj)
    db.commit()
    return None

# Endpoints de Departamentos
@app.get("/api/departamentos", response_model=List[schemas.DepartamentoOut])
def list_departamentos(db: Session = Depends(get_db)):
    return db.query(models.Departamento).filter(models.Departamento.ativo == True).order_by(models.Departamento.nome).all()

@app.get("/api/departamentos/{departamento_id}", response_model=schemas.DepartamentoOut)
def get_departamento(departamento_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.Departamento).filter(models.Departamento.id == departamento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")
    return obj

@app.post("/api/departamentos", response_model=schemas.DepartamentoOut, status_code=201)
def create_departamento(payload: schemas.DepartamentoCreate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se já existe um departamento com o mesmo nome
    existing = db.query(models.Departamento).filter(
        models.Departamento.nome == payload.nome,
        models.Departamento.ativo == True
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Já existe um departamento ativo com o nome '{payload.nome}'")
    
    obj = models.Departamento(
        nome=payload.nome,
        descricao=payload.descricao,
        ativo=payload.ativo if payload.ativo is not None else True
    )
    db.add(obj)
    
    try:
        db.commit()
        db.refresh(obj)
        return obj
    except sqlalchemy.exc.IntegrityError as e:
        db.rollback()
        if "departamentos_nome_key" in str(e):
            raise HTTPException(status_code=400, detail=f"Já existe um departamento com o nome '{payload.nome}'")
        else:
            raise HTTPException(status_code=400, detail="Erro de integridade dos dados")

@app.put("/api/departamentos/{departamento_id}", response_model=schemas.DepartamentoOut)
def update_departamento(departamento_id: int, payload: schemas.DepartamentoUpdate, db: Session = Depends(get_db)):
    obj = db.query(models.Departamento).filter(models.Departamento.id == departamento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")
    
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/departamentos/{departamento_id}", status_code=204)
def delete_departamento(departamento_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.Departamento).filter(models.Departamento.id == departamento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")
    
    # Soft delete - marca como inativo
    obj.ativo = False
    db.add(obj)
    db.commit()
    return None

# Endpoints de Notificações
@app.get("/api/notificacoes", response_model=List[schemas.NotificacaoComLeitura])
def list_notificacoes(current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Buscar notificações que correspondem ao role do usuário
    from sqlalchemy import text
    notificacoes = db.query(models.Notificacao).filter(
        text(f"roles @> '\"{current_user.tipo}\"'")
    ).order_by(models.Notificacao.criadoEm.desc()).all()
    
    # Adicionar informação de leitura para cada notificação
    result = []
    for notificacao in notificacoes:
        leitura = db.query(models.NotificacaoLeitura).filter(
            models.NotificacaoLeitura.notificacao_id == notificacao.id,
            models.NotificacaoLeitura.usuario_id == current_user.id
        ).first()
        
        notificacao_dict = {
            "id": notificacao.id,
            "titulo": notificacao.titulo,
            "mensagem": notificacao.mensagem,
            "tipo": notificacao.tipo,
            "roles": notificacao.roles,
            "chamado_id": notificacao.chamado_id,
            "criadoEm": notificacao.criadoEm,
            "chamado": notificacao.chamado,
            "lida": leitura is not None,
            "lida_em": leitura.lida_em if leitura else None
        }
        result.append(notificacao_dict)
    
    return result

@app.get("/api/notificacoes/{notificacao_id}", response_model=schemas.NotificacaoOut)
def get_notificacao(notificacao_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = db.query(models.Notificacao).filter(models.Notificacao.id == notificacao_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Notificação não encontrada")
    
    # Verificar se o usuário tem permissão para ver esta notificação
    if current_user.tipo not in obj.roles:
        raise HTTPException(status_code=403, detail="Sem permissão para acessar esta notificação")
    
    return obj

@app.post("/api/notificacoes", response_model=schemas.NotificacaoOut, status_code=201)
def create_notificacao(payload: schemas.NotificacaoCreate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = models.Notificacao(
        chamado_id=payload.chamado_id,
        titulo=payload.titulo,
        mensagem=payload.mensagem,
        tipo=payload.tipo,
        roles=payload.roles
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.put("/api/notificacoes/{notificacao_id}", response_model=schemas.NotificacaoOut)
def update_notificacao(notificacao_id: int, payload: schemas.NotificacaoUpdate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = db.query(models.Notificacao).filter(models.Notificacao.id == notificacao_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Notificação não encontrada")
    
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/notificacoes/{notificacao_id}", status_code=204)
def delete_notificacao(notificacao_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = db.query(models.Notificacao).filter(models.Notificacao.id == notificacao_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Notificação não encontrada")
    db.delete(obj)
    db.commit()
    return None

# Endpoint para marcar uma notificação como lida
@app.post("/api/notificacoes/{notificacao_id}/marcar-lida", status_code=201)
def marcar_notificacao_lida(notificacao_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se a notificação existe e se o usuário tem permissão
    notificacao = db.query(models.Notificacao).filter(models.Notificacao.id == notificacao_id).first()
    if not notificacao:
        raise HTTPException(status_code=404, detail="Notificação não encontrada")
    
    if current_user.tipo not in notificacao.roles:
        raise HTTPException(status_code=403, detail="Sem permissão para acessar esta notificação")
    
    # Verificar se já foi lida
    leitura_existente = db.query(models.NotificacaoLeitura).filter(
        models.NotificacaoLeitura.notificacao_id == notificacao_id,
        models.NotificacaoLeitura.usuario_id == current_user.id
    ).first()
    
    if leitura_existente:
        return {"message": "Notificação já foi marcada como lida"}
    
    # Criar registro de leitura
    leitura = models.NotificacaoLeitura(
        notificacao_id=notificacao_id,
        usuario_id=current_user.id
    )
    db.add(leitura)
    db.commit()
    
    return {"message": "Notificação marcada como lida"}

# Endpoint para marcar todas as notificações do usuário como lidas
@app.post("/api/notificacoes/marcar-todas-lidas", status_code=201)
def marcar_todas_notificacoes_lidas(current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Buscar todas as notificações não lidas do usuário
    notificacoes = db.query(models.Notificacao).filter(
        models.Notificacao.roles.contains([current_user.tipo])
    ).all()
    
    leituras_criadas = 0
    for notificacao in notificacoes:
        # Verificar se já foi lida
        leitura_existente = db.query(models.NotificacaoLeitura).filter(
            models.NotificacaoLeitura.notificacao_id == notificacao.id,
            models.NotificacaoLeitura.usuario_id == current_user.id
        ).first()
        
        if not leitura_existente:
            leitura = models.NotificacaoLeitura(
                notificacao_id=notificacao.id,
                usuario_id=current_user.id
            )
            db.add(leitura)
            leituras_criadas += 1
    
    db.commit()
    return {"message": f"{leituras_criadas} notificações marcadas como lidas"}

# Função auxiliar para verificar acesso ao almoxarifado
def verificar_acesso_almoxarifado(current_user: models.Usuario, categoria: str = None):
    # Admin tem acesso total sempre
    if current_user.tipo == "admin":
        return True
    
    # Verificar se o usuário pertence aos departamentos autorizados
    if not current_user.departamento:
        raise HTTPException(status_code=403, detail="Usuário deve estar associado a um departamento")
    
    departamento_nome = current_user.departamento.nome.upper()
    
    # RH tem acesso total
    if "RH" in departamento_nome or "RECURSOS HUMANOS" in departamento_nome:
        return True
    
    # Serviços Gerais tem acesso a material de limpeza
    if "SERVIÇOS GERAIS" in departamento_nome or "SERVICOS GERAIS" in departamento_nome:
        # Se não especificou categoria ou é MATERIAL_LIMPEZA, permite acesso
        if categoria is None or categoria == "MATERIAL_LIMPEZA":
            return True
        # Se especificou outra categoria, nega acesso
        raise HTTPException(status_code=403, detail="Este departamento só tem acesso a materiais de limpeza.")
    
    # Outros departamentos não têm acesso
    raise HTTPException(status_code=403, detail="Departamento não autorizado para acessar o almoxarifado")

# Rotas do Almoxarifado
@app.get("/api/almoxarifado/materiais", response_model=List[schemas.MaterialAlmoxarifadoOut])
def list_materiais_almoxarifado(
    categoria: Optional[str] = None,
    ativo: Optional[bool] = True,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Esta função agora lida com toda a lógica de permissão de forma estrita.
    verificar_acesso_almoxarifado(current_user, categoria)
    
    query = db.query(models.MaterialAlmoxarifado)
    
    # Se uma categoria foi passada e autorizada, filtramos por ela.
    if categoria:
        query = query.filter(models.MaterialAlmoxarifado.categoria == categoria)
    
    if ativo is not None:
        query = query.filter(models.MaterialAlmoxarifado.ativo == ativo)
    
    # A verificação redundante para "SERVIÇOS GERAIS" foi removida daqui,
    # pois a função de segurança já garante a lógica correta.
    
    return query.order_by(models.MaterialAlmoxarifado.nome).all()

# ===== PESSOAS =====

@app.get("/api/pessoas", response_model=List[schemas.PessoaOut])
def list_pessoas(current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário tem permissão para gerenciar pessoas (admin ou RH)
    if current_user.tipo not in ["admin", "rh"]:
        raise HTTPException(status_code=403, detail="Acesso negado")
    
    return db.query(models.Pessoa).order_by(models.Pessoa.nome).all()

@app.get("/api/pessoas/{pessoa_id}", response_model=schemas.PessoaOut)
def get_pessoa(pessoa_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário tem permissão para gerenciar pessoas (admin ou RH)
    if current_user.tipo not in ["admin", "rh"]:
        raise HTTPException(status_code=403, detail="Acesso negado")
    
    pessoa = db.query(models.Pessoa).filter(models.Pessoa.id == pessoa_id).first()
    if not pessoa:
        raise HTTPException(status_code=404, detail="Pessoa não encontrada")
    return pessoa

@app.post("/api/pessoas", response_model=schemas.PessoaOut)
def create_pessoa(pessoa: schemas.PessoaCreate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário tem permissão para gerenciar pessoas (admin ou RH)
    if current_user.tipo not in ["admin", "rh"]:
        raise HTTPException(status_code=403, detail="Acesso negado")
    
    # Verificar se já existe uma pessoa com este email
    existing_pessoa = db.query(models.Pessoa).filter(models.Pessoa.email == pessoa.email).first()
    if existing_pessoa:
        raise HTTPException(status_code=400, detail="Já existe uma pessoa com este email")
    
    try:
        db_pessoa = models.Pessoa(**pessoa.dict())
        db.add(db_pessoa)
        db.commit()
        db.refresh(db_pessoa)
        return db_pessoa
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Erro ao criar pessoa")

@app.put("/api/pessoas/{pessoa_id}", response_model=schemas.PessoaOut)
def update_pessoa(pessoa_id: int, pessoa: schemas.PessoaUpdate, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário tem permissão para gerenciar pessoas (admin ou RH)
    if current_user.tipo not in ["admin", "rh"]:
        raise HTTPException(status_code=403, detail="Acesso negado")
    
    db_pessoa = db.query(models.Pessoa).filter(models.Pessoa.id == pessoa_id).first()
    if not db_pessoa:
        raise HTTPException(status_code=404, detail="Pessoa não encontrada")
    
    # Verificar se o email já está em uso por outra pessoa
    if pessoa.email and pessoa.email != db_pessoa.email:
        existing_pessoa = db.query(models.Pessoa).filter(
            models.Pessoa.email == pessoa.email,
            models.Pessoa.id != pessoa_id
        ).first()
        if existing_pessoa:
            raise HTTPException(status_code=400, detail="Email já está em uso por outra pessoa")
    
    try:
        update_data = pessoa.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_pessoa, field, value)
        
        db.commit()
        db.refresh(db_pessoa)
        return db_pessoa
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Erro ao atualizar pessoa")

@app.delete("/api/pessoas/{pessoa_id}")
def delete_pessoa(pessoa_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário tem permissão para gerenciar pessoas (admin ou RH)
    if current_user.tipo not in ["admin", "rh"]:
        raise HTTPException(status_code=403, detail="Acesso negado")
    
    db_pessoa = db.query(models.Pessoa).filter(models.Pessoa.id == pessoa_id).first()
    if not db_pessoa:
        raise HTTPException(status_code=404, detail="Pessoa não encontrada")
    
    # Verificar se a pessoa tem um usuário associado
    if db_pessoa.usuario:
        raise HTTPException(status_code=400, detail="Não é possível excluir uma pessoa que possui acesso ao sistema")
    
    try:
        db.delete(db_pessoa)
        db.commit()
        return {"message": "Pessoa excluída com sucesso"}
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Erro ao excluir pessoa")

@app.post("/api/pessoas/{pessoa_id}/conceder-acesso", response_model=schemas.UsuarioOut)
def conceder_acesso(pessoa_id: int, acesso_data: schemas.ConcederAcessoRequest, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se o usuário tem permissão para gerenciar pessoas (admin ou RH)
    if current_user.tipo not in ["admin", "rh"]:
        raise HTTPException(status_code=403, detail="Acesso negado")
    
    # Verificar se a pessoa existe
    pessoa = db.query(models.Pessoa).filter(models.Pessoa.id == pessoa_id).first()
    if not pessoa:
        raise HTTPException(status_code=404, detail="Pessoa não encontrada")
    
    # Verificar se a pessoa já tem acesso
    if pessoa.usuario:
        raise HTTPException(status_code=400, detail="Esta pessoa já possui acesso ao sistema")
    
    # Verificar se já existe um usuário com este email
    existing_user = db.query(models.Usuario).filter(models.Usuario.email == pessoa.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Já existe um usuário com este email")
    
    try:
        # Criar usuário baseado na pessoa
        hashed_password = get_password_hash(acesso_data.senha)
        db_usuario = models.Usuario(
            nome=pessoa.nome,
            email=pessoa.email,
            senha=hashed_password,
            tipo=acesso_data.tipo,
            departamento_id=pessoa.departamento_id,
            pessoa_id=pessoa.id,
            ativo=True
        )
        
        db.add(db_usuario)
        db.commit()
        db.refresh(db_usuario)
        return db_usuario
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Erro ao conceder acesso")

# ===== ENDPOINTS DE INVENTÁRIO - EQUIPAMENTOS =====

@app.get("/api/equipamentos", response_model=List[schemas.EquipamentoOut])
def list_equipamentos(
    tipo: Optional[str] = None,
    status: Optional[str] = None,
    departamento_id: Optional[int] = None,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(models.Equipamento)
    
    if tipo:
        query = query.filter(models.Equipamento.tipo == tipo)
    if status:
        query = query.filter(models.Equipamento.status == status)
    if departamento_id:
        query = query.filter(models.Equipamento.departamento_id == departamento_id)
    
    return query.order_by(models.Equipamento.nome).all()

@app.get("/api/equipamentos/{equipamento_id}", response_model=schemas.EquipamentoOut)
def get_equipamento(equipamento_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.Equipamento).filter(models.Equipamento.id == equipamento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Equipamento não encontrado")
    return obj

@app.post("/api/equipamentos", response_model=schemas.EquipamentoOut, status_code=201)
def create_equipamento(
    payload: schemas.EquipamentoCreate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        obj = models.Equipamento(**payload.model_dump())
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj
    except sqlalchemy.exc.IntegrityError as e:
        db.rollback()
        if "numero_serie" in str(e):
            raise HTTPException(status_code=400, detail="Número de série já existe")
        elif "patrimonio" in str(e):
            raise HTTPException(status_code=400, detail="Patrimônio já existe")
        else:
            raise HTTPException(status_code=400, detail="Erro de integridade dos dados")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erro interno do servidor: {str(e)}")

@app.put("/api/equipamentos/{equipamento_id}", response_model=schemas.EquipamentoOut)
def update_equipamento(
    equipamento_id: int,
    payload: schemas.EquipamentoUpdate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    obj = db.query(models.Equipamento).filter(models.Equipamento.id == equipamento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Equipamento não encontrado")
    
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    
    obj.atualizadoEm = datetime.utcnow()
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/equipamentos/{equipamento_id}", status_code=204)
def delete_equipamento(
    equipamento_id: int,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    obj = db.query(models.Equipamento).filter(models.Equipamento.id == equipamento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Equipamento não encontrado")
    
    # Soft delete
    obj.ativo = False
    obj.atualizadoEm = datetime.utcnow()
    db.add(obj)
    db.commit()

# ===== ENDPOINTS DE INVENTÁRIO - SUPRIMENTOS =====

@app.get("/api/suprimentos", response_model=List[schemas.SuprimentoOut])
def list_suprimentos(
    tipo: Optional[str] = None,
    estoque_baixo: Optional[bool] = None,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(models.Suprimento).filter(models.Suprimento.ativo == True)
    
    if tipo:
        query = query.filter(models.Suprimento.tipo == tipo)
    
    if estoque_baixo:
        query = query.filter(models.Suprimento.quantidade_atual <= models.Suprimento.quantidade_minima)
    
    return query.order_by(models.Suprimento.nome).all()

@app.get("/api/suprimentos/{suprimento_id}", response_model=schemas.SuprimentoOut)
def get_suprimento(suprimento_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.Suprimento).filter(models.Suprimento.id == suprimento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Suprimento não encontrado")
    return obj

@app.post("/api/suprimentos", response_model=schemas.SuprimentoOut, status_code=201)
def create_suprimento(
    payload: schemas.SuprimentoCreate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        obj = models.Suprimento(**payload.model_dump())
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj
    except sqlalchemy.exc.IntegrityError as e:
        db.rollback()
        if "codigo_interno" in str(e):
            raise HTTPException(status_code=400, detail="Código interno já existe")
        else:
            raise HTTPException(status_code=400, detail="Erro de integridade dos dados")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erro interno do servidor: {str(e)}")

@app.put("/api/suprimentos/{suprimento_id}", response_model=schemas.SuprimentoOut)
def update_suprimento(
    suprimento_id: int,
    payload: schemas.SuprimentoUpdate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    obj = db.query(models.Suprimento).filter(models.Suprimento.id == suprimento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Suprimento não encontrado")
    
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    
    obj.atualizadoEm = datetime.utcnow()
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/suprimentos/{suprimento_id}", status_code=204)
def delete_suprimento(
    suprimento_id: int,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    obj = db.query(models.Suprimento).filter(models.Suprimento.id == suprimento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Suprimento não encontrado")
    
    # Soft delete
    obj.ativo = False
    obj.atualizadoEm = datetime.utcnow()
    db.add(obj)
    db.commit()

# ===== ENDPOINTS DE MOVIMENTAÇÃO DE SUPRIMENTOS =====

@app.post("/api/suprimentos/{suprimento_id}/movimentacao", response_model=schemas.MovimentacaoSuprimentoOut, status_code=201)
def create_movimentacao_suprimento(
    suprimento_id: int,
    payload: schemas.MovimentacaoSuprimentoCreate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verificar se o suprimento existe
    suprimento = db.query(models.Suprimento).filter(models.Suprimento.id == suprimento_id).first()
    if not suprimento:
        raise HTTPException(status_code=404, detail="Suprimento não encontrado")
    
    # Calcular nova quantidade
    quantidade_anterior = suprimento.quantidade_atual
    if payload.tipo == "ENTRADA":
        nova_quantidade = quantidade_anterior + payload.quantidade
    elif payload.tipo == "SAIDA":
        nova_quantidade = quantidade_anterior - payload.quantidade
        if nova_quantidade < 0:
            raise HTTPException(status_code=400, detail="Quantidade insuficiente em estoque")
    else:  # AJUSTE
        nova_quantidade = payload.quantidade
    
    # Criar movimentação
    movimentacao = models.MovimentacaoSuprimento(
        suprimento_id=suprimento_id,
        tipo=payload.tipo,
        quantidade=payload.quantidade,
        quantidade_anterior=quantidade_anterior,
        quantidade_atual=nova_quantidade,
        motivo=payload.motivo,
        equipamento_destino_id=payload.equipamento_destino_id,
        observacoes=payload.observacoes,
        usuario_id=current_user.id
    )
    
    # Atualizar quantidade do suprimento
    suprimento.quantidade_atual = nova_quantidade
    suprimento.atualizadoEm = datetime.utcnow()
    
    db.add(movimentacao)
    db.add(suprimento)
    db.commit()
    db.refresh(movimentacao)
    
    return movimentacao

@app.get("/api/suprimentos/{suprimento_id}/movimentacoes", response_model=List[schemas.MovimentacaoSuprimentoOut])
def list_movimentacoes_suprimento(
    suprimento_id: int,
    limit: int = 50,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.MovimentacaoSuprimento).filter(
        models.MovimentacaoSuprimento.suprimento_id == suprimento_id
    ).order_by(models.MovimentacaoSuprimento.criadoEm.desc()).limit(limit).all()

# ===== ENDPOINTS DE MANUTENÇÃO DE EQUIPAMENTOS =====

@app.post("/api/equipamentos/{equipamento_id}/manutencao", response_model=schemas.ManutencaoEquipamentoOut, status_code=201)
def create_manutencao_equipamento(
    equipamento_id: int,
    payload: schemas.ManutencaoEquipamentoCreate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verificar se o equipamento existe
    equipamento = db.query(models.Equipamento).filter(models.Equipamento.id == equipamento_id).first()
    if not equipamento:
        raise HTTPException(status_code=404, detail="Equipamento não encontrado")
    
    manutencao = models.ManutencaoEquipamento(
        equipamento_id=equipamento_id,
        **payload.model_dump()
    )
    
    db.add(manutencao)
    db.commit()
    db.refresh(manutencao)
    
    return manutencao

@app.get("/api/equipamentos/{equipamento_id}/manutencoes", response_model=List[schemas.ManutencaoEquipamentoOut])
def list_manutencoes_equipamento(
    equipamento_id: int,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.ManutencaoEquipamento).filter(
        models.ManutencaoEquipamento.equipamento_id == equipamento_id
    ).order_by(models.ManutencaoEquipamento.criadoEm.desc()).all()

# ===== ENDPOINTS DE RELATÓRIOS DE INVENTÁRIO =====

@app.get("/api/inventario/relatorio/equipamentos-por-status")
def relatorio_equipamentos_por_status(
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from sqlalchemy import func
    
    result = db.query(
        models.Equipamento.status,
        func.count(models.Equipamento.id).label('total')
    ).filter(
        models.Equipamento.ativo == True
    ).group_by(models.Equipamento.status).all()
    
    return [{"status": r.status, "total": r.total} for r in result]

@app.get("/api/inventario/relatorio/suprimentos-estoque-baixo", response_model=List[schemas.SuprimentoOut])
def relatorio_suprimentos_estoque_baixo(
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.Suprimento).filter(
        models.Suprimento.quantidade_atual <= models.Suprimento.quantidade_minima,
        models.Suprimento.ativo == True
    ).order_by(models.Suprimento.nome).all()

# ===== ENDPOINTS DE ESTATÍSTICAS DE INVENTÁRIO =====

@app.get("/api/inventario/estatisticas/equipamentos")
def estatisticas_equipamentos(
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from sqlalchemy import func, case
    from decimal import Decimal
    
    # Contagem total de equipamentos ativos
    total = db.query(func.count(models.Equipamento.id)).filter(
        models.Equipamento.ativo == True
    ).scalar()
    
    # Contagem por status
    status_counts = db.query(
        models.Equipamento.status,
        func.count(models.Equipamento.id).label('count')
    ).filter(
        models.Equipamento.ativo == True
    ).group_by(models.Equipamento.status).all()
    
    # Inicializar contadores
    ativos = 0
    inativos = 0
    manutencao = 0
    
    for status, count in status_counts:
        if status and status.lower() in ['ativo', 'funcionando', 'operacional']:
            ativos += count
        elif status and status.lower() in ['inativo', 'desligado', 'fora de uso']:
            inativos += count
        elif status and status.lower() in ['manutenção', 'manutencao', 'em manutenção', 'em manutencao']:
            manutencao += count
    
    # Valor total dos equipamentos
    valor_total_result = db.query(
        func.sum(
            case(
                (models.Equipamento.valor_aquisicao.isnot(None), 
                 func.cast(models.Equipamento.valor_aquisicao, Numeric)),
                else_=0
            )
        )
    ).filter(models.Equipamento.ativo == True).scalar()
    
    valor_total = float(valor_total_result) if valor_total_result else 0.0
    
    return {
        "total": total,
        "ativos": ativos,
        "inativos": inativos,
        "manutencao": manutencao,
        "valor_total": valor_total
    }

@app.get("/api/inventario/estatisticas/suprimentos")
def estatisticas_suprimentos(
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from sqlalchemy import func, case
    from decimal import Decimal
    
    # Contagem total de suprimentos ativos
    total = db.query(func.count(models.Suprimento.id)).filter(
        models.Suprimento.ativo == True
    ).scalar()
    
    # Contagem de suprimentos com estoque baixo
    estoque_baixo = db.query(func.count(models.Suprimento.id)).filter(
        models.Suprimento.quantidade_atual <= models.Suprimento.quantidade_minima,
        models.Suprimento.ativo == True
    ).scalar()
    
    # Valor total dos suprimentos (quantidade * valor unitário)
    valor_total_result = db.query(
        func.sum(
            case(
                (models.Suprimento.valor_unitario.isnot(None), 
                 models.Suprimento.quantidade_atual * func.cast(models.Suprimento.valor_unitario, Numeric)),
                else_=0
            )
        )
    ).filter(models.Suprimento.ativo == True).scalar()
    
    valor_total = float(valor_total_result) if valor_total_result else 0.0
    
    # Contagem de categorias distintas (usando o campo tipo como categoria)
    categorias = db.query(func.count(func.distinct(models.Suprimento.tipo))).filter(
        models.Suprimento.ativo == True,
        models.Suprimento.tipo.isnot(None)
    ).scalar()
    
    return {
        "total": total,
        "estoque_baixo": estoque_baixo,
        "valor_total": valor_total,
        "categorias": categorias
    }

@app.get("/api/almoxarifado/materiais/{material_id}", response_model=schemas.MaterialAlmoxarifadoOut)
def get_material_almoxarifado(
    material_id: int,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    material = db.query(models.MaterialAlmoxarifado).filter(models.MaterialAlmoxarifado.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material não encontrado")
    
    verificar_acesso_almoxarifado(current_user, material.categoria)
    return material

@app.post("/api/almoxarifado/materiais", response_model=schemas.MaterialAlmoxarifadoOut, status_code=201)
def create_material_almoxarifado(
    payload: schemas.MaterialAlmoxarifadoCreate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    verificar_acesso_almoxarifado(current_user, payload.categoria)
    
    # Verificar se código interno já existe
    if payload.codigo_interno:
        existing = db.query(models.MaterialAlmoxarifado).filter(
            models.MaterialAlmoxarifado.codigo_interno == payload.codigo_interno
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Código interno já existe")
    
    material = models.MaterialAlmoxarifado(**payload.dict())
    db.add(material)
    db.commit()
    db.refresh(material)
    
    # Registrar movimentação inicial se quantidade > 0
    if material.quantidade_atual > 0:
        movimentacao = models.MovimentacaoAlmoxarifado(
            material_id=material.id,
            tipo="ENTRADA",
            quantidade=material.quantidade_atual,
            quantidade_anterior=0,
            quantidade_atual=material.quantidade_atual,
            motivo="Estoque inicial",
            usuario_id=current_user.id
        )
        db.add(movimentacao)
        db.commit()
    
    return material

@app.put("/api/almoxarifado/materiais/{material_id}", response_model=schemas.MaterialAlmoxarifadoOut)
def update_material_almoxarifado(
    material_id: int,
    payload: schemas.MaterialAlmoxarifadoUpdate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    material = db.query(models.MaterialAlmoxarifado).filter(models.MaterialAlmoxarifado.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material não encontrado")
    
    verificar_acesso_almoxarifado(current_user, material.categoria)
    
    # Verificar código interno único
    if payload.codigo_interno and payload.codigo_interno != material.codigo_interno:
        existing = db.query(models.MaterialAlmoxarifado).filter(
            models.MaterialAlmoxarifado.codigo_interno == payload.codigo_interno,
            models.MaterialAlmoxarifado.id != material_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Código interno já existe")
    
    for field, value in payload.dict(exclude_unset=True).items():
        setattr(material, field, value)
    
    db.commit()
    db.refresh(material)
    return material

@app.delete("/api/almoxarifado/materiais/{material_id}")
def delete_material_almoxarifado(
    material_id: int,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    material = db.query(models.MaterialAlmoxarifado).filter(models.MaterialAlmoxarifado.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material não encontrado")
    
    verificar_acesso_almoxarifado(current_user, material.categoria)
    
    # Verificar se há movimentações
    movimentacoes = db.query(models.MovimentacaoAlmoxarifado).filter(
        models.MovimentacaoAlmoxarifado.material_id == material_id
    ).count()
    
    if movimentacoes > 0:
        # Se há movimentações, apenas desativar
        material.ativo = False
        db.commit()
        return {"message": "Material desativado (possui histórico de movimentações)"}
    else:
        # Se não há movimentações, pode deletar
        db.delete(material)
        db.commit()
        return {"message": "Material removido"}

@app.post("/api/almoxarifado/movimentacoes", response_model=schemas.MovimentacaoAlmoxarifadoOut, status_code=201)
def create_movimentacao_almoxarifado(
    payload: schemas.MovimentacaoAlmoxarifadoCreate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    material = db.query(models.MaterialAlmoxarifado).filter(
        models.MaterialAlmoxarifado.id == payload.material_id
    ).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material não encontrado")
    
    verificar_acesso_almoxarifado(current_user, material.categoria)
    
    quantidade_anterior = material.quantidade_atual
    
    # Calcular nova quantidade
    if payload.tipo == "ENTRADA":
        nova_quantidade = quantidade_anterior + payload.quantidade
    elif payload.tipo == "SAIDA":
        nova_quantidade = quantidade_anterior - payload.quantidade
        if nova_quantidade < 0:
            raise HTTPException(status_code=400, detail="Quantidade insuficiente em estoque")
    elif payload.tipo == "AJUSTE":
        nova_quantidade = payload.quantidade
    else:
        raise HTTPException(status_code=400, detail="Tipo de movimentação inválido")
    
    # Criar movimentação
    movimentacao = models.MovimentacaoAlmoxarifado(
        material_id=payload.material_id,
        tipo=payload.tipo,
        quantidade=payload.quantidade,
        quantidade_anterior=quantidade_anterior,
        quantidade_atual=nova_quantidade,
        motivo=payload.motivo,
        observacoes=payload.observacoes,
        usuario_id=current_user.id
    )
    
    # Atualizar quantidade do material
    material.quantidade_atual = nova_quantidade
    
    db.add(movimentacao)
    db.commit()
    db.refresh(movimentacao)
    
    return movimentacao

@app.get("/api/almoxarifado/movimentacoes", response_model=List[schemas.MovimentacaoAlmoxarifadoOut])
def list_movimentacoes_almoxarifado(
    material_id: Optional[int] = None,
    tipo: Optional[str] = None,
    limit: int = 100,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verificar acesso geral ao almoxarifado
    verificar_acesso_almoxarifado(current_user)
    
    query = db.query(models.MovimentacaoAlmoxarifado).join(models.MaterialAlmoxarifado)
    
    # Filtrar por departamento se for Serviços Gerais
    departamento_nome = current_user.departamento.nome.upper()
    if "SERVIÇOS GERAIS" in departamento_nome or "SERVICOS GERAIS" in departamento_nome:
        query = query.filter(models.MaterialAlmoxarifado.categoria == "MATERIAL_LIMPEZA")
    
    if material_id:
        query = query.filter(models.MovimentacaoAlmoxarifado.material_id == material_id)
    
    if tipo:
        query = query.filter(models.MovimentacaoAlmoxarifado.tipo == tipo)
    
    return query.order_by(models.MovimentacaoAlmoxarifado.criadoEm.desc()).limit(limit).all()

@app.get("/api/almoxarifado/relatorio/estoque-baixo", response_model=List[schemas.MaterialAlmoxarifadoOut])
def relatorio_estoque_baixo(
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    verificar_acesso_almoxarifado(current_user)
    
    query = db.query(models.MaterialAlmoxarifado).filter(
        models.MaterialAlmoxarifado.quantidade_atual <= models.MaterialAlmoxarifado.quantidade_minima,
        models.MaterialAlmoxarifado.ativo == True
    )
    
    # Filtrar por departamento se for Serviços Gerais
    departamento_nome = current_user.departamento.nome.upper()
    if "SERVIÇOS GERAIS" in departamento_nome or "SERVICOS GERAIS" in departamento_nome:
        query = query.filter(models.MaterialAlmoxarifado.categoria == "MATERIAL_LIMPEZA")
    
    return query.order_by(models.MaterialAlmoxarifado.nome).all()