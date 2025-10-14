import { API_BASE_URL } from "../config/api";

// Interfaces para RBAC
export interface Permissao {
  id: number;
  nome: string;
  descricao: string;
  categoria: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface PermissaoCreate {
  nome: string;
  descricao: string;
  categoria: string;
}

export interface PermissaoUpdate {
  nome?: string;
  descricao?: string;
  categoria?: string;
  ativo?: boolean;
}

export interface Funcao {
  id: number;
  nome: string;
  descricao: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm?: string;
  permissoes?: Permissao[];
}

export interface FuncaoCreate {
  nome: string;
  descricao: string;
  permissao_ids: number[];
}

export interface FuncaoUpdate {
  nome?: string;
  descricao?: string;
  ativo?: boolean;
  permissao_ids?: number[];
}

// Interfaces para Autenticação
export interface LoginRequest {
  email: string;
  senha: string;
  remember_me: boolean;
}

export interface Token {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export interface AuthUser {
  id: number;
  nome: string;
  email: string;
  tipo?: string; // Mantido para compatibilidade durante migração
  departamento_id?: number;
  departamento?: Departamento;
  funcoes?: Funcao[];
  permissoes?: string[]; // Lista agregada de permissões
}

// Interfaces para Departamentos
export interface Departamento {
  id: number;
  nome: string;
  descricao?: string;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface DepartamentoCreate {
  nome: string;
  descricao?: string;
}

export interface DepartamentoUpdate {
  nome?: string;
  descricao?: string;
}

// Interfaces para Usuários
export interface Usuario {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
  tipo: string;
  departamento_id?: number;
  departamento?: Departamento;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface UsuarioCreate {
  nome: string;
  email: string;
  senha: string;
  tipo?: string;
  departamento_id?: number;
}

export interface UsuarioUpdate {
  nome?: string;
  email?: string;
  departamento_id?: number;
}

// Interfaces para Pessoas
export interface Pessoa {
  id: number;
  nome: string;
  email: string;
  tipo: "COLABORADOR" | "VISITANTE" | "PRESTADOR_SERVICO" | "TERCEIRO";
  documento?: string;
  empresa?: string;
  tipo_servico?: string;
  telefone?: string;
  departamento_id?: number;
  departamento?: Departamento;
  ativo: boolean;
  usuario?: Usuario;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface PessoaCreate {
  nome: string;
  email: string;
  tipo: "COLABORADOR" | "VISITANTE" | "PRESTADOR_SERVICO" | "TERCEIRO";
  documento?: string;
  empresa?: string;
  tipo_servico?: string;
  telefone?: string;
  departamento_id?: number;
}

export interface PessoaUpdate {
  nome?: string;
  email?: string;
  tipo?: "COLABORADOR" | "VISITANTE" | "PRESTADOR_SERVICO" | "TERCEIRO";
  documento?: string;
  empresa?: string;
  tipo_servico?: string;
  telefone?: string;
  departamento_id?: number;
  ativo?: boolean;
}

export interface ConcederAcessoRequest {
  funcao_ids: number[];
  senha: string;
}

// --- INTERFACES PARA AVISOS ---
export interface Aviso {
  id: number;
  titulo: string;
  conteudo: string;
  prioridade: "BAIXA" | "MEDIA" | "ALTA" | "URGENTE";
  fixado: boolean;
  ativo: boolean;
  autor_id: number;
  visualizacoes: number;
  criadoEm: string;
  atualizadoEm?: string;
  autor?: Usuario;
}

export interface AvisoCreate {
  titulo: string;
  conteudo: string;
  prioridade?: "BAIXA" | "MEDIA" | "ALTA" | "URGENTE";
  fixado?: boolean;
}

export interface AvisoUpdate {
  titulo?: string;
  conteudo?: string;
  prioridade?: "BAIXA" | "MEDIA" | "ALTA" | "URGENTE";
  fixado?: boolean;
  ativo?: boolean;
}

// --- INTERFACES PARA MARCAS ---
export interface Marca {
  id: number;
  nome: string;
  descricao?: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface MarcaCreate {
  nome: string;
  descricao?: string;
}

export interface MarcaUpdate {
  nome?: string;
  descricao?: string;
  ativo?: boolean;
}

// --- INTERFACES PARA MODELOS ---
export interface Modelo {
  id: number;
  nome: string;
  descricao?: string;
  marca_id: number;
  marca?: Marca;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface ModeloCreate {
  nome: string;
  descricao?: string;
  marca_id: number;
}

export interface ModeloUpdate {
  nome?: string;
  descricao?: string;
  marca_id?: number;
  ativo?: boolean;
}

// --- INTERFACES PARA EQUIPAMENTOS ---
export interface Equipment {
  id: number;
  nome: string;
  descricao?: string;
  tipo: string;
  marca_id?: number;
  modelo_id?: number;
  marca?: string; // Campo retornado pela API como string
  modelo?: string; // Campo retornado pela API como string
  numero_serie?: string;
  ip?: string;
  mac?: string;
  codigo_patrimonio?: string;
  patrimonio?: string; // Campo adicional retornado pela API
  status: string;
  localizacao?: string;
  departamento_id?: number;
  usuario_responsavel_id?: number;
  data_aquisicao?: string;
  valor_aquisicao?: string;
  garantia_ate?: string;
  observacoes?: string;
  // Campos de manutenção preventiva
  intervalo_manutencao_dias?: number;
  proxima_manutencao?: string;
  ultima_manutencao?: string;
  ativo?: boolean;
  criadoEm?: string;
  atualizadoEm?: string;
  departamento?: Departamento;
  usuario_responsavel?: Usuario;
}

export interface EquipmentCreate {
  nome: string;
  descricao?: string;
  tipo: string;
  marca_id?: number;
  modelo_id?: number;
  numero_serie?: string;
  ip?: string;
  mac?: string;
  status: string;
  localizacao?: string;
  departamento_id?: number;
  usuario_responsavel_id?: number;
  data_aquisicao?: string;
  valor_aquisicao?: string;
  garantia_ate?: string;
  observacoes?: string;
  // Campos de manutenção preventiva
  intervalo_manutencao_dias?: number;
  proxima_manutencao?: string;
  ultima_manutencao?: string;
}

export interface EquipmentUpdate {
  nome?: string;
  descricao?: string;
  tipo?: string;
  modelo_id?: number;
  numero_serie?: string;
  ip?: string;
  mac?: string;
  status?: string;
  localizacao?: string;
  departamento_id?: number;
  usuario_responsavel_id?: number;
  data_aquisicao?: string;
  valor_aquisicao?: string;
  garantia_ate?: string;
  observacoes?: string;
  ativo?: boolean;
}

// Interfaces para Suprimentos (Exemplo, pode precisar de ajuste)
// Interfaces para Suprimentos
export interface Supply {
  id: number;
  nome: string;
  descricao?: string;
  tipo: string;
  marca?: string;
  modelo?: string;
  codigo_interno?: string;
  unidade_medida: string;
  quantidade_atual: number;
  quantidade_minima: number;
  valor_unitario?: string;
  localizacao?: string;
  compatibilidade?: string[];
  fornecedor?: string;
  observacoes?: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface SupplyCreate {
  nome: string;
  descricao?: string;
  tipo: string;
  marca?: string;
  modelo?: string;
  codigo_interno?: string;
  unidade_medida?: string;
  quantidade_atual?: number;
  quantidade_minima?: number;
  valor_unitario?: string;
  localizacao?: string;
  compatibilidade?: string[];
  fornecedor?: string;
  observacoes?: string;
  ativo?: boolean;
}

export interface SupplyUpdate {
  nome?: string;
  descricao?: string;
  tipo?: string;
  marca?: string;
  modelo?: string;
  codigo_interno?: string;
  unidade_medida?: string;
  quantidade_atual?: number;
  quantidade_minima?: number;
  valor_unitario?: string;
  localizacao?: string;
  compatibilidade?: string[];
  fornecedor?: string;
  observacoes?: string;
  ativo?: boolean;
}

// Interfaces para Chamados (expandidas)
export interface Chamado {
  id: number;
  titulo: string;
  descricao: string;
  status: "ABERTO" | "EM_ANDAMENTO" | "RESOLVIDO" | "FECHADO";
  prioridade: "BAIXA" | "MEDIA" | "ALTA" | "CRITICA";
  solicitanteId?: number;
  responsavelId?: number;
  solicitante?: Usuario;
  responsavel?: Usuario;
  categoria?: string;
  equipamento_id?: number;
  equipamento?: Equipamento;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface ChamadoCreate {
  titulo: string;
  descricao: string;
  status?: string;
  prioridade?: string;
  solicitanteId?: number;
  responsavelId?: number;
  categoria?: string;
  equipamento_id?: number;
}

export interface ChamadoUpdate {
  titulo?: string;
  descricao?: string;
  status?: string;
  prioridade?: string;
  solicitanteId?: number;
  responsavelId?: number;
  categoria?: string;
  equipamento_id?: number;
}

// Interfaces para Comentários
export interface Comentario {
  id: number;
  conteudo: string;
  chamadoId: number;
  autorId: number;
  autor?: Usuario;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface ComentarioCreate {
  conteudo: string;
  chamadoId: number;
  autorId: number;
}

export interface ComentarioUpdate {
  conteudo: string;
}

// Interfaces para Notificações
export interface Notificacao {
  id: number;
  titulo: string;
  mensagem: string;
  tipo: "INFO" | "SUCESSO" | "AVISO" | "ERRO";
  lida: boolean;
  usuarioId: number;
  usuario?: Usuario;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface NotificacaoCreate {
  titulo: string;
  mensagem: string;
  tipo?: string;
  usuarioId: number;
}

export interface NotificacaoUpdate {
  lida?: boolean;
}

// Utilitário de autenticação exportado e utilizável em todo o app
// Nota: Com httpOnly cookies, não precisamos mais gerenciar tokens manualmente
export function getAuthToken(): string | null {
  // Deprecated: Token agora está em httpOnly cookie
  // Mantido para compatibilidade, mas sempre retorna null
  return null;
}

const request = async <T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> => {
  const url = `${API_BASE_URL}${endpoint}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options?.headers,
  };

  // ✅ Não precisamos mais adicionar Authorization header
  // O token é enviado automaticamente via cookie httpOnly

  // Confirmação global para operações de exclusão (DELETE)
  if (
    options?.method &&
    typeof options.method === "string" &&
    options.method.toUpperCase() === "DELETE" &&
    typeof window !== "undefined"
  ) {
    let message =
      "Tem certeza que deseja excluir este item? Esta ação não poderá ser desfeita.";
    try {
      const hdrs = headers as Record<string, string>;
      if (
        hdrs &&
        typeof hdrs["X-Confirm-Message"] === "string" &&
        hdrs["X-Confirm-Message"].trim().length > 0
      ) {
        message = hdrs["X-Confirm-Message"];
      }
    } catch {}

    // Usar o modal personalizado se disponível, senão fallback para window.confirm
    const { getGlobalConfirmFunction } = await import(
      "@/contexts/ConfirmContext"
    );
    const globalConfirm = getGlobalConfirmFunction();

    let proceed = false;
    if (globalConfirm) {
      proceed = await globalConfirm({
        title: "Confirmar exclusão",
        description: message,
        confirmText: "Excluir",
        cancelText: "Cancelar",
        variant: "destructive",
      });
    } else if (typeof window.confirm === "function") {
      proceed = window.confirm(message);
    }

    if (!proceed) {
      // Cancelar operação de exclusão de forma explícita
      throw new Error("Operação cancelada pelo usuário");
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: "include", // ✅ Sempre incluir cookies nas requisições
  });

  if (!response.ok) {
    let errorMessage = response.statusText;

    try {
      const errorData = await response.json();
      if (errorData.detail) {
        errorMessage = errorData.detail;
      }
    } catch {
      // Ignora erro de parse, usa statusText
    }

    throw new Error(`API Error: ${response.status} ${errorMessage}`);
  }

  if (response.status === 204) {
    return null as T;
  }

  return response.json();
};

// --- FUNÇÕES PARA EQUIPAMENTOS ---
export const getEquipments = async (): Promise<Equipment[]> => {
  return request<Equipment[]>("/api/equipamentos");
};

export const getEquipment = async (id: number): Promise<Equipment> => {
  return request<Equipment>(`/api/equipamentos/${id}`);
};

export const createEquipment = async (
  data: EquipmentCreate
): Promise<Equipment> => {
  return request<Equipment>("/api/equipamentos", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateEquipment = async (
  id: number,
  data: EquipmentUpdate
): Promise<Equipment> => {
  return request<Equipment>(`/api/equipamentos/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteEquipment = async (id: number): Promise<void> => {
  return request<void>(`/api/equipamentos/${id}`, {
    method: "DELETE",
  });
};

export const getSupplies = async (): Promise<Supply[]> => {
  return request<Supply[]>("/api/suprimentos");
};
export const createSupply = async (data: SupplyCreate): Promise<Supply> => {
  return request<Supply>("/api/suprimentos", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateSupply = async (
  id: number,
  data: SupplyUpdate
): Promise<Supply> => {
  return request<Supply>(`/api/suprimentos/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};
export const deleteSupply = async (id: number): Promise<void> => {
  return request<void>(`/api/suprimentos/${id}`, {
    method: "DELETE",
  });
};
// Chamados endpoints
export const getChamados = async (): Promise<Chamado[]> => {
  return request<Chamado[]>("/api/chamados");
};

export const getChamado = async (id: number): Promise<Chamado> => {
  return request<Chamado>(`/api/chamados/${id}`);
};

export const createChamado = async (data: ChamadoCreate): Promise<Chamado> => {
  return request<Chamado>("/api/chamados", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateChamado = async (
  id: number,
  data: ChamadoUpdate
): Promise<Chamado> => {
  return request<Chamado>(`/api/chamados/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteChamado = async (id: number): Promise<void> => {
  return request<void>(`/api/chamados/${id}`, {
    method: "DELETE",
  });
};

// Departamentos endpoints
export const getDepartamentos = async (): Promise<Departamento[]> => {
  return request<Departamento[]>("/api/departamentos");
};

// Adicionados: funções completas de Departamentos
export const getDepartamento = async (id: number): Promise<Departamento> => {
  return request<Departamento>(`/api/departamentos/${id}`);
};

export const createDepartamento = async (
  data: DepartamentoCreate
): Promise<Departamento> => {
  return request<Departamento>("/api/departamentos", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateDepartamento = async (
  id: number,
  data: DepartamentoUpdate
): Promise<Departamento> => {
  return request<Departamento>(`/api/departamentos/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteDepartamento = async (id: number): Promise<void> => {
  return request<void>(`/api/departamentos/${id}`, {
    method: "DELETE",
  });
};

export const getUsuarios = async (): Promise<Usuario[]> => {
  return request<Usuario[]>("/api/usuarios");
};

export const getUsuario = async (id: number): Promise<Usuario> => {
  return request<Usuario>(`/api/usuarios/${id}`);
};

export const createUsuario = async (data: UsuarioCreate): Promise<Usuario> => {
  return request<Usuario>("/api/usuarios", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateUsuario = async (
  id: number,
  data: UsuarioUpdate
): Promise<Usuario> => {
  return request<Usuario>(`/api/usuarios/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

// Nova função: atualizar funções (roles) do usuário
export const updateUsuarioFuncoes = async (
  id: number,
  funcao_ids: number[]
): Promise<Usuario> => {
  return request<Usuario>(`/api/usuarios/${id}/funcoes`, {
    method: "PUT",
    body: JSON.stringify({ funcao_ids }),
  });
};

export const deleteUsuario = async (id: number): Promise<void> => {
  return request<void>(`/api/usuarios/${id}`, {
    method: "DELETE",
  });
};

export const toggleUsuarioStatus = async (id: number): Promise<Usuario> => {
  return request<Usuario>(`/api/usuarios/${id}/toggle-status`, {
    method: "PATCH",
  });
};

export const changeUsuarioPassword = async (
  id: number,
  newPassword: string
): Promise<Usuario> => {
  return request<Usuario>(
    `/api/usuarios/${id}/change-password?new_password=${encodeURIComponent(
      newPassword
    )}`,
    {
      method: "PATCH",
    }
  );
};

// Comentários endpoints
export const getComentariosChamado = async (
  chamadoId: number
): Promise<Comentario[]> => {
  return request<Comentario[]>(`/api/chamados/${chamadoId}/comentarios`);
};

export const createComentario = async (data: any): Promise<any> => {
  return request<any>("/api/comentarios", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateComentario = async (
  id: number,
  data: ComentarioUpdate
): Promise<Comentario> => {
  return request<Comentario>(`/api/comentarios/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteComentario = async (id: number): Promise<void> => {
  return request<void>(`/api/comentarios/${id}`, {
    method: "DELETE",
  });
};

// Notificações endpoints
export const getNotificacoes = async (): Promise<Notificacao[]> => {
  return request<Notificacao[]>("/api/notificacoes");
};

export const getNotificacoesUsuario = async (
  usuarioId: number
): Promise<Notificacao[]> => {
  // O backend já filtra automaticamente por role do usuário autenticado
  return request<Notificacao[]>("/api/notificacoes");
};

// ===== AUTENTICAÇÃO =====

// Função para fazer login (agora usa httpOnly cookies)
export const login = async (credentials: LoginRequest): Promise<Token> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // ✅ IMPORTANTE: Incluir cookies na requisição
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const error = await response.json();

    // Tratar erros de validação (422)
    if (response.status === 422 && Array.isArray(error.detail)) {
      const validationErrors = error.detail.map((err: any) => {
        if (err.loc && err.loc.includes("email")) {
          return "Por favor, insira um endereço de email válido.";
        }
        return err.msg || "Dados inválidos";
      });
      throw new Error(validationErrors[0] || "Dados de entrada inválidos");
    }

    throw new Error(error.detail || "Erro ao fazer login");
  }

  const data = await response.json();

  // ✅ Token agora está no cookie httpOnly, não no response body
  // Retornar um objeto compatível com Token (sem access_token)
  return {
    access_token: "", // Não usado mais, token está no cookie
    token_type: data.token_type,
    user: data.user,
  };
};

// Função para obter dados do usuário autenticado (agora usa cookie)
export const getCurrentUser = async (): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // ✅ Incluir cookies (token está no cookie httpOnly)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Erro ao obter dados do usuário");
  }

  return response.json();
};

// Função para fazer logout (limpar cookie no servidor)
export const logout = async () => {
  try {
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include", // ✅ Incluir cookies
    });
  } catch (error) {
    console.error("Erro ao fazer logout:", error);
  }

  // Limpar dados locais (apenas user_data, não há mais auth_token no localStorage)
  localStorage.removeItem("user_data");
};

// Função para verificar se o usuário está autenticado
// Nota: Com httpOnly cookies, não podemos verificar diretamente via JS
// A verificação real é feita no servidor ao tentar acessar recursos protegidos
export const isAuthenticated = (): boolean => {
  // Verificar se há dados do usuário salvos (indicador de sessão ativa)
  const userData = localStorage.getItem("user_data");
  return !!userData;
};

// ===== PESSOAS =====

// Função para listar todas as pessoas
export const getPessoas = async (): Promise<Pessoa[]> => {
  return request<Pessoa[]>("/api/pessoas");
};

// Função para obter uma pessoa específica
export const getPessoa = async (id: number): Promise<Pessoa> => {
  return request<Pessoa>(`/api/pessoas/${id}`);
};

// Função para criar uma nova pessoa
export const createPessoa = async (data: PessoaCreate): Promise<Pessoa> => {
  return request<Pessoa>("/api/pessoas", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// Função para atualizar uma pessoa
export const updatePessoa = async (
  id: number,
  data: PessoaUpdate
): Promise<Pessoa> => {
  return request<Pessoa>(`/api/pessoas/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

// Função para deletar uma pessoa
export const deletePessoa = async (id: number): Promise<void> => {
  return request<void>(`/api/pessoas/${id}`, {
    method: "DELETE",
  });
};

// Função para conceder acesso (transformar pessoa em usuário)
export const concederAcesso = async (
  pessoaId: number,
  data: ConcederAcessoRequest
): Promise<Usuario> => {
  return request<Usuario>(`/api/pessoas/${pessoaId}/conceder-acesso`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// ===== MARCAS =====

export const getMarcas = async (ativo?: boolean): Promise<Marca[]> => {
  const params = ativo !== undefined ? `?ativo=${ativo}` : "";
  return request<Marca[]>(`/api/marcas${params}`);
};

export const getMarca = async (id: number): Promise<Marca> => {
  return request<Marca>(`/api/marcas/${id}`);
};

export const createMarca = async (data: MarcaCreate): Promise<Marca> => {
  return request<Marca>("/api/marcas", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateMarca = async (
  id: number,
  data: MarcaUpdate
): Promise<Marca> => {
  return request<Marca>(`/api/marcas/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteMarca = async (id: number): Promise<void> => {
  return request<void>(`/api/marcas/${id}`, {
    method: "DELETE",
  });
};

// ===== MODELOS =====

export const getModelos = async (
  marcaId?: number,
  ativo?: boolean
): Promise<Modelo[]> => {
  const params = new URLSearchParams();
  if (marcaId !== undefined) params.append("marca_id", marcaId.toString());
  if (ativo !== undefined) params.append("ativo", ativo.toString());

  const queryString = params.toString();
  return request<Modelo[]>(
    `/api/modelos${queryString ? `?${queryString}` : ""}`
  );
};

export const getModelo = async (id: number): Promise<Modelo> => {
  return request<Modelo>(`/api/modelos/${id}`);
};

export const createModelo = async (data: ModeloCreate): Promise<Modelo> => {
  return request<Modelo>("/api/modelos", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateModelo = async (
  id: number,
  data: ModeloUpdate
): Promise<Modelo> => {
  return request<Modelo>(`/api/modelos/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteModelo = async (id: number): Promise<void> => {
  return request<void>(`/api/modelos/${id}`, {
    method: "DELETE",
  });
};

export const createNotificacao = async (
  data: NotificacaoCreate
): Promise<Notificacao> => {
  return request<Notificacao>("/api/notificacoes", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const marcarNotificacaoLida = async (id: number): Promise<any> => {
  return request<any>(`/api/notificacoes/${id}/marcar-lida`, {
    method: "POST",
  });
};

export const marcarTodasNotificacoesLidas = async (
  usuarioId: number
): Promise<void> => {
  return request<void>("/api/notificacoes/marcar-todas-lidas", {
    method: "POST",
  });
};

// ===== PERMISSÕES =====

export const getPermissoes = async (): Promise<Permissao[]> => {
  return request<Permissao[]>("/api/permissoes");
};

export const getPermissao = async (id: number): Promise<Permissao> => {
  return request<Permissao>(`/api/permissoes/${id}`);
};

export const createPermissao = async (
  data: PermissaoCreate
): Promise<Permissao> => {
  return request<Permissao>("/api/permissoes", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updatePermissao = async (
  id: number,
  data: PermissaoUpdate
): Promise<Permissao> => {
  return request<Permissao>(`/api/permissoes/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deletePermissao = async (id: number): Promise<void> => {
  return request<void>(`/api/permissoes/${id}`, {
    method: "DELETE",
  });
};

// ===== AVISOS =====

export const getAvisos = async (params?: {
  skip?: number;
  limit?: number;
  ativo?: boolean;
}): Promise<Aviso[]> => {
  const searchParams = new URLSearchParams();
  if (params?.skip !== undefined)
    searchParams.append("skip", params.skip.toString());
  if (params?.limit !== undefined)
    searchParams.append("limit", params.limit.toString());
  if (params?.ativo !== undefined)
    searchParams.append("ativo", params.ativo.toString());

  const url = `/api/avisos${
    searchParams.toString() ? `?${searchParams.toString()}` : ""
  }`;
  return request<Aviso[]>(url);
};

export const getAviso = async (id: number): Promise<Aviso> => {
  return request<Aviso>(`/api/avisos/${id}`);
};

export const createAviso = async (data: AvisoCreate): Promise<Aviso> => {
  return request<Aviso>("/api/avisos", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateAviso = async (
  id: number,
  data: AvisoUpdate
): Promise<Aviso> => {
  return request<Aviso>(`/api/avisos/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteAviso = async (id: number): Promise<void> => {
  return request<void>(`/api/avisos/${id}`, {
    method: "DELETE",
  });
};

// ===== FUNÇÕES =====

export const getFuncoes = async (): Promise<Funcao[]> => {
  return request<Funcao[]>("/api/funcoes");
};

export const getFuncao = async (id: number): Promise<Funcao> => {
  return request<Funcao>(`/api/funcoes/${id}`);
};

export const createFuncao = async (data: FuncaoCreate): Promise<Funcao> => {
  return request<Funcao>("/api/funcoes", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateFuncao = async (
  id: number,
  data: FuncaoUpdate
): Promise<Funcao> => {
  return request<Funcao>(`/api/funcoes/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteFuncao = async (
  id: number,
  confirmMessage?: string
): Promise<void> => {
  return request<void>(`/api/funcoes/${id}`, {
    method: "DELETE",
    headers: confirmMessage
      ? { "X-Confirm-Message": confirmMessage }
      : undefined,
  });
};

// Instância da API para uso geral
export const api = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, data?: any) =>
    request<T>(url, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    }),
  put: <T>(url: string, data?: any) =>
    request<T>(url, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    }),
  delete: <T>(url: string, options?: { headers?: Record<string, string> }) =>
    request<T>(url, {
      method: "DELETE",
      headers: options?.headers,
    }),
};
