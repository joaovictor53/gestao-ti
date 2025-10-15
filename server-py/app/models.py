from sqlalchemy import Column, Integer, String, Enum, DateTime, Date, ForeignKey, Text, Boolean, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from .database import Base

class StatusEnum(str, enum.Enum):
    ABERTO = "ABERTO"
    EM_ANDAMENTO = "EM_ANDAMENTO"
    RESOLVIDO = "RESOLVIDO"
    FECHADO = "FECHADO"

class PrioridadeEnum(str, enum.Enum):
    BAIXA = "BAIXA"
    MEDIA = "MEDIA"
    ALTA = "ALTA"
    CRITICA = "CRITICA"

class TipoPessoaEnum(str, enum.Enum):
    COLABORADOR = "COLABORADOR"
    VISITANTE = "VISITANTE"
    PRESTADOR_SERVICO = "PRESTADOR_SERVICO"
    TERCEIRO = "TERCEIRO"

class PrioridadeAvisoEnum(str, enum.Enum):
    BAIXA = "BAIXA"
    MEDIA = "MEDIA"
    ALTA = "ALTA"
    URGENTE = "URGENTE"

class Departamento(Base):
    __tablename__ = "departamentos"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False, unique=True)
    descricao = Column(Text, nullable=True)
    ativo = Column(Boolean, default=True)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationships
    usuarios = relationship("Usuario", back_populates="departamento")
    chamados = relationship("Chamado", back_populates="departamento")
    pessoas = relationship("Pessoa", back_populates="departamento")

class Pessoa(Base):
    __tablename__ = "pessoas"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    email = Column(String(255), nullable=False, unique=True, index=True)
    tipo = Column(Enum(TipoPessoaEnum), nullable=False, default=TipoPessoaEnum.COLABORADOR)
    documento = Column(String(50), nullable=True)
    empresa = Column(String(200), nullable=True)
    # Novos campos para prestadores de serviço
    tipo_servico = Column(String(200), nullable=True)
    telefone = Column(String(20), nullable=True)
    departamento_id = Column(Integer, ForeignKey("departamentos.id"), nullable=True)
    ativo = Column(Boolean, default=True)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationships
    departamento = relationship("Departamento", back_populates="pessoas")
    usuario = relationship("Usuario", back_populates="pessoa", uselist=False)

# Tabela de Permissões
class Permissao(Base):
    __tablename__ = "permissoes"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False, unique=True)  # ex: users:create, inventory:read
    descricao = Column(Text, nullable=True)
    categoria = Column(String(50), nullable=True)  # ex: usuarios, inventario, almoxarifado
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    
    # Relationships
    funcoes = relationship("Funcao", secondary="funcao_permissoes", back_populates="permissoes")

# Tabela de Funções (Roles)
class Funcao(Base):
    __tablename__ = "funcoes"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False, unique=True)  # ex: Administrador, Técnico
    descricao = Column(Text, nullable=True)
    ativo = Column(Boolean, default=True)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationships
    permissoes = relationship("Permissao", secondary="funcao_permissoes", back_populates="funcoes")
    usuarios = relationship("Usuario", secondary="usuario_funcoes", back_populates="funcoes")

# Tabela de ligação Função-Permissão (muitos-para-muitos)
class FuncaoPermissao(Base):
    __tablename__ = "funcao_permissoes"
    
    funcao_id = Column(Integer, ForeignKey("funcoes.id"), primary_key=True)
    permissao_id = Column(Integer, ForeignKey("permissoes.id"), primary_key=True)

# Tabela de ligação Usuário-Função (muitos-para-muitos)
class UsuarioFuncao(Base):
    __tablename__ = "usuario_funcoes"
    
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), primary_key=True)
    funcao_id = Column(Integer, ForeignKey("funcoes.id"), primary_key=True)
    atribuido_em = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

# Modelo de usuário refatorado para RBAC
class Usuario(Base):
    __tablename__ = "usuarios"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    email = Column(String(255), nullable=False, unique=True, index=True)
    tipo = Column(String(50), nullable=False, default="usuario")
    senha = Column(String(255), nullable=False)  # Campo para senha hash
    ativo = Column(Boolean, default=True)
    departamento_id = Column(Integer, ForeignKey("departamentos.id"), nullable=True)
    pessoa_id = Column(Integer, ForeignKey("pessoas.id"), nullable=True)  # Referência à pessoa
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationships
    departamento = relationship("Departamento", back_populates="usuarios")
    pessoa = relationship("Pessoa", back_populates="usuario")
    funcoes = relationship("Funcao", secondary="usuario_funcoes", back_populates="usuarios")
    chamados_criados = relationship("Chamado", foreign_keys="Chamado.criadoPorId", back_populates="criado_por")
    chamados_atribuidos = relationship("Chamado", foreign_keys="Chamado.atribuidoParaId", back_populates="atribuido_para")
    comentarios = relationship("ChamadoComentario", back_populates="usuario")

class Chamado(Base):
    __tablename__ = "Chamado"

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String, nullable=False)
    descricao = Column(Text, nullable=False)  # Mudado para Text para descrições maiores
    status = Column(Enum(StatusEnum), nullable=False, default=StatusEnum.ABERTO)
    prioridade = Column(Enum(PrioridadeEnum), nullable=False, default=PrioridadeEnum.MEDIA)
    
    # Novos campos de usuário (opcionais para compatibilidade)
    criadoPorId = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    atribuidoParaId = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    departamento_id = Column(Integer, ForeignKey("departamentos.id"), nullable=True)
    
    # Novos campos para categoria e equipamento
    categoria = Column(String, nullable=True)  # Ex: computador, impressora, email, internet, etc.
    equipamento_id = Column(Integer, ForeignKey("equipamentos.id"), nullable=True)
    
    # Timestamps
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    resolvidoEm = Column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    criado_por = relationship("Usuario", foreign_keys=[criadoPorId], back_populates="chamados_criados")
    atribuido_para = relationship("Usuario", foreign_keys=[atribuidoParaId], back_populates="chamados_atribuidos")
    departamento = relationship("Departamento", back_populates="chamados")
    equipamento = relationship("Equipamento", foreign_keys=[equipamento_id])
    comentarios = relationship("ChamadoComentario", back_populates="chamado", cascade="all, delete-orphan")
    notificacoes = relationship("Notificacao", back_populates="chamado")

class ChamadoComentario(Base):
    __tablename__ = "chamado_comentarios"
    
    id = Column(Integer, primary_key=True, index=True)
    chamado_id = Column(Integer, ForeignKey("Chamado.id"), nullable=False)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    conteudo = Column(Text, nullable=False)
    interno = Column(Boolean, default=False)  # Para comentários internos da equipe
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationships
    chamado = relationship("Chamado", back_populates="comentarios")
    usuario = relationship("Usuario", back_populates="comentarios")

class Notificacao(Base):
    __tablename__ = "notificacoes"
    
    id = Column(Integer, primary_key=True, index=True)
    chamado_id = Column(Integer, ForeignKey("Chamado.id"), nullable=True)
    titulo = Column(String(200), nullable=False)
    mensagem = Column(Text, nullable=False)
    tipo = Column(String(50), nullable=False)  # CHAMADO_CRIADO, CHAMADO_ATUALIZADO, COMENTARIO_ADICIONADO, etc.
    roles = Column(JSON, nullable=False)  # Lista de roles que devem receber a notificação: ["admin", "tecnico"]
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    
    # Relationships
    chamado = relationship("Chamado", back_populates="notificacoes")

# Tabela para controlar quais notificações foram lidas por cada usuário
class NotificacaoLeitura(Base):
    __tablename__ = "notificacao_leituras"
    
    id = Column(Integer, primary_key=True, index=True)
    notificacao_id = Column(Integer, ForeignKey("notificacoes.id"), nullable=False)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    lida_em = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    
    # Relationships
    notificacao = relationship("Notificacao")
    usuario = relationship("Usuario")

# Enums para Almoxarifado
class CategoriaAlmoxarifadoEnum(str, enum.Enum):
    MATERIAL_EXPEDIENTE = "MATERIAL_EXPEDIENTE"
    MATERIAL_LIMPEZA = "MATERIAL_LIMPEZA"

class TipoMovimentacaoEnum(str, enum.Enum):
    ENTRADA = "ENTRADA"
    SAIDA = "SAIDA"
    AJUSTE = "AJUSTE"

class StatusRequisicaoEnum(str, enum.Enum):
    PENDENTE = "PENDENTE"
    APROVADA = "APROVADA"
    REJEITADA = "REJEITADA"
    CONCLUIDA = "CONCLUIDA"
    CANCELADA = "CANCELADA"

class TipoRequisicaoEnum(str, enum.Enum):
    MATERIAL_EXPEDIENTE_LIMPEZA = "MATERIAL_EXPEDIENTE_LIMPEZA"
    COMPRAS = "COMPRAS"

# Modelos do Almoxarifado
class MaterialAlmoxarifado(Base):
    __tablename__ = "materiais_almoxarifado"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(200), nullable=False)
    descricao = Column(Text, nullable=True)
    categoria = Column(Enum(CategoriaAlmoxarifadoEnum), nullable=False)
    unidade_medida = Column(String(20), nullable=False)  # unidade, caixa, pacote, litro, etc.
    quantidade_atual = Column(Integer, nullable=False, default=0)
    quantidade_minima = Column(Integer, nullable=False, default=0)
    valor_unitario = Column(String(20), nullable=True)  # Valor como string para flexibilidade
    codigo_interno = Column(String(50), nullable=True, unique=True)
    data_validade = Column(Date, nullable=True)
    ativo = Column(Boolean, default=True)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationships
    movimentacoes = relationship("MovimentacaoAlmoxarifado", back_populates="material")

class MovimentacaoAlmoxarifado(Base):
    __tablename__ = "movimentacoes_almoxarifado"
    
    id = Column(Integer, primary_key=True, index=True)
    material_id = Column(Integer, ForeignKey("materiais_almoxarifado.id"), nullable=False)
    tipo = Column(Enum(TipoMovimentacaoEnum), nullable=False)
    quantidade = Column(Integer, nullable=False)
    quantidade_anterior = Column(Integer, nullable=False)
    quantidade_atual = Column(Integer, nullable=False)
    motivo = Column(Text, nullable=True)
    observacoes = Column(Text, nullable=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    
    # Relationships
    material = relationship("MaterialAlmoxarifado", back_populates="movimentacoes")
    usuario = relationship("Usuario")

class Requisicao(Base):
    __tablename__ = "requisicoes"
    
    id = Column(Integer, primary_key=True, index=True)
    solicitante_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    aprovador_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    departamento_id = Column(Integer, ForeignKey("departamentos.id"), nullable=False)
    tipo = Column(Enum(TipoRequisicaoEnum), nullable=False, default=TipoRequisicaoEnum.MATERIAL_EXPEDIENTE_LIMPEZA)
    status = Column(Enum(StatusRequisicaoEnum), nullable=False, default=StatusRequisicaoEnum.PENDENTE)
    justificativa = Column(Text, nullable=True)
    motivo_rejeicao = Column(Text, nullable=True)
    # Campos específicos para requisições de compras
    descricao_materiais = Column(Text, nullable=True)
    justificativa_compra = Column(Text, nullable=True)
    valor_estimado = Column(String(20), nullable=True)
    urgencia = Column(String(20), nullable=True, default="NORMAL")
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationships
    solicitante = relationship("Usuario", foreign_keys=[solicitante_id])
    aprovador = relationship("Usuario", foreign_keys=[aprovador_id])
    departamento = relationship("Departamento")
    itens = relationship("RequisicaoItem", back_populates="requisicao", cascade="all, delete-orphan")

class RequisicaoItem(Base):
    __tablename__ = "requisicao_itens"
    
    id = Column(Integer, primary_key=True, index=True)
    requisicao_id = Column(Integer, ForeignKey("requisicoes.id"), nullable=False)
    material_id = Column(Integer, ForeignKey("materiais_almoxarifado.id"), nullable=False)
    quantidade_solicitada = Column(Integer, nullable=False)
    
    # Relationships
    requisicao = relationship("Requisicao", back_populates="itens")
    material = relationship("MaterialAlmoxarifado")

# Enums para Inventário
class TipoEquipamentoEnum(str, enum.Enum):
    DESKTOP = "DESKTOP"
    NOTEBOOK = "NOTEBOOK"
    IMPRESSORA = "IMPRESSORA"
    MONITOR = "MONITOR"
    SERVIDOR = "SERVIDOR"
    SWITCH = "SWITCH"
    ROTEADOR = "ROTEADOR"
    OUTRO = "OUTRO"

class StatusEquipamentoEnum(str, enum.Enum):
    ATIVO = "ATIVO"
    INATIVO = "INATIVO"
    MANUTENCAO = "MANUTENCAO"

class TipoSuprimentoEnum(str, enum.Enum):
    CARTUCHO = "CARTUCHO"
    TONER = "TONER"
    CABO = "CABO"
    MEMORIA = "MEMORIA"
    HD = "HD"
    SSD = "SSD"
    OUTRO = "OUTRO"

class StatusSuprimentoEnum(str, enum.Enum):
    DISPONIVEL = "DISPONIVEL"
    ESTOQUE_BAIXO = "ESTOQUE_BAIXO"
    SEM_ESTOQUE = "SEM_ESTOQUE"

# Modelos do Inventário

# Nova tabela para Marcas
class Marca(Base):
    __tablename__ = "marcas"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False, unique=True)
    descricao = Column(Text, nullable=True)
    ativo = Column(Boolean, default=True)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    modelos = relationship("Modelo", back_populates="marca")

# Nova tabela para Modelos
class Modelo(Base):
    __tablename__ = "modelos"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    marca_id = Column(Integer, ForeignKey("marcas.id"), nullable=False)
    descricao = Column(Text, nullable=True)
    especificacoes = Column(JSON, nullable=True)
    ativo = Column(Boolean, default=True)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    marca = relationship("Marca", back_populates="modelos")
    equipamentos = relationship("Equipamento", back_populates="modelo")


# Nova tabela para controle de contadores de patrimônio
class PatrimonioContador(Base):
    __tablename__ = "patrimonio_contadores"
    
    id = Column(Integer, primary_key=True, index=True)
    tipo_equipamento = Column(Enum(TipoEquipamentoEnum), nullable=False, unique=True)
    prefixo = Column(String(10), nullable=False)  # Ex: "DT", "NB", "IMP"
    contador_atual = Column(Integer, nullable=False, default=0)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

class Equipamento(Base):
    __tablename__ = "equipamentos"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(200), nullable=False)
    descricao = Column(Text, nullable=True)
    tipo = Column(Enum(TipoEquipamentoEnum), nullable=False)
    
    # --- CAMPOS ALTERADOS ---
    modelo_id = Column(Integer, ForeignKey("modelos.id"), nullable=True)
    # Os campos 'marca' e 'modelo' como texto foram removidos do modelo final

    numero_serie = Column(String(100), nullable=True, unique=True)
    ip = Column(String(100), nullable=True, unique=True)
    mac = Column(String(17), nullable=True, unique=True)
    patrimonio = Column(String(50), nullable=True, unique=True)
    status = Column(Enum(StatusEquipamentoEnum), nullable=False, default=StatusEquipamentoEnum.ATIVO)
    localizacao = Column(String(200), nullable=True)
    departamento_id = Column(Integer, ForeignKey("departamentos.id"), nullable=True)
    usuario_responsavel_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    data_aquisicao = Column(Date, nullable=True)
    valor_aquisicao = Column(String(20), nullable=True)
    garantia_ate = Column(Date, nullable=True)
    observacoes = Column(Text, nullable=True)
    
    # --- NOVOS CAMPOS DE MANUTENÇÃO ---
    data_ultima_manutencao = Column(Date, nullable=True)
    periodicidade_manutencao_meses = Column(Integer, nullable=True, default=6)
    
    ativo = Column(Boolean, default=True)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # --- RELACIONAMENTOS ATUALIZADOS ---
    modelo = relationship("Modelo", back_populates="equipamentos")
    departamento = relationship("Departamento")
    usuario_responsavel = relationship("Usuario")
    manutencoes = relationship("ManutencaoEquipamento", back_populates="equipamento")

class Suprimento(Base):
    __tablename__ = "suprimentos"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(200), nullable=False)
    descricao = Column(Text, nullable=True)
    tipo = Column(Enum(TipoSuprimentoEnum), nullable=False)
    marca = Column(String(100), nullable=True)
    modelo = Column(String(100), nullable=True)
    codigo_interno = Column(String(50), nullable=True, unique=True)
    unidade_medida = Column(String(20), nullable=False, default="unidade")
    quantidade_atual = Column(Integer, nullable=False, default=0)
    quantidade_minima = Column(Integer, nullable=False, default=0)
    valor_unitario = Column(String(20), nullable=True)
    localizacao = Column(String(200), nullable=True, default="Almoxarifado")
    compatibilidade = Column(JSON, nullable=True)  # Lista de equipamentos compatíveis
    fornecedor = Column(String(200), nullable=True)
    observacoes = Column(Text, nullable=True)
    ativo = Column(Boolean, default=True)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationships
    movimentacoes = relationship("MovimentacaoSuprimento", back_populates="suprimento")

class ManutencaoEquipamento(Base):
    __tablename__ = "manutencoes_equipamento"
    
    id = Column(Integer, primary_key=True, index=True)
    equipamento_id = Column(Integer, ForeignKey("equipamentos.id"), nullable=False)
    tipo = Column(String(50), nullable=False)  # PREVENTIVA, CORRETIVA, INSTALACAO
    descricao = Column(Text, nullable=False)
    data_inicio = Column(DateTime(timezone=True), nullable=False)
    data_fim = Column(DateTime(timezone=True), nullable=True)
    tecnico_responsavel_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    custo = Column(String(20), nullable=True)
    observacoes = Column(Text, nullable=True)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    
    # Relationships
    equipamento = relationship("Equipamento", back_populates="manutencoes")
    tecnico_responsavel = relationship("Usuario")

class MovimentacaoSuprimento(Base):
    __tablename__ = "movimentacoes_suprimento"
    
    id = Column(Integer, primary_key=True, index=True)
    suprimento_id = Column(Integer, ForeignKey("suprimentos.id"), nullable=False)
    tipo = Column(Enum(TipoMovimentacaoEnum), nullable=False)
    quantidade = Column(Integer, nullable=False)
    quantidade_anterior = Column(Integer, nullable=False)
    quantidade_atual = Column(Integer, nullable=False)
    motivo = Column(Text, nullable=True)
    equipamento_destino_id = Column(Integer, ForeignKey("equipamentos.id"), nullable=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    observacoes = Column(Text, nullable=True)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    
    # Relationships
    suprimento = relationship("Suprimento", back_populates="movimentacoes")
    equipamento_destino = relationship("Equipamento")
    usuario = relationship("Usuario")

class Aviso(Base):
    __tablename__ = "avisos"
    
    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(200), nullable=False)
    conteudo = Column(Text, nullable=False)
    prioridade = Column(Enum(PrioridadeAvisoEnum), nullable=False, default=PrioridadeAvisoEnum.MEDIA)
    fixado = Column(Boolean, default=False)
    ativo = Column(Boolean, default=True)
    autor_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    visualizacoes = Column(Integer, default=0)
    criadoEm = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    atualizadoEm = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationships
    autor = relationship("Usuario")

# Modelo de Visita para Controle de Portaria
class Visita(Base):
    __tablename__ = "visitas"
    
    id = Column(Integer, primary_key=True, index=True)
    pessoa_id = Column(Integer, ForeignKey("pessoas.id"), nullable=False)
    data_hora_entrada = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    data_hora_saida = Column(DateTime(timezone=True), nullable=True)
    motivo = Column(String(255), nullable=True)
    observacoes = Column(Text, nullable=True)
    
    # Relationships
    pessoa = relationship("Pessoa")