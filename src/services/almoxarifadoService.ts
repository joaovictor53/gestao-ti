import { API_BASE_URL } from '../config/api'

interface Material {
  id: number
  nome: string
  codigo_interno: string
  categoria: 'MATERIAL_EXPEDIENTE' | 'MATERIAL_LIMPEZA'
  unidade_medida: string
  quantidade_atual: number
  quantidade_minima: number
  preco_unitario?: number
  fornecedor?: string
  localizacao?: string
  ativo: boolean
  criadoEm: string
  atualizadoEm: string
}

interface MovimentacaoEstoque {
  material_id: number
  tipo: 'ENTRADA' | 'SAIDA'
  quantidade: number
  motivo: string
}

class AlmoxarifadoService {
  private getAuthHeaders() {
    const token = localStorage.getItem('auth_token')
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  }

  async getMateriais(categoria?: string, ativo?: boolean): Promise<Material[]> {
    try {
      const params = new URLSearchParams()
      if (categoria) params.append('categoria', categoria)
      if (ativo !== undefined) params.append('ativo', ativo.toString())
      
      const response = await fetch(`${API_BASE_URL}/api/almoxarifado/materiais?${params}`, {
        headers: this.getAuthHeaders()
      })
      
      if (!response.ok) {
        throw new Error(`Erro ao buscar materiais: ${response.statusText}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Erro ao buscar materiais:', error)
      throw error
    }
  }

  async getMaterial(id: number): Promise<Material> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/almoxarifado/materiais/${id}`, {
        headers: this.getAuthHeaders()
      })
      
      if (!response.ok) {
        throw new Error(`Erro ao buscar material: ${response.statusText}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Erro ao buscar material:', error)
      throw error
    }
  }

  async criarMovimentacao(movimentacao: MovimentacaoEstoque): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/almoxarifado/movimentacoes`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(movimentacao)
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || `Erro ao criar movimentação: ${response.statusText}`)
      }
    } catch (error) {
      console.error('Erro ao criar movimentação:', error)
      throw error
    }
  }

  async atualizarEstoque(materialId: number, quantidade: number, operacao: 'add' | 'subtract', motivo: string = ''): Promise<void> {
    const tipo = operacao === 'add' ? 'ENTRADA' : 'SAIDA'
    const motivoFinal = motivo || (operacao === 'add' ? 'Entrada manual' : 'Saída manual')
    
    await this.criarMovimentacao({
      material_id: materialId,
      tipo,
      quantidade,
      motivo: motivoFinal
    })
  }

  async getEstoqueBaixo(): Promise<Material[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/almoxarifado/relatorio/estoque-baixo`, {
        headers: this.getAuthHeaders()
      })
      
      if (!response.ok) {
        throw new Error(`Erro ao buscar estoque baixo: ${response.statusText}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Erro ao buscar estoque baixo:', error)
      throw error
    }
  }

  // Converter dados do backend para o formato usado no frontend
  convertToSupplyFormat(material: Material) {
    const getIcon = (categoria: string) => {
      switch (categoria) {
        case 'MATERIAL_EXPEDIENTE':
          return 'Package'
        case 'MATERIAL_LIMPEZA':
          return 'Package'
        default:
          return 'Package'
      }
    }

    const getStatus = (quantidadeAtual: number, quantidadeMinima: number) => {
      if (quantidadeAtual === 0) return 'Sem Estoque'
      if (quantidadeAtual <= quantidadeMinima) return 'Estoque Baixo'
      return 'Disponível'
    }

    return {
      id: material.codigo_interno,
      name: material.nome,
      type: material.categoria === 'MATERIAL_EXPEDIENTE' ? 'Expediente' : 'Limpeza',
      category: material.categoria === 'MATERIAL_EXPEDIENTE' ? 'Expediente' : 'Limpeza',
      stock: material.quantidade_atual,
      minStock: material.quantidade_minima,
      location: material.localizacao || 'Almoxarifado',
      status: getStatus(material.quantidade_atual, material.quantidade_minima),
      lastUpdate: new Date(material.atualizadoEm).toLocaleDateString('pt-BR'),
      icon: getIcon(material.categoria),
      supplier: material.fornecedor || 'Não informado',
      unitPrice: material.preco_unitario ? `R$ ${material.preco_unitario.toFixed(2).replace('.', ',')}` : 'Não informado',
      dbId: material.id // ID do banco para operações
    }
  }
}

export const almoxarifadoService = new AlmoxarifadoService()
export type { Material, MovimentacaoEstoque }