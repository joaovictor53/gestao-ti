from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime

# Schemas para Autenticação
class LoginRequest(BaseModel):
    email: EmailStr
    senha: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: 'UsuarioOut'

class TokenData(BaseModel):
    email: Optional[str] = None

# Schemas para Departamento
class DepartamentoBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    descricao: Optional[str] = None
    ativo: Optional[bool] = Field(default=True)

class DepartamentoCreate(DepartamentoBase):
    pass

class DepartamentoUpdate(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=2, max_length=100)
    descricao: Optional[str] = None
    ativo: Optional[bool] = None

class DepartamentoOut(DepartamentoBase):
    id: int
    criadoEm: datetime
    atualizadoEm: Optional[datetime]

    class Config:
        from_attributes = True

# Schemas para Usuario
class UsuarioBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    email: EmailStr
    ativo: Optional[bool] = Field(default=True)
    departamento_id: Optional[int] = None
    tipo: Optional[str] = Field(default="usuario")

class UsuarioCreate(UsuarioBase):
    senha: str = Field(min_length=6, max_length=100)

class UsuarioUpdate(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    ativo: Optional[bool] = None
    departamento_id: Optional[int] = None

class UsuarioOut(BaseModel):
    id: int
    nome: str
    email: EmailStr
    ativo: Optional[bool]
    departamento_id: Optional[int]
    pessoa_id: Optional[int]
    tipo: Optional[str]
    criadoEm: datetime
    atualizadoEm: Optional[datetime]
    departamento: Optional[DepartamentoOut] = None

    class Config:
        from_attributes = True

# Schemas para Pessoa
class PessoaBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    email: EmailStr
    tipo: str = Field(default="COLABORADOR")  # COLABORADOR, VISITANTE, PRESTADOR_SERVICO, TERCEIRO
    documento: Optional[str] = Field(default=None, max_length=50)
    empresa: Optional[str] = Field(default=None, max_length=200)
    departamento_id: Optional[int] = None
    ativo: Optional[bool] = Field(default=True)

class PessoaCreate(PessoaBase):
    pass

class PessoaUpdate(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    tipo: Optional[str] = None
    documento: Optional[str] = Field(default=None, max_length=50)
    empresa: Optional[str] = Field(default=None, max_length=200)
    departamento_id: Optional[int] = None
    ativo: Optional[bool] = None

class PessoaOut(PessoaBase):
    id: int
    criadoEm: datetime
    atualizadoEm: Optional[datetime]
    departamento: Optional[DepartamentoOut] = None
    usuario: Optional[UsuarioOut] = None

    class Config:
        from_attributes = True

# Schema para conceder acesso (transformar pessoa em usuário)
class ConcederAcessoRequest(BaseModel):
    tipo: str = Field(description="admin, tecnico, usuario, rh, servicos_gerais")
    senha: str = Field(min_length=6, max_length=100)

# Schemas para Comentários
class ChamadoComentarioBase(BaseModel):
    conteudo: str = Field(min_length=1)
    interno: Optional[str] = Field(default="false")

class ChamadoComentarioCreate(ChamadoComentarioBase):
    chamado_id: int
    usuario_id: int

class ChamadoComentarioUpdate(BaseModel):
    conteudo: Optional[str] = Field(default=None, min_length=1)
    interno: Optional[str] = None

class ChamadoComentarioOut(ChamadoComentarioBase):
    id: int
    chamado_id: int
    usuario_id: int
    criadoEm: datetime
    atualizadoEm: Optional[datetime]
    usuario: Optional[UsuarioOut] = None

    class Config:
        from_attributes = True

# Schemas para Chamado (expandidos)
class ChamadoBase(BaseModel):
    titulo: str = Field(min_length=3)
    descricao: str = Field(min_length=3)
    status: Optional[str] = Field(default="ABERTO")
    prioridade: Optional[str] = Field(default="MEDIA")

class ChamadoCreate(ChamadoBase):
    criadoPorId: Optional[int] = None
    atribuidoParaId: Optional[int] = None
    departamento_id: Optional[int] = None

class ChamadoUpdate(BaseModel):
    titulo: Optional[str] = Field(default=None, min_length=3)
    descricao: Optional[str] = Field(default=None, min_length=3)
    status: Optional[str] = None
    prioridade: Optional[str] = None
    atribuidoParaId: Optional[int] = None
    departamento_id: Optional[int] = None

class ChamadoOut(ChamadoBase):
    id: int
    criadoPorId: Optional[int] = None
    atribuidoParaId: Optional[int] = None
    departamento_id: Optional[int] = None
    criadoEm: datetime
    atualizadoEm: Optional[datetime]
    resolvidoEm: Optional[datetime] = None
    
    # Relacionamentos (opcionais)
    criado_por: Optional[UsuarioOut] = None
    atribuido_para: Optional[UsuarioOut] = None
    departamento: Optional[DepartamentoOut] = None
    comentarios: List["ChamadoComentarioOut"] = []

    class Config:
        from_attributes = True

# Schemas para Notificação
class NotificacaoBase(BaseModel):
    titulo: str = Field(min_length=1, max_length=200)
    mensagem: str = Field(min_length=1)
    tipo: str = Field(min_length=1, max_length=50)
    roles: List[str] = Field(description="Lista de roles que devem receber a notificação")

class NotificacaoCreate(NotificacaoBase):
    chamado_id: Optional[int] = None

class NotificacaoUpdate(BaseModel):
    titulo: Optional[str] = Field(default=None, min_length=1, max_length=200)
    mensagem: Optional[str] = Field(default=None, min_length=1)
    roles: Optional[List[str]] = None

class NotificacaoOut(NotificacaoBase):
    id: int
    chamado_id: Optional[int] = None
    criadoEm: datetime
    chamado: Optional["ChamadoOut"] = None

    class Config:
        from_attributes = True

# Schema para controle de leitura de notificações
class NotificacaoLeituraCreate(BaseModel):
    notificacao_id: int
    usuario_id: int

class NotificacaoLeituraOut(BaseModel):
    id: int
    notificacao_id: int
    usuario_id: int
    lida_em: datetime

    class Config:
        from_attributes = True

# Schema para notificações com status de leitura do usuário
class NotificacaoComLeitura(NotificacaoOut):
    lida: bool = Field(description="Se a notificação foi lida pelo usuário atual")
    lida_em: Optional[datetime] = Field(description="Quando foi lida pelo usuário atual")

# Schemas para Almoxarifado
class MaterialAlmoxarifadoBase(BaseModel):
    nome: str = Field(min_length=2, max_length=200)
    descricao: Optional[str] = None
    categoria: str = Field(description="MATERIAL_EXPEDIENTE ou MATERIAL_LIMPEZA")
    unidade_medida: str = Field(min_length=1, max_length=20)
    quantidade_minima: int = Field(ge=0, default=0)
    valor_unitario: Optional[str] = None
    codigo_interno: Optional[str] = Field(default=None, max_length=50)
    ativo: Optional[bool] = Field(default=True)

class MaterialAlmoxarifadoCreate(MaterialAlmoxarifadoBase):
    quantidade_atual: int = Field(ge=0, default=0)

class MaterialAlmoxarifadoUpdate(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=2, max_length=200)
    descricao: Optional[str] = None
    unidade_medida: Optional[str] = Field(default=None, min_length=1, max_length=20)
    quantidade_minima: Optional[int] = Field(default=None, ge=0)
    valor_unitario: Optional[str] = None
    codigo_interno: Optional[str] = Field(default=None, max_length=50)
    ativo: Optional[bool] = None

class MaterialAlmoxarifadoOut(MaterialAlmoxarifadoBase):
    id: int
    quantidade_atual: int
    criadoEm: datetime
    atualizadoEm: Optional[datetime]

    class Config:
        from_attributes = True

class MovimentacaoAlmoxarifadoBase(BaseModel):
    tipo: str = Field(description="ENTRADA, SAIDA ou AJUSTE")
    quantidade: int = Field(gt=0)
    motivo: Optional[str] = None
    observacoes: Optional[str] = None

class MovimentacaoAlmoxarifadoCreate(MovimentacaoAlmoxarifadoBase):
    material_id: int

class MovimentacaoAlmoxarifadoOut(MovimentacaoAlmoxarifadoBase):
    id: int
    material_id: int
    quantidade_anterior: int
    quantidade_atual: int
    usuario_id: int
    criadoEm: datetime
    material: Optional[MaterialAlmoxarifadoOut] = None
    usuario: Optional[UsuarioOut] = None

    class Config:
        from_attributes = True

# Schemas para Inventário - Equipamentos
class EquipamentoBase(BaseModel):
    nome: str = Field(max_length=200)
    descricao: Optional[str] = None
    tipo: str = Field(description="DESKTOP, NOTEBOOK, IMPRESSORA, etc.")
    marca: Optional[str] = Field(max_length=100, default=None)
    modelo: Optional[str] = Field(max_length=100, default=None)
    numero_serie: Optional[str] = Field(max_length=100, default=None)
    patrimonio: Optional[str] = Field(max_length=50, default=None)
    status: str = Field(description="ATIVO, INATIVO ou MANUTENCAO", default="ATIVO")
    localizacao: Optional[str] = Field(max_length=200, default=None)
    departamento_id: Optional[int] = None
    usuario_responsavel_id: Optional[int] = None
    data_aquisicao: Optional[datetime] = None
    valor_aquisicao: Optional[str] = Field(max_length=20, default=None)
    garantia_ate: Optional[datetime] = None
    observacoes: Optional[str] = None
    ativo: bool = True

class EquipamentoCreate(EquipamentoBase):
    pass

class EquipamentoUpdate(BaseModel):
    nome: Optional[str] = Field(max_length=200, default=None)
    descricao: Optional[str] = None
    tipo: Optional[str] = None
    marca: Optional[str] = Field(max_length=100, default=None)
    modelo: Optional[str] = Field(max_length=100, default=None)
    numero_serie: Optional[str] = Field(max_length=100, default=None)
    patrimonio: Optional[str] = Field(max_length=50, default=None)
    status: Optional[str] = None
    localizacao: Optional[str] = Field(max_length=200, default=None)
    departamento_id: Optional[int] = None
    usuario_responsavel_id: Optional[int] = None
    data_aquisicao: Optional[datetime] = None
    valor_aquisicao: Optional[str] = Field(max_length=20, default=None)
    garantia_ate: Optional[datetime] = None
    observacoes: Optional[str] = None
    ativo: Optional[bool] = None

class EquipamentoOut(EquipamentoBase):
    id: int
    criadoEm: datetime
    atualizadoEm: Optional[datetime]
    departamento: Optional[DepartamentoOut] = None
    usuario_responsavel: Optional[UsuarioOut] = None

    class Config:
        from_attributes = True

# Schemas para Inventário - Suprimentos
class SuprimentoBase(BaseModel):
    nome: str = Field(max_length=200)
    descricao: Optional[str] = None
    tipo: str = Field(description="CARTUCHO, TONER, CABO, etc.")
    marca: Optional[str] = Field(max_length=100, default=None)
    modelo: Optional[str] = Field(max_length=100, default=None)
    codigo_interno: Optional[str] = Field(max_length=50, default=None)
    unidade_medida: str = Field(max_length=20, default="unidade")
    quantidade_atual: int = Field(ge=0, default=0)
    quantidade_minima: int = Field(ge=0, default=0)
    valor_unitario: Optional[str] = Field(max_length=20, default=None)
    localizacao: Optional[str] = Field(max_length=200, default="Almoxarifado")
    compatibilidade: Optional[List[str]] = None
    fornecedor: Optional[str] = Field(max_length=200, default=None)
    observacoes: Optional[str] = None
    ativo: bool = True

class SuprimentoCreate(SuprimentoBase):
    pass

class SuprimentoUpdate(BaseModel):
    nome: Optional[str] = Field(max_length=200, default=None)
    descricao: Optional[str] = None
    tipo: Optional[str] = None
    marca: Optional[str] = Field(max_length=100, default=None)
    modelo: Optional[str] = Field(max_length=100, default=None)
    codigo_interno: Optional[str] = Field(max_length=50, default=None)
    unidade_medida: Optional[str] = Field(max_length=20, default=None)
    quantidade_atual: Optional[int] = Field(ge=0, default=None)
    quantidade_minima: Optional[int] = Field(ge=0, default=None)
    valor_unitario: Optional[str] = Field(max_length=20, default=None)
    localizacao: Optional[str] = Field(max_length=200, default=None)
    compatibilidade: Optional[List[str]] = None
    fornecedor: Optional[str] = Field(max_length=200, default=None)
    observacoes: Optional[str] = None
    ativo: Optional[bool] = None

class SuprimentoOut(SuprimentoBase):
    id: int
    criadoEm: datetime
    atualizadoEm: Optional[datetime]

    class Config:
        from_attributes = True

# Schemas para Movimentação de Suprimentos
class MovimentacaoSuprimentoBase(BaseModel):
    tipo: str = Field(description="ENTRADA, SAIDA ou AJUSTE")
    quantidade: int = Field(gt=0)
    motivo: Optional[str] = None
    equipamento_destino_id: Optional[int] = None
    observacoes: Optional[str] = None

class MovimentacaoSuprimentoCreate(MovimentacaoSuprimentoBase):
    suprimento_id: int

class MovimentacaoSuprimentoOut(MovimentacaoSuprimentoBase):
    id: int
    suprimento_id: int
    quantidade_anterior: int
    quantidade_atual: int
    usuario_id: int
    criadoEm: datetime
    suprimento: Optional[SuprimentoOut] = None
    equipamento_destino: Optional[EquipamentoOut] = None
    usuario: Optional[UsuarioOut] = None

    class Config:
        from_attributes = True

# Schemas para Manutenção de Equipamentos
class ManutencaoEquipamentoBase(BaseModel):
    tipo: str = Field(description="PREVENTIVA, CORRETIVA ou INSTALACAO")
    descricao: str
    data_inicio: datetime
    data_fim: Optional[datetime] = None
    tecnico_responsavel_id: Optional[int] = None
    custo: Optional[str] = Field(max_length=20, default=None)
    observacoes: Optional[str] = None

class ManutencaoEquipamentoCreate(ManutencaoEquipamentoBase):
    equipamento_id: int

class ManutencaoEquipamentoOut(ManutencaoEquipamentoBase):
    id: int
    equipamento_id: int
    criadoEm: datetime
    equipamento: Optional[EquipamentoOut] = None
    tecnico_responsavel: Optional[UsuarioOut] = None

    class Config:
        from_attributes = True

# Resolver referência circular
ChamadoComentarioOut.model_rebuild()
NotificacaoOut.model_rebuild()