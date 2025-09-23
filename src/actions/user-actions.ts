export interface User {
  id: string
  name: string
  email: string
  department?: string
}

// Mock data para usuários - pode ser substituído por uma chamada real à API
const mockUsers: User[] = [
  { id: '1', name: 'João Silva', email: 'joao@empresa.com', department: 'TI' },
  { id: '2', name: 'Maria Santos', email: 'maria@empresa.com', department: 'Administração' },
  { id: '3', name: 'Pedro Costa', email: 'pedro@empresa.com', department: 'Financeiro' },
  { id: '4', name: 'Ana Oliveira', email: 'ana@empresa.com', department: 'RH' },
]

export const userActions = {
  // Buscar todos os usuários
  async getUsers(): Promise<User[]> {
    try {
      // Por enquanto retorna dados mock
      // Futuramente pode ser substituído por uma chamada real à API
      return mockUsers
    } catch (error) {
      console.error('Erro ao buscar usuários:', error)
      throw error
    }
  },

  // Buscar usuário por ID
  async getUserById(id: string): Promise<User | undefined> {
    try {
      return mockUsers.find(user => user.id === id)
    } catch (error) {
      console.error('Erro ao buscar usuário:', error)
      throw error
    }
  }
}

// Hook para usar as actions de usuário
export function useUserActions() {
  return {
    users: mockUsers,
    getUsers: userActions.getUsers,
    getUserById: userActions.getUserById
  }
}