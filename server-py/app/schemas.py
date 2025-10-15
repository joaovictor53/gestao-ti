from pydantic import BaseModel, Field, EmailStr, field_validator, model_validator, ConfigDict
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime, date
from enum import Enum
import re

# Enum para tipos de requisição
class TipoRequisicaoEnum(str, Enum):
    MATERIAL_EXPEDIENTE_LIMPEZA = "MATERIAL_EXPEDIENTE_LIMPEZA"
    COMPRAS = "COMPRAS"

# Enum para prioridade de avisos
class PrioridadeAvisoEnum(str, Enum):
    BAIXA = "BAIXA"
    MEDIA = "MEDIA"
    ALTA = "ALTA"
    URGENTE = "URGENTE"

# Schemas para Autenticação
class LoginRequest(BaseModel):
    email: EmailStr
    senha: str

class LoginForm(BaseModel):
    email: str
    senha: str
    remember_me: bool = False

class Token(BaseModel):
    access_token: str
    token_type: str
    user: 'UsuarioOut'

class TokenResponse(BaseModel):
    """Response do login sem expor o token (enviado via httpOnly cookie)"""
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

    model_config = ConfigDict(from_attributes=True)

# Schemas para Permissão
class PermissaoBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    descricao: Optional[str] = None
    categoria: Optional[str] = Field(default=None, max_length=50)

class PermissaoCreate(PermissaoBase):
    pass

class PermissaoOut(PermissaoBase):
    id: int
    criadoEm: datetime

    model_config = ConfigDict(from_attributes=True)

# Schemas para Função (Role)
class FuncaoBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    descricao: Optional[str] = None
    ativo: Optional[bool] = Field(default=True)

class FuncaoCreate(FuncaoBase):
    permissao_ids: List[int] = Field(description="Lista de IDs das permissões para esta função")

class FuncaoUpdate(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=2, max_length=100)
    descricao: Optional[str] = None
    ativo: Optional[bool] = None
    permissao_ids: Optional[List[int]] = Field(default=None, description="Lista de IDs das permissões para esta função")

class FuncaoOut(FuncaoBase):
    id: int
    criadoEm: datetime
    atualizadoEm: Optional[datetime]
    permissoes: List[PermissaoOut] = []

    model_config = ConfigDict(from_attributes=True)

# Schemas para Usuario
class UsuarioBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    email: EmailStr
    ativo: Optional[bool] = Field(default=True)
    departamento_id: Optional[int] = None

class UsuarioCreate(UsuarioBase):
    senha: str = Field(min_length=6, max_length=100)
    funcao_ids: List[int] = Field(description="Lista de IDs das funções para este usuário")

class UsuarioUpdate(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    ativo: Optional[bool] = None
    departamento_id: Optional[int] = None

class UsuarioFuncoesUpdate(BaseModel):
    funcao_ids: List[int] = Field(description="Lista de IDs das funções para este usuário")

class UsuarioOut(BaseModel):
    id: int
    nome: str
    email: EmailStr
    ativo: Optional[bool]
    departamento_id: Optional[int]
    pessoa_id: Optional[int]
    criadoEm: datetime
    atualizadoEm: Optional[datetime]
    departamento: Optional[DepartamentoOut] = None
    funcoes: List[FuncaoOut] = []
    permissoes: List[str] = []  # Lista agregada de todas as permissões do usuário

    model_config = ConfigDict(from_attributes=True)

class AuthUser(BaseModel):
    id: int
    nome: str
    email: EmailStr
    tipo: Optional[str] = None  # Mantido para compatibilidade durante migração
    departamento_id: Optional[int] = None
    departamento: Optional[DepartamentoOut] = None
    funcoes: List[FuncaoOut] = []
    permissoes: List[str] = []  # Lista agregada de permissões

    model_config = ConfigDict(from_attributes=True)

# Schemas para Pessoa
class PessoaBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    email: Optional[str] = None  # Alterado de EmailStr para str opcional
    tipo: str = Field(default="COLABORADOR")  # COLABORADOR, VISITANTE, PRESTADOR_SERVICO, TERCEIRO
    documento: Optional[str] = Field(default=None, max_length=50)
    empresa: Optional[str] = Field(default=None, max_length=200)
    tipo_servico: Optional[str] = Field(default=None, max_length=200)
    telefone: Optional[str] = Field(default=None, max_length=20)
    departamento_id: Optional[int] = None
    ativo: Optional[bool] = Field(default=True)

class PessoaCreate(PessoaBase):
    @model_validator(mode='after')
    def validate_prestador_fields(self):
        if self.tipo == "PRESTADOR_SERVICO":
            if not self.tipo_servico or not self.tipo_servico.strip():
                raise ValueError("tipo_servico é obrigatório para PRESTADOR_SERVICO")
            if not self.telefone or not self.telefone.strip():
                raise ValueError("telefone é obrigatório para PRESTADOR_SERVICO")
            # Aceita formatos brasileiros comuns: (99) 9999-9999 ou (99) 99999-9999, com ou sem espaços/hífens
            telefone_regex = r"^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$"
            if not re.match(telefone_regex, self.telefone):
                raise ValueError("telefone inválido. Use formato (99) 99999-9999")
        return self

class PessoaUpdate(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    tipo: Optional[str] = None
    documento: Optional[str] = Field(default=None, max_length=50)
    empresa: Optional[str] = Field(default=None, max_length=200)
    tipo_servico: Optional[str] = Field(default=None, max_length=200)
    telefone: Optional[str] = Field(default=None, max_length=20)
    departamento_id: Optional[int] = None
    ativo: Optional[bool] = None

    @model_validator(mode='after')
    def validate_prestador_fields_on_update(self):
        # Se estiver alterando para PRESTADOR_SERVICO, exigir campos
        if self.tipo == "PRESTADOR_SERVICO":
            if not self.tipo_servico or not self.tipo_servico.strip():
                raise ValueError("tipo_servico é obrigatório ao definir PRESTADOR_SERVICO")
            if not self.telefone or not self.telefone.strip():
                raise ValueError("telefone é obrigatório ao definir PRESTADOR_SERVICO")
            telefone_regex = r"^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$"
            if self.telefone and not re.match(telefone_regex, self.telefone):
                raise ValueError("telefone inválido. Use formato (99) 99999-9999")
        return self

class PessoaOut(PessoaBase):
    id: int
    criadoEm: datetime
    atualizadoEm: Optional[datetime]
    departamento: Optional[DepartamentoOut] = None
    usuario: Optional[UsuarioOut] = None

    model_config = ConfigDict(from_attributes=True)

# Schema para conceder acesso (transformar pessoa em usuário)
class ConcederAcessoRequest(BaseModel):
    funcao_ids: List[int] = Field(description="Lista de IDs das funções para este usuário")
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

    model_config = ConfigDict(from_attributes=True)

# Schemas para Chamado (expandidos)
class ChamadoBase(BaseModel):
    titulo: str = Field(min_length=3)
    descricao: str = Field(min_length=3)
    status: Optional[str] = Field(default="ABERTO")
    prioridade: Optional[str] = Field(default="MEDIA")
    categoria: Optional[str] = None
    equipamento_id: Optional[int] = None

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
    categoria: Optional[str] = None
    equipamento_id: Optional[int] = None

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
    equipamento: Optional["EquipamentoOut"] = None
    comentarios: List["ChamadoComentarioOut"] = []

    model_config = ConfigDict(from_attributes=True)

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

    model_config = ConfigDict(from_attributes=True)

# Schema para controle de leitura de notificações
class NotificacaoLeituraCreate(BaseModel):
    notificacao_id: int
    usuario_id: int

class NotificacaoLeituraOut(BaseModel):
    id: int
    notificacao_id: int
    usuario_id: int
    lida_em: datetime

    model_config = ConfigDict(from_attributes=True)

# Schemas para configuração de Email SMTP
class EmailConfigBase(BaseModel):
    smtp_host: str = Field(min_length=1, max_length=255)
    smtp_port: int = Field(ge=1, le=65535)
    smtp_username: str = Field(min_length=1, max_length=255)
    smtp_use_tls: bool = Field(default=True)
    from_email: EmailStr
    from_name: str = Field(min_length=1, max_length=100)

class EmailConfigCreate(EmailConfigBase):
    smtp_password: str = Field(min_length=1, max_length=255)

class EmailConfigUpdate(BaseModel):
    smtp_host: Optional[str] = Field(default=None, min_length=1, max_length=255)
    smtp_port: Optional[int] = Field(default=None, ge=1, le=65535)
    smtp_username: Optional[str] = Field(default=None, min_length=1, max_length=255)
    smtp_password: Optional[str] = Field(default=None, min_length=1, max_length=255)
    smtp_use_tls: Optional[bool] = None
    from_email: Optional[EmailStr] = None
    from_name: Optional[str] = Field(default=None, min_length=1, max_length=100)

class EmailConfigOut(EmailConfigBase):
    # Não retorna a senha por segurança
    pass

class EmailTestRequest(BaseModel):
    to_email: EmailStr
    subject: str = Field(min_length=1, max_length=200)
    message: str = Field(min_length=1)

class EmailSendRequest(BaseModel):
    to_emails: List[EmailStr] = Field(min_items=1, max_items=50)
    subject: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1)
    html_body: Optional[str] = None
    cc_emails: Optional[List[EmailStr]] = Field(default=None, max_items=20)
    bcc_emails: Optional[List[EmailStr]] = Field(default=None, max_items=20)

class EmailResponse(BaseModel):
    success: bool
    message: str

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
    data_validade: Optional[date] = None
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
    data_validade: Optional[date] = None
    ativo: Optional[bool] = None

class MaterialAlmoxarifadoOut(MaterialAlmoxarifadoBase):
    id: int
    quantidade_atual: int
    criadoEm: datetime
    atualizadoEm: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)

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

    model_config = ConfigDict(from_attributes=True)

# Schemas para Inventário - Marcas
class MarcaBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    descricao: Optional[str] = None

class MarcaCreate(MarcaBase):
    pass

class MarcaUpdate(MarcaBase):
    nome: Optional[str] = None
    descricao: Optional[str] = None

class MarcaOut(MarcaBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

class ModeloBase(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    marca_id: int

class ModeloCreate(ModeloBase):
    pass

class ModeloUpdate(ModeloBase):
    nome: Optional[str] = None
    marca_id: Optional[int] = None

class ModeloOut(ModeloBase):
    id: int
    marca: MarcaOut # Inclui os dados da marca
    model_config = ConfigDict(from_attributes=True)

class EquipamentoBase(BaseModel):
    nome: str = Field(max_length=200)
    descricao: Optional[str] = None
    tipo: str
    modelo_id: Optional[int] = None
    numero_serie: Optional[str] = Field(max_length=100, default=None)
    ip: Optional[str] = Field(max_length=100, default=None)
    mac: Optional[str] = Field(max_length=17, default=None)
    status: str
    localizacao: Optional[str] = Field(max_length=200, default=None)
    departamento_id: Optional[int] = None
    data_aquisicao: Optional[date] = None
    observacoes: Optional[str] = None
    data_ultima_manutencao: Optional[date] = None
    periodicidade_manutencao_meses: Optional[int] = None
    
class EquipamentoCreate(EquipamentoBase):
    pass

class EquipamentoUpdate(BaseModel):
    nome: Optional[str] = Field(max_length=200, default=None)
    descricao: Optional[str] = None
    tipo: Optional[str] = None
    modelo_id: Optional[int] = None
    numero_serie: Optional[str] = Field(max_length=100, default=None)
    ip: Optional[str] = Field(max_length=100, default=None)
    mac: Optional[str] = Field(max_length=17, default=None)
    status: Optional[str] = None
    localizacao: Optional[str] = Field(max_length=200, default=None)
    data_aquisicao: Optional[date] = None
    observacoes: Optional[str] = None
    data_ultima_manutencao: Optional[date] = None
    periodicidade_manutencao_meses: Optional[int] = None
    
class EquipamentoOut(EquipamentoBase):
    id: int
    ip: Optional[str] = None
    mac: Optional[str] = None
    numero_serie: Optional[str] = None
    patrimonio: Optional[str] = None
    modelo: Optional[ModeloOut] = None # Retorna o objeto completo do modelo
    
    @field_validator('data_aquisicao', 'data_ultima_manutencao', mode='before')
    @classmethod
    def convert_datetime_to_date(cls, v):
        if isinstance(v, datetime):
            return v.date()
        return v
    
    model_config = ConfigDict(from_attributes=True)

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

    model_config = ConfigDict(from_attributes=True)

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

    model_config = ConfigDict(from_attributes=True)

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

    model_config = ConfigDict(from_attributes=True)

# Schemas para Requisições de Almoxarifado
class RequisicaoItemBase(BaseModel):
    material_id: int
    quantidade_solicitada: int = Field(gt=0)

class RequisicaoItemCreate(RequisicaoItemBase):
    pass

class RequisicaoItemOut(RequisicaoItemBase):
    id: int
    requisicao_id: int
    material: Optional[MaterialAlmoxarifadoOut] = None

    model_config = ConfigDict(from_attributes=True)

class RequisicaoBase(BaseModel):
    departamento_id: int
    tipo: TipoRequisicaoEnum = TipoRequisicaoEnum.MATERIAL_EXPEDIENTE_LIMPEZA
    justificativa: Optional[str] = None

class RequisicaoCreate(RequisicaoBase):
    itens: List[RequisicaoItemCreate] = Field(min_length=1)

class RequisicaoUpdate(BaseModel):
    justificativa: Optional[str] = None
    motivo_rejeicao: Optional[str] = None

# Schemas específicos para requisições de material
class RequisicaoMaterialCreate(RequisicaoBase):
    tipo: TipoRequisicaoEnum = TipoRequisicaoEnum.MATERIAL_EXPEDIENTE_LIMPEZA
    itens: List[RequisicaoItemCreate] = Field(min_length=1)

# Schemas específicos para requisições de compras
class RequisicaoComprasCreate(RequisicaoBase):
    tipo: TipoRequisicaoEnum = TipoRequisicaoEnum.COMPRAS
    descricao_materiais: str = Field(min_length=10, description="Descrição detalhada dos materiais a serem comprados")
    justificativa_compra: str = Field(min_length=10, description="Justificativa para a compra")
    valor_estimado: Optional[str] = Field(default=None, description="Valor estimado da compra")
    urgencia: Optional[str] = Field(default="NORMAL", description="Nível de urgência: BAIXA, NORMAL, ALTA, URGENTE")

class RequisicaoOut(RequisicaoBase):
    id: int
    solicitante_id: int
    aprovador_id: Optional[int] = None
    status: str
    motivo_rejeicao: Optional[str] = None
    # Campos específicos para requisições de compras
    descricao_materiais: Optional[str] = None
    justificativa_compra: Optional[str] = None
    valor_estimado: Optional[str] = None
    urgencia: Optional[str] = None
    criadoEm: datetime
    atualizadoEm: Optional[datetime] = None
    solicitante: Optional[UsuarioOut] = None
    aprovador: Optional[UsuarioOut] = None
    departamento: Optional[DepartamentoOut] = None
    itens: List[RequisicaoItemOut] = []

    model_config = ConfigDict(from_attributes=True)

# Schemas para Aviso
class AvisoBase(BaseModel):
    titulo: str = Field(min_length=3, max_length=200)
    conteudo: str = Field(min_length=10)
    prioridade: PrioridadeAvisoEnum = PrioridadeAvisoEnum.MEDIA
    fixado: Optional[bool] = Field(default=False)

class AvisoCreate(AvisoBase):
    pass

class AvisoUpdate(BaseModel):
    titulo: Optional[str] = Field(default=None, min_length=3, max_length=200)
    conteudo: Optional[str] = Field(default=None, min_length=10)
    prioridade: Optional[PrioridadeAvisoEnum] = None
    fixado: Optional[bool] = None
    ativo: Optional[bool] = None

class AvisoOut(AvisoBase):
    id: int
    ativo: bool
    autor_id: int
    visualizacoes: int
    criadoEm: datetime
    atualizadoEm: Optional[datetime]
    autor: Optional['UsuarioOut'] = None

    model_config = ConfigDict(from_attributes=True)

# Resolver referência circular
ChamadoComentarioOut.model_rebuild()
NotificacaoOut.model_rebuild()
AvisoOut.model_rebuild()

# ===== SCHEMAS PARA PORTARIA =====

# Schema base para Visita
class VisitaBase(BaseModel):
    pessoa_id: int
    motivo: Optional[str] = None
    observacoes: Optional[str] = None

# Schema para Check-in (pode incluir dados de nova pessoa)
class VisitaCheckIn(BaseModel):
    # Dados da pessoa (para buscar ou criar)
    documento: Optional[str] = None
    nome: str = Field(min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    tipo: Optional[str] = "VISITANTE"  # VISITANTE, PRESTADOR_SERVICO, etc.
    empresa: Optional[str] = None
    tipo_servico: Optional[str] = None
    telefone: Optional[str] = None
    departamento_id: Optional[int] = None  # Departamento que está visitando
    
    # Dados da visita
    motivo: Optional[str] = Field(default=None, max_length=255)
    observacoes: Optional[str] = None

# Schema para Check-out
class VisitaCheckOut(BaseModel):
    data_hora_saida: Optional[datetime] = None

# Schema de saída para Visita
class VisitaOut(BaseModel):
    id: int
    pessoa_id: int
    data_hora_entrada: datetime
    data_hora_saida: Optional[datetime]
    motivo: Optional[str]
    observacoes: Optional[str]
    pessoa: PessoaOut  # Incluir dados completos da pessoa
    
    model_config = ConfigDict(from_attributes=True)