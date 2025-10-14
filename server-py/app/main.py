from fastapi import FastAPI, Depends, HTTPException, status, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, Numeric, or_, inspect, text
from sqlalchemy.exc import IntegrityError
import sqlalchemy.exc
from typing import List, Optional
from datetime import datetime, timedelta
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import os
from dotenv import load_dotenv

# Carregar variáveis de ambiente
load_dotenv()

from . import auth, models, schemas
from .database import Base, engine, get_db
from .routers import email
from .email_service import EmailService
from .auth import get_current_user, has_permission
from passlib.context import CryptContext
import logging
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware

# Contexto de senha para hash
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    """Função auxiliar para hash de senha (wrapper para compatibilidade)"""
    return pwd_context.hash(password)

# Configurar logging
logging.basicConfig(level=logging.INFO)

Base.metadata.create_all(bind=engine)

# Configurar rate limiting
limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="SGA API (Python)")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Forçar HTTPS em produção
if os.getenv("ENVIRONMENT") == "production":
    app.add_middleware(HTTPSRedirectMiddleware)

# Configurar CORS de forma segura usando variáveis de ambiente
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],  # Explícito ao invés de "*"
    allow_headers=["Content-Type", "Authorization", "Accept"],  # Explícito ao invés de "*"
)

# Incluir routers
app.include_router(email.router, prefix="/api")

# Garantir criação de novas colunas em 'pessoas' na inicialização
@app.on_event("startup")
async def ensure_pessoas_extra_columns():
    try:
        inspector = inspect(engine)
        existing_cols = [c['name'] for c in inspector.get_columns('pessoas')]
        # Criar coluna tipo_servico se não existir
        if 'tipo_servico' not in existing_cols:
            try:
                with engine.begin() as conn:
                    conn.execute(text("ALTER TABLE pessoas ADD COLUMN tipo_servico VARCHAR(200)"))
                print("[startup] Coluna pessoas.tipo_servico criada")
            except Exception as e:
                print(f"[startup] Falha ao criar coluna tipo_servico: {e}")
        # Criar coluna telefone se não existir
        if 'telefone' not in existing_cols:
            try:
                with engine.begin() as conn:
                    conn.execute(text("ALTER TABLE pessoas ADD COLUMN telefone VARCHAR(20)"))
                print("[startup] Coluna pessoas.telefone criada")
            except Exception as e:
                print(f"[startup] Falha ao criar coluna telefone: {e}")
    except Exception as outer:
        # Não bloquear startup; apenas logar
        print(f"[startup] Erro ao verificar/alterar colunas em pessoas: {outer}")

# As funções de autenticação estão em auth.py e são importadas

# Função auxiliar para envio de emails de notificação
async def send_notification_email(
    db: Session,
    notification_title: str,
    notification_message: str,
    notification_type: str = "info",
    target_roles: List[str] = None
):
    """
    Envia email de notificação para usuários com roles específicos
    """
    try:
        email_service = EmailService()
        
        # Verificar se o email está configurado
        if not email_service.is_configured():
            print("Email não configurado - notificação não enviada por email")
            return
        
        # Buscar usuários com os roles especificados
        if target_roles:
            usuarios = db.query(models.Usuario).filter(
                models.Usuario.tipo.in_(target_roles),
                models.Usuario.email.isnot(None)
            ).all()
        else:
            # Se não especificado, enviar para admins e técnicos
            usuarios = db.query(models.Usuario).filter(
                models.Usuario.tipo.in_(["admin", "tecnico"]),
                models.Usuario.email.isnot(None)
            ).all()
        
        if not usuarios:
            print("Nenhum usuário encontrado para envio de email")
            return
        
        # Coletar emails dos usuários
        emails = [user.email for user in usuarios if user.email]
        
        if emails:
            # Enviar email de notificação
            result = await email_service.send_notification_email(
                to_emails=emails,
                notification_title=notification_title,
                notification_message=notification_message,
                notification_type=notification_type
            )
            
            if result["success"]:
                print(f"Email de notificação enviado para {len(emails)} usuários")
            else:
                print(f"Erro ao enviar email de notificação: {result['message']}")
                
    except Exception as e:
        print(f"Erro ao enviar email de notificação: {e}")

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/api/auth/login", response_model=schemas.TokenResponse)
@limiter.limit("5/minute")  # Máximo 5 tentativas de login por minuto
def login_for_access_token(
    request: Request, 
    response: Response, 
    form_data: schemas.LoginForm, 
    db: Session = Depends(get_db)
):
    user = auth.authenticate_user(db, email=form_data.email, password=form_data.senha)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Lógica para definir a duração do token
    if form_data.remember_me:
        token_duration_minutes = auth.REMEMBER_ME_EXPIRE_MINUTES
    else:
        token_duration_minutes = auth.ACCESS_TOKEN_EXPIRE_MINUTES
    
    access_token_expires = timedelta(minutes=token_duration_minutes)
    
    access_token = auth.create_access_token(
        data={"sub": user.email, "id": user.id}, expires_delta=access_token_expires
    )
    
    # 🔒 SEGURANÇA: Definir cookie httpOnly (não acessível via JavaScript)
    is_production = os.getenv("ENVIRONMENT") == "production"
    response.set_cookie(
        key="auth_token",
        value=access_token,
        httponly=True,           # ✅ Não acessível via JavaScript (proteção XSS)
        secure=is_production,    # ✅ Apenas HTTPS em produção
        samesite="lax",          # ✅ Proteção CSRF (lax permite navegação normal)
        max_age=token_duration_minutes * 60,  # Duração em segundos
        path="/"                 # Disponível em todas as rotas
    )
    
    # Buscar detalhes do usuário
    user_details = schemas.UsuarioOut.model_validate(user)
    
    # ✅ Não retornar token no body (apenas no cookie)
    return {"token_type": "bearer", "user": user_details}

@app.get("/api/auth/me", response_model=schemas.UsuarioOut)
def read_users_me(current_user: models.Usuario = Depends(get_current_user)):
    return current_user

@app.post("/api/auth/logout")
def logout(response: Response):
    """Logout: limpar cookie de autenticação"""
    response.delete_cookie(
        key="auth_token",
        path="/"
    )
    return {"message": "Logout realizado com sucesso"}

@app.get("/api/test/equipamentos-no-auth")
def test_equipamentos_no_auth(db: Session = Depends(get_db)):
    """Endpoint de teste sem autenticação para verificar se o problema está na autenticação"""
    try:
        equipamentos = db.query(models.Equipamento).filter(models.Equipamento.ativo == True).limit(5).all()
        result = []
        for eq in equipamentos:
            result.append({
                "id": eq.id,
                "nome": eq.nome,
                "patrimonio": eq.patrimonio,
                "tipo": eq.tipo,
                "status": eq.status
            })
        return {"message": "Teste sem auth OK", "count": len(result), "equipamentos": result}
    except Exception as e:
        import traceback
        return {"error": str(e), "type": type(e).__name__, "traceback": traceback.format_exc()}

@app.get("/api/chamados", response_model=List[schemas.ChamadoOut])
def list_chamados(current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se tem permissão para ver todos os chamados
    user_permissions = current_user.permissoes
    
    if "chamados.visualizar_todos" in user_permissions:
        return db.query(models.Chamado).options(
            joinedload(models.Chamado.criado_por),
            joinedload(models.Chamado.atribuido_para),
            joinedload(models.Chamado.departamento)
        ).order_by(models.Chamado.criadoEm.desc()).all()
    
    # Usuários normais só veem chamados do seu departamento
    if current_user.departamento_id:
        return db.query(models.Chamado).options(
            joinedload(models.Chamado.criado_por),
            joinedload(models.Chamado.atribuido_para),
            joinedload(models.Chamado.departamento)
        ).join(models.Usuario, models.Chamado.criadoPorId == models.Usuario.id).filter(
            models.Usuario.departamento_id == current_user.departamento_id
        ).order_by(models.Chamado.criadoEm.desc()).all()
    
    # Se usuário não tem departamento, retorna lista vazia
    return []

@app.get("/api/chamados/{chamado_id}", response_model=schemas.ChamadoOut)
def get_chamado(chamado_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = db.query(models.Chamado).filter(models.Chamado.id == chamado_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Chamado não encontrado")
    return obj

@app.post("/api/chamados", response_model=schemas.ChamadoOut, status_code=201)
def create_chamado(payload: schemas.ChamadoCreate, current_user: models.Usuario = Depends(has_permission("chamados.criar")), db: Session = Depends(get_db)):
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
            roles=[]  # Acesso controlado por permissões RBAC
        )
        db.add(notificacao)
        db.commit()
        
        # Enviar email de notificação
        asyncio.create_task(send_notification_email(
            db=db,
            notification_title=f"Novo chamado: {obj.titulo}",
            notification_message=f"Um novo chamado foi aberto por {criador_nome}.\n\nDescrição: {obj.descricao}\nPrioridade: {obj.prioridade}\nChamado #{obj.id}",
            notification_type="info",
            target_roles=["admin", "tecnico"]
        ))
        
    except Exception as e:
        # Log do erro mas não falha a criação do chamado
        print(f"Erro ao criar notificação para chamado {obj.id}: {e}")
    
    return obj

@app.put("/api/chamados/{chamado_id}", response_model=schemas.ChamadoOut)
def update_chamado(chamado_id: int, payload: schemas.ChamadoUpdate, current_user: models.Usuario = Depends(has_permission("chamados.editar")), db: Session = Depends(get_db)):
    obj = db.query(models.Chamado).filter(models.Chamado.id == chamado_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Chamado não encontrado")
    
    # Verificar permissões de edição
    user_permissions = current_user.permissoes
    
    # Verificar se pode editar todos os chamados ou apenas os próprios
    can_edit_all = "chamados.editar_todos" in user_permissions
    can_manage_status = "chamados.gerenciar_status" in user_permissions
    can_assign = "chamados.atribuir" in user_permissions
    
    if not can_edit_all:
        # Usuários sem permissão total só podem editar seus próprios chamados
        if obj.criadoPorId != current_user.id:
            raise HTTPException(status_code=403, detail="Você só pode editar chamados criados por você")
    
    # Verificar permissão para alterar status
    if payload.status and payload.status != obj.status and not can_manage_status:
        raise HTTPException(status_code=403, detail="Você não tem permissão para alterar o status do chamado")
    
    # Verificar permissão para atribuir chamados
    if payload.atribuidoParaId is not None and payload.atribuidoParaId != obj.atribuidoParaId and not can_assign:
        raise HTTPException(status_code=403, detail="Você não tem permissão para atribuir chamados")
    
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
                    roles=[]  # Acesso controlado por permissões RBAC
                )
                db.add(notificacao)
                
                # Enviar email para o técnico atribuído
                if tecnico.email:
                    asyncio.create_task(send_notification_email(
                        db=db,
                        notification_title=f"Chamado atribuído: {obj.titulo}",
                        notification_message=f"O chamado #{obj.id} foi atribuído para você.\n\nDescrição: {obj.descricao}\nPrioridade: {obj.prioridade}",
                        notification_type="info",
                        target_roles=[tecnico.tipo]
                    ))
        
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
                
                # Enviar email para o criador do chamado
                if criador.email:
                    asyncio.create_task(send_notification_email(
                        db=db,
                        notification_title=f"Chamado resolvido: {obj.titulo}",
                        notification_message=f"Seu chamado #{obj.id} foi marcado como resolvido.\n\nDescrição: {obj.descricao}",
                        notification_type="success",
                        target_roles=[criador.tipo]
                    ))
        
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
                
                # Enviar email para o criador do chamado
                if criador.email:
                    asyncio.create_task(send_notification_email(
                        db=db,
                        notification_title=f"Chamado em andamento: {obj.titulo}",
                        notification_message=f"Seu chamado #{obj.id} está sendo trabalhado.\n\nDescrição: {obj.descricao}",
                        notification_type="info",
                        target_roles=[criador.tipo]
                    ))
        
        db.commit()
    except Exception as e:
        # Log do erro mas não falha a atualização do chamado
        print(f"Erro ao criar notificação para atualização do chamado {obj.id}: {e}")
    
    return obj

@app.delete("/api/chamados/{chamado_id}", status_code=204)
def delete_chamado(chamado_id: int, current_user: models.Usuario = Depends(has_permission("chamados.excluir")), db: Session = Depends(get_db)):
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
def get_usuario(usuario_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    return obj

@app.post("/api/usuarios", response_model=schemas.UsuarioOut, status_code=201)
def create_usuario(payload: schemas.UsuarioCreate, current_user: models.Usuario = Depends(has_permission("usuarios.criar")), db: Session = Depends(get_db)):
    # Verificar se email já existe
    existing = db.query(models.Usuario).filter(models.Usuario.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email já está em uso")
    
    # Verificar se todas as funções existem e estão ativas
    funcoes = db.query(models.Funcao).filter(
        models.Funcao.id.in_(payload.funcao_ids),
        models.Funcao.ativo == True
    ).all()
    if len(funcoes) != len(payload.funcao_ids):
        raise HTTPException(status_code=400, detail="Uma ou mais funções não foram encontradas ou estão inativas")
    
    # Hash da senha
    hashed_password = pwd_context.hash(payload.senha)
    
    obj = models.Usuario(
        nome=payload.nome,
        email=payload.email,
        senha=hashed_password,
        ativo=payload.ativo if payload.ativo is not None else True,
        departamento_id=payload.departamento_id,
    )
    db.add(obj)
    db.commit()
    
    # Adicionar funções ao usuário
    for funcao_id in payload.funcao_ids:
        usuario_funcao = models.UsuarioFuncao(usuario_id=obj.id, funcao_id=funcao_id)
        db.add(usuario_funcao)
    
    db.commit()
    db.refresh(obj)
    return obj

@app.put("/api/usuarios/{usuario_id}", response_model=schemas.UsuarioOut)
def update_usuario(usuario_id: int, payload: schemas.UsuarioUpdate, current_user: models.Usuario = Depends(has_permission("usuarios.editar")), db: Session = Depends(get_db)):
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
def delete_usuario(usuario_id: int, current_user: models.Usuario = Depends(has_permission("usuarios.excluir")), db: Session = Depends(get_db)):
    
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
def toggle_usuario_status(usuario_id: int, current_user: models.Usuario = Depends(has_permission("usuarios.editar")), db: Session = Depends(get_db)):
    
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
def change_usuario_password(usuario_id: int, new_password: str, current_user: models.Usuario = Depends(has_permission("usuarios.editar")), db: Session = Depends(get_db)):
    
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

# Endpoints para Permissões
@app.get("/api/permissoes", response_model=List[schemas.PermissaoOut])
def list_permissoes(current_user: models.Usuario = Depends(has_permission("permissoes.visualizar")), db: Session = Depends(get_db)):
    
    return db.query(models.Permissao).order_by(models.Permissao.categoria, models.Permissao.nome).all()

@app.get("/api/permissoes/{permissao_id}", response_model=schemas.PermissaoOut)
def get_permissao(permissao_id: int, current_user: models.Usuario = Depends(has_permission("permissoes.visualizar")), db: Session = Depends(get_db)):
    obj = db.query(models.Permissao).filter(models.Permissao.id == permissao_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Permissão não encontrada")
    return obj

@app.post("/api/permissoes", response_model=schemas.PermissaoOut, status_code=201)
def create_permissao(payload: schemas.PermissaoCreate, current_user: models.Usuario = Depends(has_permission("permissoes.criar")), db: Session = Depends(get_db)):
    
    # Verificar se permissão já existe
    existing = db.query(models.Permissao).filter(models.Permissao.nome == payload.nome).first()
    if existing:
        raise HTTPException(status_code=400, detail="Permissão com este nome já existe")
    
    obj = models.Permissao(
        nome=payload.nome,
        descricao=payload.descricao,
        categoria=payload.categoria
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

# Endpoints para Funções (Roles)
@app.get("/api/funcoes", response_model=List[schemas.FuncaoOut])
def list_funcoes(current_user: models.Usuario = Depends(has_permission("funcoes.visualizar")), db: Session = Depends(get_db)):
    return db.query(models.Funcao).filter(models.Funcao.ativo == True).order_by(models.Funcao.nome).all()

@app.get("/api/funcoes/{funcao_id}", response_model=schemas.FuncaoOut)
def get_funcao(funcao_id: int, current_user: models.Usuario = Depends(has_permission("funcoes.visualizar")), db: Session = Depends(get_db)):
    obj = db.query(models.Funcao).filter(models.Funcao.id == funcao_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Função não encontrada")
    return obj

@app.post("/api/funcoes", response_model=schemas.FuncaoOut, status_code=201)
def create_funcao(payload: schemas.FuncaoCreate, current_user: models.Usuario = Depends(has_permission("funcoes.criar")), db: Session = Depends(get_db)):
    
    # Verificar se função já existe
    existing = db.query(models.Funcao).filter(models.Funcao.nome == payload.nome).first()
    if existing:
        raise HTTPException(status_code=400, detail="Função com este nome já existe")
    
    # Verificar se todas as permissões existem
    permissoes = db.query(models.Permissao).filter(models.Permissao.id.in_(payload.permissao_ids)).all()
    if len(permissoes) != len(payload.permissao_ids):
        raise HTTPException(status_code=400, detail="Uma ou mais permissões não foram encontradas")
    
    obj = models.Funcao(
        nome=payload.nome,
        descricao=payload.descricao,
        ativo=payload.ativo if payload.ativo is not None else True
    )
    db.add(obj)
    db.commit()
    
    # Adicionar permissões à função
    for permissao_id in payload.permissao_ids:
        funcao_permissao = models.FuncaoPermissao(funcao_id=obj.id, permissao_id=permissao_id)
        db.add(funcao_permissao)
    
    db.commit()
    db.refresh(obj)
    return obj

@app.put("/api/funcoes/{funcao_id}", response_model=schemas.FuncaoOut)
def update_funcao(funcao_id: int, payload: schemas.FuncaoUpdate, current_user: models.Usuario = Depends(has_permission("funcoes.editar")), db: Session = Depends(get_db)):
    
    obj = db.query(models.Funcao).filter(models.Funcao.id == funcao_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Função não encontrada")
    
    # Verificar se nome já existe (se está sendo alterado)
    if payload.nome and payload.nome != obj.nome:
        existing = db.query(models.Funcao).filter(models.Funcao.nome == payload.nome).first()
        if existing:
            raise HTTPException(status_code=400, detail="Função com este nome já existe")
    
    # Atualizar campos básicos
    for field, value in payload.model_dump(exclude_unset=True, exclude={'permissao_ids'}).items():
        setattr(obj, field, value)
    
    # Atualizar permissões se fornecidas
    if payload.permissao_ids is not None:
        # Verificar se todas as permissões existem
        permissoes = db.query(models.Permissao).filter(models.Permissao.id.in_(payload.permissao_ids)).all()
        if len(permissoes) != len(payload.permissao_ids):
            raise HTTPException(status_code=400, detail="Uma ou mais permissões não foram encontradas")
        
        # Remover permissões antigas
        db.query(models.FuncaoPermissao).filter(models.FuncaoPermissao.funcao_id == funcao_id).delete()
        
        # Adicionar novas permissões
        for permissao_id in payload.permissao_ids:
            funcao_permissao = models.FuncaoPermissao(funcao_id=funcao_id, permissao_id=permissao_id)
            db.add(funcao_permissao)
    
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/funcoes/{funcao_id}", status_code=204)
def delete_funcao(funcao_id: int, current_user: models.Usuario = Depends(has_permission("funcoes.excluir")), db: Session = Depends(get_db)):
    
    obj = db.query(models.Funcao).filter(models.Funcao.id == funcao_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Função não encontrada")
    
    # Verificar se a função está sendo usada por usuários
    usuarios_com_funcao = db.query(models.UsuarioFuncao).filter(models.UsuarioFuncao.funcao_id == funcao_id).count()
    if usuarios_com_funcao > 0:
        raise HTTPException(status_code=400, detail="Não é possível excluir uma função que está sendo usada por usuários")
    
    # Soft delete - marcar como inativo
    obj.ativo = False
    db.add(obj)
    db.commit()
    return None

# Endpoint para atualizar funções de um usuário
@app.put("/api/usuarios/{usuario_id}/funcoes", response_model=schemas.UsuarioOut)
def update_usuario_funcoes(usuario_id: int, payload: schemas.UsuarioFuncoesUpdate, current_user: models.Usuario = Depends(has_permission("usuarios.editar")), db: Session = Depends(get_db)):
    
    usuario = db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    
    # Verificar se todas as funções existem e estão ativas
    funcoes = db.query(models.Funcao).filter(
        models.Funcao.id.in_(payload.funcao_ids),
        models.Funcao.ativo == True
    ).all()
    if len(funcoes) != len(payload.funcao_ids):
        raise HTTPException(status_code=400, detail="Uma ou mais funções não foram encontradas ou estão inativas")
    
    # Remover funções antigas do usuário
    db.query(models.UsuarioFuncao).filter(models.UsuarioFuncao.usuario_id == usuario_id).delete()
    
    # Adicionar novas funções
    for funcao_id in payload.funcao_ids:
        usuario_funcao = models.UsuarioFuncao(usuario_id=usuario_id, funcao_id=funcao_id)
        db.add(usuario_funcao)
    
    db.commit()
    db.refresh(usuario)
    return usuario

# Endpoints para Comentários
@app.get("/api/chamados/{chamado_id}/comentarios", response_model=List[schemas.ChamadoComentarioOut])
def list_comentarios(chamado_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    # Verificar se chamado existe
    chamado = db.query(models.Chamado).filter(models.Chamado.id == chamado_id).first()
    if not chamado:
        raise HTTPException(status_code=404, detail="Chamado não encontrado")
    
    return db.query(models.ChamadoComentario).filter(
        models.ChamadoComentario.chamado_id == chamado_id
    ).order_by(models.ChamadoComentario.criadoEm.asc()).all()

@app.post("/api/comentarios", response_model=schemas.ChamadoComentarioOut, status_code=201)
def create_comentario(payload: schemas.ChamadoComentarioCreate, current_user: models.Usuario = Depends(has_permission("chamados.comentar")), db: Session = Depends(get_db)):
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
def update_comentario(comentario_id: int, payload: schemas.ChamadoComentarioUpdate, current_user: models.Usuario = Depends(has_permission("chamados.comentar")), db: Session = Depends(get_db)):
    obj = db.query(models.ChamadoComentario).filter(models.ChamadoComentario.id == comentario_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Comentário não encontrado")
    # Permitir edição apenas pelo autor do comentário
    if obj.usuario_id != current_user.id:
        raise HTTPException(status_code=403, detail="Você não tem permissão para editar este comentário")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/comentarios/{comentario_id}", status_code=204)
def delete_comentario(comentario_id: int, current_user: models.Usuario = Depends(has_permission("chamados.comentar")), db: Session = Depends(get_db)):
    obj = db.query(models.ChamadoComentario).filter(models.ChamadoComentario.id == comentario_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Comentário não encontrado")
    # Permitir exclusão apenas pelo autor do comentário
    if obj.usuario_id != current_user.id:
        raise HTTPException(status_code=403, detail="Você não tem permissão para excluir este comentário")
    db.delete(obj)
    db.commit()
    return None

# Endpoints de Departamentos
@app.get("/api/departamentos", response_model=List[schemas.DepartamentoOut])
def list_departamentos(current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(models.Departamento).filter(models.Departamento.ativo == True).order_by(models.Departamento.nome).all()

@app.get("/api/departamentos/{departamento_id}", response_model=schemas.DepartamentoOut)
def get_departamento(departamento_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = db.query(models.Departamento).filter(models.Departamento.id == departamento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")
    return obj

@app.post("/api/departamentos", response_model=schemas.DepartamentoOut, status_code=201)
def create_departamento(payload: schemas.DepartamentoCreate, current_user: models.Usuario = Depends(has_permission("departamentos.criar")), db: Session = Depends(get_db)):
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
def update_departamento(departamento_id: int, payload: schemas.DepartamentoUpdate, current_user: models.Usuario = Depends(has_permission("departamentos.editar")), db: Session = Depends(get_db)):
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
def delete_departamento(departamento_id: int, current_user: models.Usuario = Depends(has_permission("departamentos.excluir")), db: Session = Depends(get_db)):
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
def list_notificacoes(current_user: models.Usuario = Depends(has_permission("notificacoes.visualizar")), db: Session = Depends(get_db)):
    # Buscar todas as notificações (usuário já tem permissão verificada)
    notificacoes = db.query(models.Notificacao).order_by(models.Notificacao.criadoEm.desc()).all()
    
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
def get_notificacao(notificacao_id: int, current_user: models.Usuario = Depends(has_permission("notificacoes.visualizar")), db: Session = Depends(get_db)):
    obj = db.query(models.Notificacao).filter(models.Notificacao.id == notificacao_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Notificação não encontrada")
    
    return obj

@app.post("/api/notificacoes", response_model=schemas.NotificacaoOut, status_code=201)
def create_notificacao(payload: schemas.NotificacaoCreate, current_user: models.Usuario = Depends(has_permission("notificacoes.criar")), db: Session = Depends(get_db)):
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
    
    # Enviar email de notificação
    try:
        # Determinar o tipo de notificação para o email
        email_type = "info"
        if "erro" in payload.tipo.lower() or "falha" in payload.tipo.lower():
            email_type = "error"
        elif "sucesso" in payload.tipo.lower() or "resolvido" in payload.tipo.lower():
            email_type = "success"
        elif "aviso" in payload.tipo.lower() or "alerta" in payload.tipo.lower():
            email_type = "warning"
        
        asyncio.create_task(send_notification_email(
            db=db,
            notification_title=payload.titulo,
            notification_message=payload.mensagem,
            notification_type=email_type,
            target_roles=payload.roles if payload.roles else None
        ))
    except Exception as e:
        print(f"Erro ao enviar email para notificação {obj.id}: {e}")
    
    return obj

@app.put("/api/notificacoes/{notificacao_id}", response_model=schemas.NotificacaoOut)
def update_notificacao(notificacao_id: int, payload: schemas.NotificacaoUpdate, current_user: models.Usuario = Depends(has_permission("notificacoes.editar")), db: Session = Depends(get_db)):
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
def delete_notificacao(notificacao_id: int, current_user: models.Usuario = Depends(has_permission("notificacoes.excluir")), db: Session = Depends(get_db)):
    obj = db.query(models.Notificacao).filter(models.Notificacao.id == notificacao_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Notificação não encontrada")
    db.delete(obj)
    db.commit()
    return None

# Endpoint para marcar uma notificação como lida
@app.post("/api/notificacoes/{notificacao_id}/marcar-lida", status_code=201)
def marcar_notificacao_lida(notificacao_id: int, current_user: models.Usuario = Depends(has_permission("notificacoes.visualizar")), db: Session = Depends(get_db)):
    # Verificar se a notificação existe e se o usuário tem permissão
    notificacao = db.query(models.Notificacao).filter(models.Notificacao.id == notificacao_id).first()
    if not notificacao:
        raise HTTPException(status_code=404, detail="Notificação não encontrada")
    
    # Permissão já verificada pela dependência has_permission
    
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
def marcar_todas_notificacoes_lidas(current_user: models.Usuario = Depends(has_permission("notificacoes.visualizar")), db: Session = Depends(get_db)):
    # Buscar todas as notificações do usuário
    notificacoes = db.query(models.Notificacao).all()
    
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
def verificar_acesso_almoxarifado(current_user: models.Usuario, categoria: str = None, acao: str = "visualizar"):
    # Recolher permissões do usuário
    user_permissions = [p.nome for funcao in getattr(current_user, "funcoes", []) for p in getattr(funcao, "permissoes", [])]

    # Verificar permissões específicas para cada ação
    if acao == "criar":
        if "almoxarifado.criar" in user_permissions:
            return True
        raise HTTPException(status_code=403, detail="Permissão necessária: almoxarifado.criar")
    
    elif acao == "editar":
        if "almoxarifado.editar" in user_permissions:
            return True
        raise HTTPException(status_code=403, detail="Permissão necessária: almoxarifado.editar")
    
    elif acao == "excluir":
        if "almoxarifado.excluir" in user_permissions:
            return True
        raise HTTPException(status_code=403, detail="Permissão necessária: almoxarifado.excluir")
    
    elif acao == "movimentar":
        if "almoxarifado.movimentar" in user_permissions:
            return True
        raise HTTPException(status_code=403, detail="Permissão necessária: almoxarifado.movimentar")

    # Visualização: permite com 'visualizar'
    if "almoxarifado.visualizar" in user_permissions:
        return True

    # Verificar se o usuário pertence aos departamentos autorizados (apenas para visualização)
    if not getattr(current_user, "departamento", None):
        raise HTTPException(status_code=403, detail="Usuário deve estar associado a um departamento")

    departamento_nome = current_user.departamento.nome.upper()

    # Serviços Gerais tem acesso APENAS a material de limpeza
    if "SERVIÇOS GERAIS" in departamento_nome or "SERVICOS GERAIS" in departamento_nome:
        # Se não especificou categoria ou é MATERIAL_LIMPEZA, permite acesso
        if categoria is None or categoria == "MATERIAL_LIMPEZA":
            return True
        # Se especificou MATERIAL_EXPEDIENTE, nega acesso
        if categoria == "MATERIAL_EXPEDIENTE":
            raise HTTPException(status_code=403, detail="Este departamento só tem acesso a materiais de limpeza.")
        return True

    # Outros departamentos (usuários comuns) têm acesso APENAS a materiais de expediente
    if categoria is None or categoria == "MATERIAL_EXPEDIENTE":
        return True

    # Se especificou MATERIAL_LIMPEZA para usuários comuns, nega acesso
    if categoria == "MATERIAL_LIMPEZA":
        raise HTTPException(status_code=403, detail="Este departamento só tem acesso a materiais de expediente.")

    return True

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
def list_pessoas(current_user: models.Usuario = Depends(has_permission("pessoas.visualizar")), db: Session = Depends(get_db)):
    return db.query(models.Pessoa).order_by(models.Pessoa.nome).all()

@app.get("/api/pessoas/{pessoa_id}", response_model=schemas.PessoaOut)
def get_pessoa(pessoa_id: int, current_user: models.Usuario = Depends(has_permission("pessoas.visualizar")), db: Session = Depends(get_db)):
    pessoa = db.query(models.Pessoa).filter(models.Pessoa.id == pessoa_id).first()
    if not pessoa:
        raise HTTPException(status_code=404, detail="Pessoa não encontrada")
    return pessoa

@app.post("/api/pessoas", response_model=schemas.PessoaOut)
def create_pessoa(pessoa: schemas.PessoaCreate, current_user: models.Usuario = Depends(has_permission("pessoas.criar")), db: Session = Depends(get_db)):
    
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
def update_pessoa(pessoa_id: int, pessoa: schemas.PessoaUpdate, current_user: models.Usuario = Depends(has_permission("pessoas.editar")), db: Session = Depends(get_db)):
    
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
def delete_pessoa(pessoa_id: int, current_user: models.Usuario = Depends(has_permission("pessoas.excluir")), db: Session = Depends(get_db)):
    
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
def conceder_acesso(pessoa_id: int, acesso_data: schemas.ConcederAcessoRequest, current_user: models.Usuario = Depends(has_permission("usuarios.criar")), db: Session = Depends(get_db)):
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

    # Validar se o departamento associado à pessoa existe (se houver)
    if pessoa.departamento_id is not None:
        dep_exists = db.query(models.Departamento.id).filter(models.Departamento.id == pessoa.departamento_id).first()
        if not dep_exists:
            raise HTTPException(status_code=400, detail="Departamento associado à pessoa não encontrado")
    
    # Verificar se todas as funções existem e estão ativas (deduplicando IDs)
    funcao_ids = list(set(acesso_data.funcao_ids))
    funcoes = db.query(models.Funcao).filter(
        models.Funcao.id.in_(funcao_ids),
        models.Funcao.ativo == True
    ).all()
    if len(funcoes) != len(funcao_ids):
        raise HTTPException(status_code=400, detail="Uma ou mais funções não foram encontradas ou estão inativas")
    
    try:
        # Criar usuário baseado na pessoa
        hashed_password = get_password_hash(acesso_data.senha)
        db_usuario = models.Usuario(
            nome=pessoa.nome,
            email=pessoa.email,
            senha=hashed_password,
            tipo="usuario",
            departamento_id=pessoa.departamento_id,
            pessoa_id=pessoa.id,
            ativo=True
        )
        
        db.add(db_usuario)
        db.commit()
        
        # Adicionar funções ao usuário
        for funcao_id in funcao_ids:
            usuario_funcao = models.UsuarioFuncao(usuario_id=db_usuario.id, funcao_id=funcao_id)
            db.add(usuario_funcao)
        
        # Atualizar o campo tem_acesso da pessoa
        pessoa.tem_acesso = True
        
        db.commit()
        db.refresh(db_usuario)
        return db_usuario
    except IntegrityError as e:
        db.rollback()
        logging.getLogger(__name__).error(f"IntegrityError ao conceder acesso para pessoa_id={pessoa_id}: {e}")
        err_str = str(getattr(e, "orig", e)).lower()
        msg = "Erro ao conceder acesso"
        if "unique" in err_str and "usuarios" in err_str and "email" in err_str:
            msg = "Já existe um usuário com este email"
        elif "foreign key" in err_str and "departamento" in err_str:
            msg = "Departamento associado à pessoa não existe"
        elif "usuario_funcoes" in err_str and ("foreign key" in err_str or "unique" in err_str):
            msg = "Erro ao atribuir funções ao usuário"
        raise HTTPException(status_code=400, detail=msg)

# ===== ENDPOINTS DE INVENTÁRIO - MARCAS =====

@app.get("/api/marcas", response_model=List[schemas.MarcaOut])
def list_marcas(
    ativo: Optional[bool] = True,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(models.Marca)
    if ativo is not None:
        query = query.filter(models.Marca.ativo == ativo)
    return query.order_by(models.Marca.nome).all()

@app.get("/api/marcas/{marca_id}", response_model=schemas.MarcaOut)
def get_marca(marca_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = db.query(models.Marca).filter(models.Marca.id == marca_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Marca não encontrada")
    return obj

@app.post("/api/marcas", response_model=schemas.MarcaOut, status_code=201)
def create_marca(
    payload: schemas.MarcaCreate,
    current_user: models.Usuario = Depends(has_permission("inventario.criar")),
    db: Session = Depends(get_db)
):
    try:
        obj = models.Marca(**payload.model_dump())
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj
    except sqlalchemy.exc.IntegrityError as e:
        db.rollback()
        if "marcas_nome_key" in str(e):
            raise HTTPException(status_code=400, detail="Já existe uma marca com este nome")
        else:
            raise HTTPException(status_code=400, detail="Erro de integridade dos dados")

@app.put("/api/marcas/{marca_id}", response_model=schemas.MarcaOut)
def update_marca(
    marca_id: int,
    payload: schemas.MarcaUpdate,
    current_user: models.Usuario = Depends(has_permission("inventario.editar")),
    db: Session = Depends(get_db)
):
    obj = db.query(models.Marca).filter(models.Marca.id == marca_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Marca não encontrada")
    
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    
    obj.atualizadoEm = datetime.utcnow()
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/marcas/{marca_id}", status_code=204)
def delete_marca(
    marca_id: int,
    current_user: models.Usuario = Depends(has_permission("inventario.excluir")),
    db: Session = Depends(get_db)
):
    obj = db.query(models.Marca).filter(models.Marca.id == marca_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Marca não encontrada")
    
    # Verificar se há modelos associados
    modelos_count = db.query(models.Modelo).filter(models.Modelo.marca_id == marca_id, models.Modelo.ativo == True).count()
    if modelos_count > 0:
        raise HTTPException(status_code=400, detail="Não é possível excluir marca que possui modelos ativos")
    
    # Soft delete
    obj.ativo = False
    obj.atualizadoEm = datetime.utcnow()
    db.add(obj)
    db.commit()

# ===== ENDPOINTS DE INVENTÁRIO - MODELOS =====

@app.get("/api/modelos", response_model=List[schemas.ModeloOut])
def list_modelos(
    marca_id: Optional[int] = None,
    ativo: Optional[bool] = True,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(models.Modelo)
    if marca_id:
        query = query.filter(models.Modelo.marca_id == marca_id)
    if ativo is not None:
        query = query.filter(models.Modelo.ativo == ativo)
    return query.order_by(models.Modelo.nome).all()

@app.get("/api/modelos/{modelo_id}", response_model=schemas.ModeloOut)
def get_modelo(modelo_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.Modelo).filter(models.Modelo.id == modelo_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Modelo não encontrado")
    return obj

@app.post("/api/modelos", response_model=schemas.ModeloOut, status_code=201)
def create_modelo(
    payload: schemas.ModeloCreate,
    current_user: models.Usuario = Depends(has_permission("inventario.criar")),
    db: Session = Depends(get_db)
):
    # Verificar se a marca existe
    marca = db.query(models.Marca).filter(models.Marca.id == payload.marca_id).first()
    if not marca:
        raise HTTPException(status_code=400, detail="Marca não encontrada")
    
    try:
        obj = models.Modelo(**payload.model_dump())
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj
    except sqlalchemy.exc.IntegrityError as e:
        db.rollback()
        raise HTTPException(status_code=400, detail="Erro de integridade dos dados")

@app.put("/api/modelos/{modelo_id}", response_model=schemas.ModeloOut)
def update_modelo(
    modelo_id: int,
    payload: schemas.ModeloUpdate,
    current_user: models.Usuario = Depends(has_permission("inventario.editar")),
    db: Session = Depends(get_db)
):
    obj = db.query(models.Modelo).filter(models.Modelo.id == modelo_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Modelo não encontrado")
    
    # Se marca_id está sendo alterado, verificar se a nova marca existe
    if payload.marca_id and payload.marca_id != obj.marca_id:
        marca = db.query(models.Marca).filter(models.Marca.id == payload.marca_id).first()
        if not marca:
            raise HTTPException(status_code=400, detail="Marca não encontrada")
    
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, field, value)
    
    obj.atualizadoEm = datetime.utcnow()
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/modelos/{modelo_id}", status_code=204)
def delete_modelo(
    modelo_id: int,
    current_user: models.Usuario = Depends(has_permission("inventario.excluir")),
    db: Session = Depends(get_db)
):
    obj = db.query(models.Modelo).filter(models.Modelo.id == modelo_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Modelo não encontrado")
    
    # Verificar se há equipamentos associados
    equipamentos_count = db.query(models.Equipamento).filter(models.Equipamento.modelo_id == modelo_id, models.Equipamento.ativo == True).count()
    if equipamentos_count > 0:
        raise HTTPException(status_code=400, detail="Não é possível excluir modelo que possui equipamentos ativos")
    
    # Soft delete
    obj.ativo = False
    obj.atualizadoEm = datetime.utcnow()
    db.add(obj)
    db.commit()

# ===== FUNÇÃO AUXILIAR PARA GERAÇÃO DE CÓDIGO DE PATRIMÔNIO =====

def gerar_codigo_patrimonio(tipo_equipamento: str, db: Session) -> str:
    """Gera código de patrimônio automático baseado no tipo do equipamento"""
    
    # Mapeamento de tipos para prefixos
    prefixos = {
        "DESKTOP": "DT",
        "NOTEBOOK": "NB",
        "MINI_PC": "MPC",
        "IMPRESSORA": "IMP",
        "MONITOR": "MON",
        "PROJETOR": "PRJ",
        "TELEFONE": "TEL",
        "ESTABILIZADOR": "EST",
        "NOBREAK": "NOB",
        "SWITCH": "SW",
        "MODEM": "MOD",       
        "ACCESS_POINT": "AP",
        "ROUTER": "RT",
        "SERVIDOR": "SRV",
        "OUTRO": "EQ"
    }
    
    prefixo = prefixos.get(tipo_equipamento, "EQ")
    
    # Buscar ou criar contador para este tipo
    contador = db.query(models.PatrimonioContador).filter(
        models.PatrimonioContador.tipo_equipamento == tipo_equipamento
    ).first()
    
    if not contador:
        # Criar novo contador
        contador = models.PatrimonioContador(
            tipo_equipamento=tipo_equipamento,
            prefixo=prefixo,
            contador_atual=1
        )
        db.add(contador)
    else:
        # Incrementar contador existente
        contador.contador_atual += 1
        contador.atualizadoEm = datetime.utcnow()
    
    # Gerar código com formato: PREFIXO + número com 4 dígitos
    codigo = f"{prefixo}{contador.contador_atual:04d}"
    
    db.commit()
    return codigo

# ===== ENDPOINTS DE INVENTÁRIO - EQUIPAMENTOS =====

# Endpoint de teste simples
@app.get("/api/test/equipamentos")
def test_equipamentos(
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(get_current_user)
):
    try:
        # Teste básico sem serialização
        count = db.query(models.Equipamento).filter(models.Equipamento.ativo == True).count()
        return {"message": "OK", "count": count}
    except Exception as e:
        return {"error": str(e)}

# Endpoint de teste simples
@app.get("/api/test-simple")
def test_simple():
    return {"status": "ok", "message": "Endpoint funcionando"}

# Endpoint de debug detalhado
@app.get("/api/debug/equipamentos")
def debug_equipamentos(
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(get_current_user)
):
    try:
        # Passo 1: Contar equipamentos
        count = db.query(models.Equipamento).filter(models.Equipamento.ativo == True).count()
        
        # Passo 2: Buscar primeiro equipamento
        first_eq = db.query(models.Equipamento).filter(models.Equipamento.ativo == True).first()
        if not first_eq:
            return {"step": "no_equipment", "count": count}
        
        # Passo 3: Tentar acessar campos básicos
        basic_data = {
            "id": first_eq.id,
            "nome": first_eq.nome,
            "tipo": first_eq.tipo
        }
        
        # Passo 4: Tentar acessar campos de data
        try:
            date_data = {
                "criadoEm": str(first_eq.criadoEm) if first_eq.criadoEm else None,
                "atualizadoEm": str(first_eq.atualizadoEm) if first_eq.atualizadoEm else None
            }
        except Exception as date_error:
            return {"step": "date_error", "error": str(date_error), "basic_data": basic_data}
        
        # Passo 5: Tentar acessar relacionamentos
        try:
            rel_data = {
                "marca": first_eq.marca,
                "modelo": first_eq.modelo
            }
        except Exception as rel_error:
            return {"step": "relationship_error", "error": str(rel_error), "basic_data": basic_data, "date_data": date_data}
        
        return {
            "step": "success",
            "count": count,
            "basic_data": basic_data,
            "date_data": date_data,
            "rel_data": rel_data
        }
        
    except Exception as e:
        return {"step": "general_error", "error": str(e), "type": type(e).__name__}

@app.get("/api/equipamentos", response_model=List[schemas.EquipamentoOut])
def list_equipamentos(
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Adiciona o filtro para retornar apenas equipamentos ativos
        query = db.query(models.Equipamento).filter(models.Equipamento.status != 'INATIVO').options(
            joinedload(models.Equipamento.modelo).joinedload(models.Modelo.marca)
        )
        
        equipamentos = query.order_by(models.Equipamento.nome).all()
        return equipamentos
        
    except Exception as e:
        print(f"Erro ao listar equipamentos: {e}")
        raise HTTPException(status_code=500, detail="Erro interno ao buscar equipamentos")

@app.get("/api/equipamentos/{equipamento_id}")
def get_equipamento(equipamento_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = db.query(models.Equipamento).filter(models.Equipamento.id == equipamento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Equipamento não encontrado")
    
    # Retornar dados manualmente para evitar problemas de serialização
    return {
        "id": obj.id,
        "nome": obj.nome,
        "descricao": obj.descricao,
        "tipo": obj.tipo,
        "modelo_id": obj.modelo_id,
        "numero_serie": obj.numero_serie,
        "patrimonio": obj.patrimonio,
        "status": obj.status,
        "localizacao": obj.localizacao,
        "departamento_id": obj.departamento_id,
        "usuario_responsavel_id": obj.usuario_responsavel_id,
        "data_aquisicao": obj.data_aquisicao.isoformat() if obj.data_aquisicao else None,
        "valor_aquisicao": obj.valor_aquisicao,
        "garantia_ate": obj.garantia_ate.isoformat() if obj.garantia_ate else None,
        "observacoes": obj.observacoes,
        "ativo": obj.ativo,
        "criadoEm": obj.criadoEm.isoformat() if obj.criadoEm else None,
        "atualizadoEm": obj.atualizadoEm.isoformat() if obj.atualizadoEm else None
    }

@app.post("/api/equipamentos", status_code=201)
def create_equipamento(
    payload: schemas.EquipamentoCreate,
    current_user: models.Usuario = Depends(has_permission("inventario.criar")),
    db: Session = Depends(get_db)
):
    try:
        # Validar modelo se fornecido
        if payload.modelo_id:
            modelo = db.query(models.Modelo).filter(models.Modelo.id == payload.modelo_id).first()
            if not modelo:
                raise HTTPException(status_code=400, detail="Modelo não encontrado")
        
        # Criar equipamento
        obj_data = payload.model_dump()
        obj = models.Equipamento(**obj_data)
        
        # Gerar código de patrimônio automaticamente
        obj.patrimonio = gerar_codigo_patrimonio(payload.tipo, db)
        
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj
    except sqlalchemy.exc.IntegrityError as e:
        db.rollback()
        if "numero_serie" in str(e):
            raise HTTPException(status_code=400, detail="Número de série já existe")
        elif "patrimonio" in str(e):
            raise HTTPException(status_code=400, detail="Código de patrimônio já existe")
        else:
            raise HTTPException(status_code=400, detail="Erro de integridade dos dados")
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erro interno do servidor: {str(e)}")

@app.put("/api/equipamentos/{equipamento_id}")
def update_equipamento(
    equipamento_id: int,
    payload: schemas.EquipamentoUpdate,
    current_user: models.Usuario = Depends(has_permission("inventario.editar")),
    db: Session = Depends(get_db)
):
    obj = db.query(models.Equipamento).filter(models.Equipamento.id == equipamento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Equipamento não encontrado")
    
    # Validar modelo se fornecido
    if payload.modelo_id:
        modelo = db.query(models.Modelo).filter(models.Modelo.id == payload.modelo_id).first()
        if not modelo:
            raise HTTPException(status_code=400, detail="Modelo não encontrado")
    
    # Aplicar atualizações
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(obj, field, value)
    
    obj.atualizadoEm = datetime.utcnow()
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

@app.delete("/api/equipamentos/{equipamento_id}", status_code=204)
def delete_equipamento(
    equipamento_id: int,
    current_user: models.Usuario = Depends(has_permission("inventario.excluir")),
    db: Session = Depends(get_db)
):
    obj = db.query(models.Equipamento).filter(models.Equipamento.id == equipamento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Equipamento não encontrado")
    
    # Soft delete - Altera o status para INATIVO em vez de usar a coluna 'ativo'
    obj.status = "INATIVO" 
    obj.atualizadoEm = datetime.utcnow()
    db.add(obj)
    db.commit()
    return None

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
def get_suprimento(suprimento_id: int, current_user: models.Usuario = Depends(get_current_user), db: Session = Depends(get_db)):
    obj = db.query(models.Suprimento).filter(models.Suprimento.id == suprimento_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Suprimento não encontrado")
    return obj

@app.post("/api/suprimentos", response_model=schemas.SuprimentoOut, status_code=201)
def create_suprimento(
    payload: schemas.SuprimentoCreate,
    current_user: models.Usuario = Depends(has_permission("almoxarifado.criar")),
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
    current_user: models.Usuario = Depends(has_permission("almoxarifado.editar")),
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
    current_user: models.Usuario = Depends(has_permission("almoxarifado.excluir")),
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
    current_user: models.Usuario = Depends(has_permission("almoxarifado.editar")),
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
    current_user: models.Usuario = Depends(has_permission("inventario.editar")),
    db: Session = Depends(get_db)
):
    # Verificar se o equipamento existe
    equipamento = db.query(models.Equipamento).filter(models.Equipamento.id == equipamento_id).first()
    if not equipamento:
        raise HTTPException(status_code=404, detail="Equipamento não encontrado")
    
    # Evitar passar equipamento_id duplicado (path param e no payload)
    manutencao_data = payload.model_dump(exclude={"equipamento_id"})
    manutencao = models.ManutencaoEquipamento(
        equipamento_id=equipamento_id,
        **manutencao_data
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
    current_user: models.Usuario = Depends(has_permission("relatorios.inventario")),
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
    current_user: models.Usuario = Depends(has_permission("relatorios.inventario")),
    db: Session = Depends(get_db)
):
    return db.query(models.Suprimento).filter(
        models.Suprimento.quantidade_atual <= models.Suprimento.quantidade_minima,
        models.Suprimento.ativo == True
    ).order_by(models.Suprimento.nome).all()

# ===== ENDPOINTS DE RELATÓRIOS DE CHAMADOS =====

@app.get("/api/relatorios/chamados/por-status")
def relatorio_chamados_por_status(
    current_user: models.Usuario = Depends(has_permission("relatorios.chamados")),
    db: Session = Depends(get_db)
):
    from sqlalchemy import func
    
    result = db.query(
        models.Chamado.status,
        func.count(models.Chamado.id).label('total')
    ).group_by(models.Chamado.status).all()
    
    return [{"status": r.status, "total": r.total} for r in result]

@app.get("/api/relatorios/chamados/evolucao")
def relatorio_chamados_evolucao(
    current_user: models.Usuario = Depends(has_permission("relatorios.chamados")),
    db: Session = Depends(get_db)
):
    from sqlalchemy import func, extract
    from datetime import datetime, timedelta
    
    # Últimos 12 meses
    end_date = datetime.now()
    start_date = end_date - timedelta(days=365)
    
    result = db.query(
        extract('year', models.Chamado.criadoEm).label('year'),
        extract('month', models.Chamado.criadoEm).label('month'),
        func.count(models.Chamado.id).label('tickets')
    ).filter(
        models.Chamado.criadoEm >= start_date
    ).group_by(
        extract('year', models.Chamado.criadoEm),
        extract('month', models.Chamado.criadoEm)
    ).order_by('year', 'month').all()
    
    return [{"month": f"{int(r.year)}-{int(r.month):02d}", "tickets": r.tickets} for r in result]

@app.get("/api/relatorios/chamados/performance-tecnico")
def relatorio_performance_tecnico(
    current_user: models.Usuario = Depends(has_permission("relatorios.chamados")),
    db: Session = Depends(get_db)
):
    from sqlalchemy import func, case
    
    # Buscar usuários que têm chamados atribuídos
    result = db.query(
        models.Usuario.nome.label('technician'),
        func.count(models.Chamado.id).label('total_tickets')
    ).join(
        models.Chamado, models.Chamado.atribuidoParaId == models.Usuario.id, isouter=True
    ).group_by(
        models.Usuario.id, models.Usuario.nome
    ).having(func.count(models.Chamado.id) > 0).all()
    
    # Simplificar para retornar apenas total de tickets por técnico
    return [{"technician": r.technician, "resolved": 0, "pending": r.total_tickets} for r in result]



# ===== ENDPOINTS DE RELATÓRIOS DE USUÁRIOS =====

@app.get("/api/relatorios/usuarios/chamados-por-departamento")
def relatorio_chamados_por_departamento(
    current_user: models.Usuario = Depends(has_permission("relatorios.usuarios")),
    db: Session = Depends(get_db)
):
    from sqlalchemy import func
    
    result = db.query(
        models.Departamento.nome.label('department'),
        func.count(models.Chamado.id).label('tickets')
    ).join(
        models.Usuario, models.Chamado.criadoPorId == models.Usuario.id
    ).join(
        models.Departamento, models.Usuario.departamento_id == models.Departamento.id
    ).group_by(
        models.Departamento.id, models.Departamento.nome
    ).all()
    
    return [{"department": r.department, "tickets": r.tickets} for r in result]

@app.get("/api/relatorios/usuarios/atividade")
def relatorio_atividade_usuarios(
    current_user: models.Usuario = Depends(has_permission("relatorios.usuarios")),
    db: Session = Depends(get_db)
):
    from sqlalchemy import func
    from datetime import datetime, timedelta
    
    # Últimos 30 dias
    end_date = datetime.now()
    start_date = end_date - timedelta(days=30)
    
    # Buscar usuários com atividade recente
    result = db.query(
        models.Usuario.nome.label('user'),
        func.count(models.Chamado.id).label('total_activity')
    ).join(
        models.Chamado, models.Chamado.criadoPorId == models.Usuario.id, isouter=True
    ).filter(
        (models.Chamado.criadoEm >= start_date) | (models.Chamado.criadoEm.is_(None))
    ).group_by(
        models.Usuario.id, models.Usuario.nome
    ).all()
    
    return [{"user": r.user, "created": r.total_activity, "assigned": 0} for r in result]

# ===== ENDPOINTS DE RELATÓRIOS DE ALMOXARIFADO =====

@app.get("/api/relatorios/almoxarifado/movimentacao-materiais")
def relatorio_movimentacao_materiais(
    current_user: models.Usuario = Depends(has_permission("relatorios.almoxarifado")),
    db: Session = Depends(get_db)
):
    # Retornar dados de exemplo para teste
    return [{
        "month": "2024-01",
        "entrada": 10,
        "saida": 5
    }]

@app.get("/api/relatorios/almoxarifado/estoque-baixo")
def relatorio_estoque_baixo(
    current_user: models.Usuario = Depends(has_permission("relatorios.almoxarifado")),
    db: Session = Depends(get_db)
):
    # Retornar dados de exemplo para teste
    return [{
        "material": "Material de exemplo",
        "quantity": 5,
        "unit": "UN",
        "min_stock": 10
    }]

# ===== ENDPOINTS DE ESTATÍSTICAS DE INVENTÁRIO =====

@app.get("/api/inventario/estatisticas/equipamentos")
def estatisticas_equipamentos(
    current_user: models.Usuario = Depends(has_permission("relatorios.inventario")),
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
    current_user: models.Usuario = Depends(has_permission("relatorios.inventario")),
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
    current_user: models.Usuario = Depends(has_permission("almoxarifado.criar")),
    db: Session = Depends(get_db)
):
    verificar_acesso_almoxarifado(current_user, payload.categoria, acao="criar")
    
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
    current_user: models.Usuario = Depends(has_permission("almoxarifado.editar")),
    db: Session = Depends(get_db)
):
    material = db.query(models.MaterialAlmoxarifado).filter(models.MaterialAlmoxarifado.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material não encontrado")
    
    verificar_acesso_almoxarifado(current_user, material.categoria, acao="editar")
    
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
    current_user: models.Usuario = Depends(has_permission("almoxarifado.excluir")),
    db: Session = Depends(get_db)
):
    material = db.query(models.MaterialAlmoxarifado).filter(models.MaterialAlmoxarifado.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material não encontrado")
    
    verificar_acesso_almoxarifado(current_user, material.categoria, acao="excluir")
    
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
    current_user: models.Usuario = Depends(has_permission("almoxarifado.editar")),
    db: Session = Depends(get_db)
):
    material = db.query(models.MaterialAlmoxarifado).filter(
        models.MaterialAlmoxarifado.id == payload.material_id
    ).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material não encontrado")
    
    verificar_acesso_almoxarifado(current_user, material.categoria, acao="movimentar")
    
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
    current_user: models.Usuario = Depends(has_permission("relatorios.almoxarifado")),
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

# ===== ENDPOINTS DE REQUISIÇÕES DE ALMOXARIFADO =====

@app.post("/api/requisicoes", response_model=schemas.RequisicaoOut, status_code=201)
def create_requisicao(
    payload: schemas.RequisicaoCreate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verificar se o departamento existe
    departamento = db.query(models.Departamento).filter(
        models.Departamento.id == payload.departamento_id
    ).first()
    if not departamento:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")
    
    # Verificar se todos os materiais existem e estão ativos
    for item in payload.itens:
        material = db.query(models.MaterialAlmoxarifado).filter(
            models.MaterialAlmoxarifado.id == item.material_id,
            models.MaterialAlmoxarifado.ativo == True
        ).first()
        if not material:
            raise HTTPException(status_code=404, detail=f"Material com ID {item.material_id} não encontrado")
    
    # Criar requisição
    requisicao = models.Requisicao(
        solicitante_id=current_user.id,
        departamento_id=payload.departamento_id,
        justificativa=payload.justificativa,
        status=models.StatusRequisicaoEnum.PENDENTE
    )
    
    db.add(requisicao)
    db.flush()  # Para obter o ID da requisição
    
    # Criar itens da requisição
    for item_data in payload.itens:
        item = models.RequisicaoItem(
            requisicao_id=requisicao.id,
            material_id=item_data.material_id,
            quantidade_solicitada=item_data.quantidade_solicitada
        )
        db.add(item)
    
    db.commit()
    db.refresh(requisicao)
    
    return requisicao

@app.get("/api/requisicoes", response_model=List[schemas.RequisicaoOut])
def list_requisicoes(
    status: Optional[str] = None,
    departamento_id: Optional[int] = None,
    limit: int = 100,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(models.Requisicao)
    
    # Filtros opcionais
    if status:
        query = query.filter(models.Requisicao.status == status)
    
    if departamento_id:
        query = query.filter(models.Requisicao.departamento_id == departamento_id)
    
    # Verificar se tem permissão para ver todas as requisições
    user_permissions = [p.nome for funcao in current_user.funcoes for p in funcao.permissoes]
    if "requisicoes.gerenciar" not in user_permissions:
        # Se não tem permissão de gerenciar, mostrar apenas requisições do próprio departamento ou próprias requisições
        query = query.filter(
            or_(
                models.Requisicao.solicitante_id == current_user.id,
                models.Requisicao.departamento_id == current_user.departamento_id
            )
        )
    
    return query.order_by(models.Requisicao.criadoEm.desc()).limit(limit).all()

@app.get("/api/requisicoes/material", response_model=List[schemas.RequisicaoOut])
def list_requisicoes_material(
    status: Optional[str] = None,
    departamento_id: Optional[int] = None,
    limit: int = 100,
    current_user: models.Usuario = Depends(has_permission("requisicoes.visualizar")),
    db: Session = Depends(get_db)
):
    """Listar requisições de material de expediente/limpeza"""
    query = db.query(models.Requisicao).filter(
        models.Requisicao.tipo == models.TipoRequisicaoEnum.MATERIAL_EXPEDIENTE_LIMPEZA
    )
    
    if status:
        query = query.filter(models.Requisicao.status == status)
    
    if departamento_id:
        query = query.filter(models.Requisicao.departamento_id == departamento_id)
    
    # Verificar permissões - usuários comuns só veem suas próprias requisições
    user_permissions = [p.nome for funcao in current_user.funcoes for p in funcao.permissoes]
    if "requisicoes.gerenciar" not in user_permissions:
        query = query.filter(models.Requisicao.solicitante_id == current_user.id)
    
    requisicoes = query.order_by(models.Requisicao.criadoEm.desc()).limit(limit).all()
    return requisicoes

@app.get("/api/requisicoes/compras", response_model=List[schemas.RequisicaoOut])
def list_requisicoes_compras(
    status: Optional[str] = None,
    departamento_id: Optional[int] = None,
    limit: int = 100,
    current_user: models.Usuario = Depends(has_permission("requisicoes_compras.visualizar")),
    db: Session = Depends(get_db)
):
    """Listar requisições de compras"""
    query = db.query(models.Requisicao).filter(
        models.Requisicao.tipo == models.TipoRequisicaoEnum.COMPRAS
    )
    
    if status:
        query = query.filter(models.Requisicao.status == status)
    
    if departamento_id:
        query = query.filter(models.Requisicao.departamento_id == departamento_id)
    
    # Verificar permissões - apenas usuários com permissão específica podem ver requisições de compras
    user_permissions = [p.nome for funcao in current_user.funcoes for p in funcao.permissoes]
    if "requisicoes_compras.receber" not in user_permissions and "requisicoes_compras.gerenciar" not in user_permissions:
        # Usuários comuns só veem suas próprias requisições de compras
        query = query.filter(models.Requisicao.solicitante_id == current_user.id)
    
    requisicoes = query.order_by(models.Requisicao.criadoEm.desc()).limit(limit).all()
    return requisicoes

@app.get("/api/requisicoes/{requisicao_id}", response_model=schemas.RequisicaoOut)
def get_requisicao(
    requisicao_id: int,
    current_user: models.Usuario = Depends(has_permission("requisicoes.visualizar")),
    db: Session = Depends(get_db)
):
    requisicao = db.query(models.Requisicao).filter(
        models.Requisicao.id == requisicao_id
    ).first()
    
    if not requisicao:
        raise HTTPException(status_code=404, detail="Requisição não encontrada")
    
    return requisicao

@app.put("/api/requisicoes/{requisicao_id}", response_model=schemas.RequisicaoOut)
def update_requisicao(
    requisicao_id: int,
    payload: schemas.RequisicaoUpdate,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    requisicao = db.query(models.Requisicao).filter(
        models.Requisicao.id == requisicao_id
    ).first()
    
    if not requisicao:
        raise HTTPException(status_code=404, detail="Requisição não encontrada")
    
    # Verificar se pode editar (apenas solicitante e apenas se estiver pendente)
    if (requisicao.solicitante_id != current_user.id or 
        requisicao.status != models.StatusRequisicaoEnum.PENDENTE):
        raise HTTPException(status_code=403, detail="Não é possível editar esta requisição")
    
    # Atualizar campos
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(requisicao, field, value)
    
    requisicao.atualizadoEm = datetime.utcnow()
    
    db.commit()
    db.refresh(requisicao)
    
    return requisicao

@app.put("/api/requisicoes/{requisicao_id}/aprovar", response_model=schemas.RequisicaoOut)
def aprovar_requisicao(
    requisicao_id: int,
    current_user: models.Usuario = Depends(has_permission("requisicoes.aprovar")),
    db: Session = Depends(get_db)
):
    
    requisicao = db.query(models.Requisicao).filter(
        models.Requisicao.id == requisicao_id
    ).first()
    
    if not requisicao:
        raise HTTPException(status_code=404, detail="Requisição não encontrada")
    
    if requisicao.status != models.StatusRequisicaoEnum.PENDENTE:
        raise HTTPException(status_code=400, detail="Apenas requisições pendentes podem ser aprovadas")
    
    # Verificar se há estoque suficiente para todos os itens
    for item in requisicao.itens:
        material = db.query(models.MaterialAlmoxarifado).filter(
            models.MaterialAlmoxarifado.id == item.material_id
        ).first()
        
        if material.quantidade_atual < item.quantidade_solicitada:
            raise HTTPException(
                status_code=400, 
                detail=f"Estoque insuficiente para {material.nome}. Disponível: {material.quantidade_atual}, Solicitado: {item.quantidade_solicitada}"
            )
    
    # Aprovar requisição
    requisicao.status = models.StatusRequisicaoEnum.APROVADA
    requisicao.aprovador_id = current_user.id
    requisicao.atualizadoEm = datetime.utcnow()
    
    db.commit()
    db.refresh(requisicao)
    
    return requisicao

@app.put("/api/requisicoes/{requisicao_id}/rejeitar", response_model=schemas.RequisicaoOut)
def rejeitar_requisicao(
    requisicao_id: int,
    motivo_rejeicao: str,
    current_user: models.Usuario = Depends(has_permission("requisicoes.gerenciar")),
    db: Session = Depends(get_db)
):
    # Verificar se tem permissão para rejeitar
    
    requisicao = db.query(models.Requisicao).filter(
        models.Requisicao.id == requisicao_id
    ).first()
    
    if not requisicao:
        raise HTTPException(status_code=404, detail="Requisição não encontrada")
    
    if requisicao.status != models.StatusRequisicaoEnum.PENDENTE:
        raise HTTPException(status_code=400, detail="Apenas requisições pendentes podem ser rejeitadas")
    
    # Rejeitar requisição
    requisicao.status = models.StatusRequisicaoEnum.REJEITADA
    requisicao.aprovador_id = current_user.id
    requisicao.motivo_rejeicao = motivo_rejeicao
    requisicao.atualizadoEm = datetime.utcnow()
    
    db.commit()
    db.refresh(requisicao)
    
    return requisicao

@app.put("/api/requisicoes/{requisicao_id}/atender", response_model=schemas.RequisicaoOut)
def atender_requisicao(
    requisicao_id: int,
    current_user: models.Usuario = Depends(has_permission("requisicoes.gerenciar")),
    db: Session = Depends(get_db)
):
    # Verificar se tem permissão para atender
    
    requisicao = db.query(models.Requisicao).filter(
        models.Requisicao.id == requisicao_id
    ).first()
    
    if not requisicao:
        raise HTTPException(status_code=404, detail="Requisição não encontrada")
    
    if requisicao.status != models.StatusRequisicaoEnum.APROVADA:
        raise HTTPException(status_code=400, detail="Apenas requisições aprovadas podem ser atendidas")
    
    # Processar cada item da requisição
    for item in requisicao.itens:
        material = db.query(models.MaterialAlmoxarifado).filter(
            models.MaterialAlmoxarifado.id == item.material_id
        ).first()
        
        # Verificar estoque novamente
        if material.quantidade_atual < item.quantidade_solicitada:
            raise HTTPException(
                status_code=400, 
                detail=f"Estoque insuficiente para {material.nome}. Disponível: {material.quantidade_atual}, Solicitado: {item.quantidade_solicitada}"
            )
        
        # Criar movimentação de saída
        movimentacao = models.MovimentacaoAlmoxarifado(
            material_id=material.id,
            tipo=models.TipoMovimentacaoEnum.SAIDA,
            quantidade=item.quantidade_solicitada,
            quantidade_anterior=material.quantidade_atual,
            quantidade_atual=material.quantidade_atual - item.quantidade_solicitada,
            motivo=f"Atendimento da requisição #{requisicao.id}",
            observacoes=f"Solicitante: {requisicao.solicitante.nome}, Departamento: {requisicao.departamento.nome}",
            usuario_id=current_user.id
        )
        
        # Atualizar estoque
        material.quantidade_atual -= item.quantidade_solicitada
        
        db.add(movimentacao)
    
    # Marcar requisição como concluída
    requisicao.status = models.StatusRequisicaoEnum.CONCLUIDA
    requisicao.atualizadoEm = datetime.utcnow()
    
    db.commit()
    db.refresh(requisicao)
    
    return requisicao

@app.put("/api/requisicoes/{requisicao_id}/cancelar", response_model=schemas.RequisicaoOut)
def cancelar_requisicao(
    requisicao_id: int,
    current_user: models.Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    requisicao = db.query(models.Requisicao).filter(
        models.Requisicao.id == requisicao_id
    ).first()
    
    if not requisicao:
        raise HTTPException(status_code=404, detail="Requisição não encontrada")
    
    # Verificar se pode cancelar (solicitante ou usuário com permissão de gerenciar)
    user_permissions = [p.nome for funcao in current_user.funcoes for p in funcao.permissoes]
    if (requisicao.solicitante_id != current_user.id and "requisicoes.gerenciar" not in user_permissions):
        raise HTTPException(status_code=403, detail="Apenas o solicitante ou usuário com permissão pode cancelar")
    
    if requisicao.status not in [models.StatusRequisicaoEnum.PENDENTE, models.StatusRequisicaoEnum.APROVADA]:
        raise HTTPException(status_code=400, detail="Apenas requisições pendentes ou aprovadas podem ser canceladas")
    
    # Cancelar requisição
    requisicao.status = models.StatusRequisicaoEnum.CANCELADA
    requisicao.atualizadoEm = datetime.utcnow()
    
    db.commit()
    db.refresh(requisicao)
    
    return requisicao

# ===== ENDPOINTS ESPECÍFICOS PARA TIPOS DE REQUISIÇÕES =====

@app.post("/api/requisicoes/material", response_model=schemas.RequisicaoOut, status_code=201)
def create_requisicao_material(
    payload: schemas.RequisicaoMaterialCreate,
    current_user: models.Usuario = Depends(has_permission("requisicoes.criar")),
    db: Session = Depends(get_db)
):
    """Criar requisição de material de expediente/limpeza"""
    # Verificar se o departamento existe
    departamento = db.query(models.Departamento).filter(
        models.Departamento.id == payload.departamento_id
    ).first()
    if not departamento:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")
    
    # Verificar se todos os materiais existem e estão ativos
    for item in payload.itens:
        material = db.query(models.MaterialAlmoxarifado).filter(
            models.MaterialAlmoxarifado.id == item.material_id,
            models.MaterialAlmoxarifado.ativo == True
        ).first()
        if not material:
            raise HTTPException(status_code=404, detail=f"Material com ID {item.material_id} não encontrado")
    
    # Criar requisição
    requisicao = models.Requisicao(
        solicitante_id=current_user.id,
        departamento_id=payload.departamento_id,
        tipo=models.TipoRequisicaoEnum.MATERIAL_EXPEDIENTE_LIMPEZA,
        justificativa=payload.justificativa,
        status=models.StatusRequisicaoEnum.PENDENTE
    )
    
    db.add(requisicao)
    db.flush()  # Para obter o ID da requisição
    
    # Criar itens da requisição
    for item_data in payload.itens:
        item = models.RequisicaoItem(
            requisicao_id=requisicao.id,
            material_id=item_data.material_id,
            quantidade_solicitada=item_data.quantidade_solicitada
        )
        db.add(item)
    
    db.commit()
    db.refresh(requisicao)
    
    return requisicao

@app.post("/api/requisicoes/compras", response_model=schemas.RequisicaoOut, status_code=201)
def create_requisicao_compras(
    payload: schemas.RequisicaoComprasCreate,
    current_user: models.Usuario = Depends(has_permission("requisicoes_compras.criar")),
    db: Session = Depends(get_db)
):
    """Criar requisição de compras"""
    # Verificar se o departamento existe
    departamento = db.query(models.Departamento).filter(
        models.Departamento.id == payload.departamento_id
    ).first()
    if not departamento:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")
    
    # Criar requisição de compras
    requisicao = models.Requisicao(
        solicitante_id=current_user.id,
        departamento_id=payload.departamento_id,
        tipo=models.TipoRequisicaoEnum.COMPRAS,
        justificativa=payload.justificativa,
        descricao_materiais=payload.descricao_materiais,
        justificativa_compra=payload.justificativa_compra,
        valor_estimado=payload.valor_estimado,
        urgencia=payload.urgencia,
        status=models.StatusRequisicaoEnum.PENDENTE
    )
    
    db.add(requisicao)
    db.commit()
    db.refresh(requisicao)
    
    return requisicao

# ==================== ENDPOINTS DE AVISOS ====================

@app.get("/api/avisos", response_model=List[schemas.AvisoOut])
def listar_avisos(
    skip: int = 0,
    limit: int = 100,
    ativo: Optional[bool] = True,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(has_permission("avisos.visualizar"))
):
    """Listar avisos com paginação e filtros"""
    query = db.query(models.Aviso).options(joinedload(models.Aviso.autor))
    
    if ativo is not None:
        query = query.filter(models.Aviso.ativo == ativo)
    
    # Ordenar por fixados primeiro, depois por data de criação (mais recentes primeiro)
    query = query.order_by(models.Aviso.fixado.desc(), models.Aviso.criadoEm.desc())
    
    avisos = query.offset(skip).limit(limit).all()
    return avisos

@app.get("/api/avisos/{aviso_id}", response_model=schemas.AvisoOut)
def obter_aviso(
    aviso_id: int,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(has_permission("avisos.visualizar"))
):
    """Obter um aviso específico e incrementar visualizações"""
    aviso = db.query(models.Aviso).options(joinedload(models.Aviso.autor)).filter(
        models.Aviso.id == aviso_id,
        models.Aviso.ativo == True
    ).first()
    
    if not aviso:
        raise HTTPException(status_code=404, detail="Aviso não encontrado")
    
    # Incrementar visualizações
    aviso.visualizacoes += 1
    db.commit()
    db.refresh(aviso)
    
    return aviso

@app.post("/api/avisos", response_model=schemas.AvisoOut, status_code=201)
def criar_aviso(
    payload: schemas.AvisoCreate,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(has_permission("avisos.criar"))
):
    """Criar um novo aviso"""
    
    aviso = models.Aviso(
        titulo=payload.titulo,
        conteudo=payload.conteudo,
        prioridade=payload.prioridade,
        fixado=payload.fixado,
        autor_id=current_user.id
    )
    
    db.add(aviso)
    db.commit()
    db.refresh(aviso)
    
    # Carregar o autor para retornar
    aviso = db.query(models.Aviso).options(joinedload(models.Aviso.autor)).filter(
        models.Aviso.id == aviso.id
    ).first()
    
    return aviso

@app.put("/api/avisos/{aviso_id}", response_model=schemas.AvisoOut)
def atualizar_aviso(
    aviso_id: int,
    payload: schemas.AvisoUpdate,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(get_current_user)
):
    """Atualizar um aviso existente"""
    aviso = db.query(models.Aviso).filter(models.Aviso.id == aviso_id).first()
    
    if not aviso:
        raise HTTPException(status_code=404, detail="Aviso não encontrado")
    
    # Verificar permissões: usuário pode editar seus próprios avisos OU tem permissão de gerenciar todos os avisos
    can_edit_own = aviso.autor_id == current_user.id and "avisos.editar" in current_user.permissoes
    can_manage_all = "avisos.gerenciar" in current_user.permissoes
    
    if not (can_edit_own or can_manage_all):
        raise HTTPException(status_code=403, detail="Sem permissão para editar este aviso")
    
    # Atualizar campos fornecidos
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(aviso, field, value)
    
    db.commit()
    db.refresh(aviso)
    
    # Carregar o autor para retornar
    aviso = db.query(models.Aviso).options(joinedload(models.Aviso.autor)).filter(
        models.Aviso.id == aviso.id
    ).first()
    
    return aviso

@app.delete("/api/avisos/{aviso_id}", status_code=204)
def deletar_aviso(
    aviso_id: int,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(get_current_user)
):
    """Deletar (desativar) um aviso"""
    aviso = db.query(models.Aviso).filter(models.Aviso.id == aviso_id).first()
    
    if not aviso:
        raise HTTPException(status_code=404, detail="Aviso não encontrado")
    
    # Verificar permissões: usuário pode excluir seus próprios avisos OU tem permissão de gerenciar todos os avisos
    can_delete_own = aviso.autor_id == current_user.id and "avisos.excluir" in current_user.permissoes
    can_manage_all = "avisos.gerenciar" in current_user.permissoes
    
    if not (can_delete_own or can_manage_all):
        raise HTTPException(status_code=403, detail="Sem permissão para deletar este aviso")
    
    # Soft delete - marcar como inativo
    aviso.ativo = False
    db.commit()
    
    return None

# ===== ENDPOINTS DE PORTARIA =====

@app.post("/api/portaria/check-in", response_model=schemas.VisitaOut)
def check_in(
    payload: schemas.VisitaCheckIn,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(get_current_user)
):
    """Registrar entrada de uma pessoa (visitante ou prestador de serviço)"""
    
    # 1. Procurar pessoa existente pelo documento
    pessoa = None
    if payload.documento:
        pessoa = db.query(models.Pessoa).filter(
            models.Pessoa.documento == payload.documento
        ).first()
    
    # 2. Se não encontrou, criar nova pessoa
    if not pessoa:
        # Gerar email único se não fornecido
        email = payload.email
        if not email:
            # Gerar email temporário baseado no documento ou timestamp
            import time
            email_base = payload.documento.replace(" ", "").replace(".", "").replace("-", "") if payload.documento else str(int(time.time()))
            email = f"visitante_{email_base}@temp.local"
        
        pessoa = models.Pessoa(
            nome=payload.nome,
            email=email,
            tipo=payload.tipo or "VISITANTE",
            documento=payload.documento,
            empresa=payload.empresa,
            tipo_servico=payload.tipo_servico,
            telefone=payload.telefone,
            departamento_id=payload.departamento_id,
            ativo=True
        )
        db.add(pessoa)
        db.commit()
        db.refresh(pessoa)
    
    # 3. Criar registro de visita
    visita = models.Visita(
        pessoa_id=pessoa.id,
        motivo=payload.motivo,
        observacoes=payload.observacoes
    )
    db.add(visita)
    db.commit()
    db.refresh(visita)
    
    # Carregar o departamento da pessoa para retornar completo
    from sqlalchemy.orm import joinedload
    visita_completa = db.query(models.Visita).options(
        joinedload(models.Visita.pessoa).joinedload(models.Pessoa.departamento)
    ).filter(models.Visita.id == visita.id).first()
    
    return visita_completa

@app.put("/api/portaria/check-out/{visita_id}", response_model=schemas.VisitaOut)
def check_out(
    visita_id: int,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(get_current_user)
):
    """Registrar saída de uma visita"""
    
    visita = db.query(models.Visita).filter(models.Visita.id == visita_id).first()
    if not visita:
        raise HTTPException(status_code=404, detail="Visita não encontrada")
    
    if visita.data_hora_saida:
        raise HTTPException(status_code=400, detail="Esta visita já foi finalizada")
    
    # Registrar hora de saída
    from datetime import datetime
    visita.data_hora_saida = datetime.now()
    db.commit()
    db.refresh(visita)
    
    # Carregar o departamento da pessoa para retornar completo
    from sqlalchemy.orm import joinedload
    visita_completa = db.query(models.Visita).options(
        joinedload(models.Visita.pessoa).joinedload(models.Pessoa.departamento)
    ).filter(models.Visita.id == visita.id).first()
    
    return visita_completa

@app.get("/api/portaria/visitas/ativas", response_model=List[schemas.VisitaOut])
def list_visitas_ativas(
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(get_current_user)
):
    """Listar todas as visitas ativas (sem saída registrada)"""
    from sqlalchemy.orm import joinedload
    
    visitas = db.query(models.Visita).options(
        joinedload(models.Visita.pessoa).joinedload(models.Pessoa.departamento)
    ).filter(
        models.Visita.data_hora_saida == None
    ).order_by(models.Visita.data_hora_entrada.desc()).all()
    
    return visitas

@app.get("/api/portaria/visitas/historico", response_model=List[schemas.VisitaOut])
def list_historico_visitas(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(get_current_user)
):
    """Listar histórico de visitas finalizadas"""
    from sqlalchemy.orm import joinedload
    
    visitas = db.query(models.Visita).options(
        joinedload(models.Visita.pessoa).joinedload(models.Pessoa.departamento)
    ).filter(
        models.Visita.data_hora_saida != None
    ).order_by(models.Visita.data_hora_saida.desc()).offset(skip).limit(limit).all()
    
    return visitas

@app.get("/api/portaria/pessoas/buscar")
def buscar_pessoa(
    documento: Optional[str] = None,
    nome: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.Usuario = Depends(get_current_user)
):
    """Buscar pessoa por documento ou nome"""
    
    query = db.query(models.Pessoa)
    
    if documento:
        query = query.filter(models.Pessoa.documento.ilike(f"%{documento}%"))
    
    if nome:
        query = query.filter(models.Pessoa.nome.ilike(f"%{nome}%"))
    
    pessoas = query.limit(10).all()
    
    return pessoas

# Forçando reload