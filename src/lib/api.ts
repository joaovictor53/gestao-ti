const API_BASE_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:8000' 
  : `http://${window.location.hostname}:8000`

// Interfaces para Autenticação
export interface LoginRequest {
  email: string
  senha: string
}

export interface Token {
  access_token: string
  token_type: string
}

export interface AuthUser {
  id: number
  nome: string
  email: string
  tipo: string
  departamento_id?: number
  departamento?: Departamento
}

// Interfaces para Departamentos
export interface Departamento {
  id: number
  nome: string
  descricao?: string
  criadoEm: string
  atualizadoEm?: string
}

export interface DepartamentoCreate {
  nome: string
  descricao?: string
}

export interface DepartamentoUpdate {
  nome?: string
  descricao?: string
}

// Interfaces para Usuários
export interface Usuario {
  id: number
  nome: string
  email: string
  ativo?: string
  departamento_id?: number
  departamento?: Departamento
  criadoEm: string
  atualizadoEm?: string
}

export interface UsuarioCreate {
  nome: string
  email: string
  senha: string
  tipo?: string
  departamento_id?: number
}

export interface UsuarioUpdate {
  nome?: string
  email?: string
  departamento_id?: number
}

// Interfaces para Pessoas
export interface Pessoa {
  id: number
  nome: string
  email: string
  tipo: 'COLABORADOR' | 'VISITANTE' | 'PRESTADOR_SERVICO' | 'TERCEIRO'
  documento?: string
  empresa?: string
  departamento_id?: number
  departamento?: Departamento
  ativo: boolean
  usuario?: Usuario
  criadoEm: string
  atualizadoEm?: string
}

export interface PessoaCreate {
  nome: string
  email: string
  tipo: 'COLABORADOR' | 'VISITANTE' | 'PRESTADOR_SERVICO' | 'TERCEIRO'
  documento?: string
  empresa?: string
  departamento_id?: number
}

export interface PessoaUpdate {
  nome?: string
  email?: string
  tipo?: 'COLABORADOR' | 'VISITANTE' | 'PRESTADOR_SERVICO' | 'TERCEIRO'
  documento?: string
  empresa?: string
  departamento_id?: number
  ativo?: boolean
}

export interface ConcederAcessoRequest {
  tipo: string
  senha: string
}

// Interfaces para Chamados (expandidas)
export interface Chamado {
  id: number
  titulo: string
  descricao: string
  status: 'ABERTO' | 'EM_ANDAMENTO' | 'RESOLVIDO' | 'FECHADO'
  prioridade: 'BAIXA' | 'MEDIA' | 'ALTA' | 'CRITICA'
  solicitanteId?: number
  responsavelId?: number
  solicitante?: Usuario
  responsavel?: Usuario
  criadoEm: string
  atualizadoEm?: string
}

export interface ChamadoCreate {
  titulo: string
  descricao: string
  status?: string
  prioridade?: string
  solicitanteId?: number
  responsavelId?: number
}

export interface ChamadoUpdate {
  titulo?: string
  descricao?: string
  status?: string
  prioridade?: string
  solicitanteId?: number
  responsavelId?: number
}

// Interfaces para Comentários
export interface Comentario {
  id: number
  conteudo: string
  chamadoId: number
  autorId: number
  autor?: Usuario
  criadoEm: string
  atualizadoEm?: string
}

export interface ComentarioCreate {
  conteudo: string
  chamadoId: number
  autorId: number
}

export interface ComentarioUpdate {
  conteudo: string
}

// Interfaces para Notificações
export interface Notificacao {
  id: number
  titulo: string
  mensagem: string
  tipo: 'INFO' | 'SUCESSO' | 'AVISO' | 'ERRO'
  lida: boolean
  usuarioId: number
  usuario?: Usuario
  criadoEm: string
  atualizadoEm?: string
}

export interface NotificacaoCreate {
  titulo: string
  mensagem: string
  tipo?: string
  usuarioId: number
}

export interface NotificacaoUpdate {
  lida?: boolean
}

const request = async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
  const url = `${API_BASE_URL}${endpoint}`
  const token = getAuthToken()
  
  // Debug logs
  console.log('🔍 Request Debug:', {
    endpoint,
    url,
    hasToken: !!token,
    tokenPreview: token ? `${token.substring(0, 20)}...` : 'No token',
    method: options?.method || 'GET'
  })
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options?.headers,
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  console.log('📤 Request Headers:', headers)
  
  const response = await fetch(url, {
    ...options,
    headers, // garantir que nossos headers (com Authorization) prevaleçam
  })

  console.log('📥 Response Status:', response.status, response.statusText)

  if (!response.ok) {
    let errorMessage = response.statusText
    
    try {
      const errorData = await response.json()
      console.log('❌ Error Data:', errorData)
      if (errorData.detail) {
        errorMessage = errorData.detail
      }
    } catch {
      // Se não conseguir fazer parse do JSON, usa statusText
    }
    
    throw new Error(`API Error: ${response.status} ${errorMessage}`)
  }

  if (response.status === 204) {
    return null as T
  }

  return response.json()
}

// Chamados endpoints
export const getChamados = async (): Promise<Chamado[]> => {
  return request<Chamado[]>('/api/chamados')
}

export const getChamado = async (id: number): Promise<Chamado> => {
  return request<Chamado>(`/api/chamados/${id}`)
}

export const createChamado = async (data: ChamadoCreate): Promise<Chamado> => {
  return request<Chamado>('/api/chamados', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const updateChamado = async (id: number, data: ChamadoUpdate): Promise<Chamado> => {
  return request<Chamado>(`/api/chamados/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export const deleteChamado = async (id: number): Promise<void> => {
  return request<void>(`/api/chamados/${id}`, {
    method: 'DELETE',
  })
}

// Departamentos endpoints
export const getDepartamentos = async (): Promise<Departamento[]> => {
  return request<Departamento[]>('/api/departamentos')
}

export const getDepartamento = async (id: number): Promise<Departamento> => {
  return request<Departamento>(`/api/departamentos/${id}`)
}

export const createDepartamento = async (data: DepartamentoCreate): Promise<Departamento> => {
  return request<Departamento>('/api/departamentos', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const updateDepartamento = async (id: number, data: DepartamentoUpdate): Promise<Departamento> => {
  return request<Departamento>(`/api/departamentos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export const deleteDepartamento = async (id: number): Promise<void> => {
  return request<void>(`/api/departamentos/${id}`, {
    method: 'DELETE',
  })
}

// Usuários endpoints
export const getUsuarios = async (): Promise<Usuario[]> => {
  return request<Usuario[]>('/api/usuarios')
}

export const getUsuario = async (id: number): Promise<Usuario> => {
  return request<Usuario>(`/api/usuarios/${id}`)
}

export const createUsuario = async (data: UsuarioCreate): Promise<Usuario> => {
  return request<Usuario>('/api/usuarios', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const updateUsuario = async (id: number, data: UsuarioUpdate): Promise<Usuario> => {
  return request<Usuario>(`/api/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export const deleteUsuario = async (id: number): Promise<void> => {
  return request<void>(`/api/usuarios/${id}`, {
    method: 'DELETE',
  })
}

export const toggleUsuarioStatus = async (id: number): Promise<Usuario> => {
  return request<Usuario>(`/api/usuarios/${id}/toggle-status`, {
    method: 'PATCH',
  })
}

export const changeUsuarioPassword = async (id: number, newPassword: string): Promise<Usuario> => {
  return request<Usuario>(`/api/usuarios/${id}/change-password?new_password=${encodeURIComponent(newPassword)}`, {
    method: 'PATCH',
  })
}

// Comentários endpoints
export const getComentariosChamado = async (chamadoId: number): Promise<Comentario[]> => {
  return request<Comentario[]>(`/api/chamados/${chamadoId}/comentarios`)
}

export const createComentario = async (data: ComentarioCreate): Promise<Comentario> => {
  return request<Comentario>('/api/comentarios', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const updateComentario = async (id: number, data: ComentarioUpdate): Promise<Comentario> => {
  return request<Comentario>(`/api/comentarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export const deleteComentario = async (id: number): Promise<void> => {
  return request<void>(`/api/comentarios/${id}`, {
    method: 'DELETE',
  })
}

// Notificações endpoints
export const getNotificacoes = async (): Promise<Notificacao[]> => {
  return request<Notificacao[]>('/api/notificacoes')
}

export const getNotificacoesUsuario = async (usuarioId: number): Promise<Notificacao[]> => {
  // O backend já filtra automaticamente por role do usuário autenticado
  return request<Notificacao[]>('/api/notificacoes')
}

// ===== AUTENTICAÇÃO =====

// Função para fazer login
export const login = async (credentials: LoginRequest): Promise<Token> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Erro ao fazer login')
  }

  return response.json()
}

// Função para obter dados do usuário autenticado
export const getCurrentUser = async (token: string): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Erro ao obter dados do usuário')
  }

  return response.json()
}

// Função para fazer logout (limpar token local)
export const logout = () => {
  localStorage.removeItem('auth_token')
  localStorage.removeItem('user_data')
}

// Função para verificar se o usuário está autenticado
export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem('auth_token')
  return !!token
}

// ===== PESSOAS =====

// Função para listar todas as pessoas
export const getPessoas = async (): Promise<Pessoa[]> => {
  return request<Pessoa[]>('/api/pessoas')
}

// Função para obter uma pessoa específica
export const getPessoa = async (id: number): Promise<Pessoa> => {
  return request<Pessoa>(`/api/pessoas/${id}`)
}

// Função para criar uma nova pessoa
export const createPessoa = async (data: PessoaCreate): Promise<Pessoa> => {
  return request<Pessoa>('/api/pessoas', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// Função para atualizar uma pessoa
export const updatePessoa = async (id: number, data: PessoaUpdate): Promise<Pessoa> => {
  return request<Pessoa>(`/api/pessoas/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

// Função para deletar uma pessoa
export const deletePessoa = async (id: number): Promise<void> => {
  return request<void>(`/api/pessoas/${id}`, {
    method: 'DELETE',
  })
}

// Função para conceder acesso (transformar pessoa em usuário)
export const concederAcesso = async (pessoaId: number, data: ConcederAcessoRequest): Promise<Usuario> => {
  return request<Usuario>(`/api/pessoas/${pessoaId}/conceder-acesso`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
}

// Função para obter o token do localStorage
export const getAuthToken = (): string | null => {
  const token = localStorage.getItem('auth_token')
  console.log('🔑 getAuthToken called:', {
    hasToken: !!token,
    tokenLength: token?.length || 0,
    tokenPreview: token ? `${token.substring(0, 20)}...` : 'No token found'
  })
  return token
}

export const createNotificacao = async (data: NotificacaoCreate): Promise<Notificacao> => {
  return request<Notificacao>('/api/notificacoes', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const marcarNotificacaoLida = async (id: number): Promise<Notificacao> => {
  return request<Notificacao>(`/api/notificacoes/${id}/marcar-lida`, {
    method: 'POST',
  })
}

export const marcarTodasNotificacoesLidas = async (usuarioId: number): Promise<void> => {
  return request<void>('/api/notificacoes/marcar-todas-lidas', {
    method: 'POST',
  })
}

// Instância da API para uso geral
export const api = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, data?: any) => request<T>(url, {
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  }),
  put: <T>(url: string, data?: any) => request<T>(url, {
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  }),
  delete: <T>(url: string) => request<T>(url, {
    method: 'DELETE',
  }),
}