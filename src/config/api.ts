// Configuração da API
const getApiBaseUrl = () => {
  // Detectar automaticamente o IP da rede
  const hostname = window.location.hostname
  
  // Se estiver rodando localmente, usar localhost
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:8000'
  }
  
  // Se estiver acessando via IP da rede, usar o mesmo IP para a API
  return `http://${hostname}:8000`
}

export const API_BASE_URL = getApiBaseUrl()

// Headers padrão para requisições
export const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token')
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}

// Configurações de timeout
export const API_TIMEOUT = 10000 // 10 segundos

// URLs específicas
export const API_ENDPOINTS = {
  auth: {
    login: '/api/auth/login',
    me: '/api/auth/me'
  },
  chamados: {
    list: '/api/chamados',
    create: '/api/chamados',
    get: (id: number) => `/api/chamados/${id}`
  },
  almoxarifado: {
    materiais: '/api/almoxarifado/materiais',
    material: (id: number) => `/api/almoxarifado/materiais/${id}`,
    movimentacoes: '/api/almoxarifado/movimentacoes',
    estoqueBaixo: '/api/almoxarifado/relatorio/estoque-baixo'
  }
}