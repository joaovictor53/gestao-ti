import { inventoryService, type Equipment as ServiceEquipment } from '@/services/inventoryService'

export interface Equipment {
  id: string
  nome: string
  tipo: string
  marca: string
  modelo: string
  numero_serie: string
  status: 'ativo' | 'inativo' | 'manutencao'
  localizacao: string
  data_aquisicao: string
  valor_aquisicao: number
  observacoes?: string
  created_at: string
  updated_at: string
}

export interface CreateEquipmentData {
  nome: string
  tipo: string
  marca: string
  modelo: string
  numero_serie: string
  status: 'ativo' | 'inativo' | 'manutencao'
  localizacao: string
  data_aquisicao: string
  valor_aquisicao: number
  observacoes?: string
}

export interface UpdateEquipmentData extends Partial<CreateEquipmentData> {
  id: string
}

export interface EquipmentFilters {
  search?: string
  tipo?: string
  status?: 'ativo' | 'inativo' | 'manutencao'
  localizacao?: string
}

export interface EquipmentStats {
  total: number
  ativos: number
  inativos: number
  manutencao: number
  valor_total: number
}

export const equipmentActions = {
  // Buscar todos os equipamentos
  async getEquipments(filters?: EquipmentFilters): Promise<Equipment[]> {
    try {
      return await inventoryService.getEquipments(filters)
    } catch (error) {
      console.error('Erro ao buscar equipamentos:', error)
      throw error
    }
  },

  // Buscar equipamento por ID
  async getEquipmentById(id: string): Promise<Equipment> {
    try {
      return await inventoryService.getEquipmentById(id)
    } catch (error) {
      console.error('Erro ao buscar equipamento:', error)
      throw error
    }
  },

  // Criar novo equipamento
  async createEquipment(data: CreateEquipmentData): Promise<Equipment> {
    try {
      return await inventoryService.createEquipment(data)
    } catch (error) {
      console.error('Erro ao criar equipamento:', error)
      throw error
    }
  },

  // Atualizar equipamento
  async updateEquipment(data: UpdateEquipmentData): Promise<Equipment> {
    try {
      return await inventoryService.updateEquipment(data.id, data)
    } catch (error) {
      console.error('Erro ao atualizar equipamento:', error)
      throw error
    }
  },

  // Deletar equipamento
  async deleteEquipment(id: number): Promise<void> {
    try {
      await inventoryService.deleteEquipment(id)
    } catch (error) {
      console.error('Erro ao deletar equipamento:', error)
      throw error
    }
  },

  // Buscar estatísticas dos equipamentos
  async getEquipmentStats(): Promise<EquipmentStats> {
    try {
      return await inventoryService.getEquipmentStats()
    } catch (error) {
      console.error('Erro ao buscar estatísticas dos equipamentos:', error)
      throw error
    }
  },

  // Buscar manutenções de um equipamento
  async getEquipmentMaintenances(equipmentId: string) {
    try {
      return await inventoryService.getEquipmentMaintenances(equipmentId)
    } catch (error) {
      console.error('Erro ao buscar manutenções do equipamento:', error)
      throw error
    }
  }
}

// Mock data para equipamentos
const mockEquipments: Equipment[] = [
  {
    id: '1',
    nome: 'Notebook Dell Inspiron',
    tipo: 'Notebook',
    marca: 'Dell',
    modelo: 'Inspiron 15 3000',
    numero_serie: 'DL123456789',
    status: 'ativo',
    localizacao: 'Sala TI',
    data_aquisicao: '2023-01-15',
    valor_aquisicao: 2500.00,
    observacoes: 'Equipamento em bom estado',
    created_at: '2023-01-15T10:00:00Z',
    updated_at: '2023-01-15T10:00:00Z'
  },
  {
    id: '2',
    nome: 'Desktop HP ProDesk',
    tipo: 'Computador',
    marca: 'HP',
    modelo: 'ProDesk 400 G7',
    numero_serie: 'HP987654321',
    status: 'ativo',
    localizacao: 'Recepção',
    data_aquisicao: '2023-02-20',
    valor_aquisicao: 3200.00,
    created_at: '2023-02-20T10:00:00Z',
    updated_at: '2023-02-20T10:00:00Z'
  }
]

// Hook para usar as actions de equipamentos
export function useEquipmentActions() {
  return {
    equipment: mockEquipments,
    getEquipments: equipmentActions.getEquipments,
    getEquipmentById: equipmentActions.getEquipmentById,
    createEquipment: equipmentActions.createEquipment,
    updateEquipment: equipmentActions.updateEquipment,
    deleteEquipment: equipmentActions.deleteEquipment,
    getEquipmentStats: equipmentActions.getEquipmentStats,
    getEquipmentMaintenances: equipmentActions.getEquipmentMaintenances
  }
}