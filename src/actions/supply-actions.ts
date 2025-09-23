import { inventoryService, type Supply as ServiceSupply } from '@/services/inventoryService'

export interface Supply {
  id: string
  nome: string
  categoria: string
  unidade_medida: string
  quantidade_atual: number
  quantidade_minima: number
  preco_unitario: number
  fornecedor?: string
  localizacao: string
  observacoes?: string
  created_at: string
  updated_at: string
}

export interface CreateSupplyData {
  nome: string
  categoria: string
  unidade_medida: string
  quantidade_atual: number
  quantidade_minima: number
  preco_unitario: number
  fornecedor?: string
  localizacao: string
  observacoes?: string
}

export interface UpdateSupplyData extends Partial<CreateSupplyData> {
  id: string
}

export interface SupplyFilters {
  search?: string
  categoria?: string
  localizacao?: string
  estoque_baixo?: boolean
}

export interface SupplyStats {
  total: number
  estoque_baixo: number
  valor_total: number
  categorias: number
}

export interface StockUpdateData {
  quantidade: number
  tipo: 'entrada' | 'saida'
  motivo?: string
}

export const supplyActions = {
  // Buscar todos os suprimentos
  async getSupplies(filters?: SupplyFilters): Promise<Supply[]> {
    try {
      return await inventoryService.getSupplies(filters)
    } catch (error) {
      console.error('Erro ao buscar suprimentos:', error)
      throw error
    }
  },

  // Buscar suprimento por ID
  async getSupplyById(id: string): Promise<Supply> {
    try {
      return await inventoryService.getSupplyById(id)
    } catch (error) {
      console.error('Erro ao buscar suprimento:', error)
      throw error
    }
  },

  // Criar novo suprimento
  async createSupply(data: CreateSupplyData): Promise<Supply> {
    try {
      return await inventoryService.createSupply(data)
    } catch (error) {
      console.error('Erro ao criar suprimento:', error)
      throw error
    }
  },

  // Atualizar suprimento
  async updateSupply(data: UpdateSupplyData): Promise<Supply> {
    try {
      return await inventoryService.updateSupply(data.id, data)
    } catch (error) {
      console.error('Erro ao atualizar suprimento:', error)
      throw error
    }
  },

  // Deletar suprimento
  async deleteSupply(id: string): Promise<void> {
    try {
      await inventoryService.deleteSupply(id)
    } catch (error) {
      console.error('Erro ao deletar suprimento:', error)
      throw error
    }
  },

  // Atualizar estoque
  async updateStock(id: string, data: StockUpdateData): Promise<Supply> {
    try {
      return await inventoryService.updateStock(id, data)
    } catch (error) {
      console.error('Erro ao atualizar estoque:', error)
      throw error
    }
  },

  // Buscar estatísticas dos suprimentos
  async getSupplyStats(): Promise<SupplyStats> {
    try {
      return await inventoryService.getSupplyStats()
    } catch (error) {
      console.error('Erro ao buscar estatísticas dos suprimentos:', error)
      throw error
    }
  },

  // Buscar suprimentos com estoque baixo
  async getLowStockSupplies(): Promise<Supply[]> {
    try {
      return await inventoryService.getLowStockSupplies()
    } catch (error) {
      console.error('Erro ao buscar suprimentos com estoque baixo:', error)
      throw error
    }
  }
}

// Mock data para suprimentos
const mockSupplies: Supply[] = [
  {
    id: '1',
    nome: 'Papel A4',
    categoria: 'Papelaria',
    unidade_medida: 'Resma',
    quantidade_atual: 50,
    quantidade_minima: 10,
    preco_unitario: 25.00,
    fornecedor: 'Papelaria Central',
    localizacao: 'Almoxarifado',
    observacoes: 'Papel branco 75g',
    created_at: '2023-01-15T10:00:00Z',
    updated_at: '2023-01-15T10:00:00Z'
  },
  {
    id: '2',
    nome: 'Toner HP LaserJet',
    categoria: 'Impressão',
    unidade_medida: 'Unidade',
    quantidade_atual: 3,
    quantidade_minima: 5,
    preco_unitario: 180.00,
    fornecedor: 'TechSupply',
    localizacao: 'Sala TI',
    observacoes: 'Compatível com HP LaserJet Pro',
    created_at: '2023-02-10T10:00:00Z',
    updated_at: '2023-02-10T10:00:00Z'
  }
]

// Hook para usar as actions de suprimentos
export function useSupplyActions() {
  return {
    supplies: mockSupplies,
    getSupplies: supplyActions.getSupplies,
    getSupplyById: supplyActions.getSupplyById,
    createSupply: supplyActions.createSupply,
    updateSupply: supplyActions.updateSupply,
    deleteSupply: supplyActions.deleteSupply,
    updateStock: supplyActions.updateStock,
    getSupplyStats: supplyActions.getSupplyStats,
    getLowStockSupplies: supplyActions.getLowStockSupplies
  }
}