// Configuração da API Python
import { API_BASE_URL } from "@/config/api";

export interface Equipment {
  id: number;
  nome: string;
  descricao?: string;
  tipo: string;
  marca?: string;
  modelo?: string;
  numero_serie?: string;
  patrimonio?: string;
  status: string;
  localizacao?: string;
  departamento_id?: number;
  usuario_responsavel_id?: number;
  data_aquisicao?: string;
  valor_aquisicao?: string;
  garantia_ate?: string;
  observacoes?: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm?: string;
  departamento?: any;
  usuario_responsavel?: any;
}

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

export interface SupplyMovement {
  id: number;
  suprimento_id: number;
  tipo: string;
  quantidade: number;
  quantidade_anterior: number;
  quantidade_atual: number;
  motivo?: string;
  equipamento_destino_id?: number;
  observacoes?: string;
  usuario_id: number;
  criadoEm: string;
  suprimento?: Supply;
  equipamento_destino?: Equipment;
  usuario?: any;
}

export interface EquipmentMaintenance {
  id: number;
  equipamento_id: number;
  tipo: string;
  descricao: string;
  data_inicio: string;
  data_fim?: string;
  tecnico_responsavel_id?: number;
  responsavel_pessoa_id?: number;
  custo?: string;
  observacoes?: string;
  criadoEm: string;
  equipamento?: Equipment;
  tecnico_responsavel?: any;
  responsavel_pessoa?: any;
}

class InventoryService {
  private getAuthHeaders() {
    return {
      "Content-Type": "application/json",
    };
  }

  // Helper para normalizar payloads de suprimentos vindos da UI/actions
  private normalizeSupplyPayload(input: any) {
    const valorUnitario =
      input?.valor_unitario ??
      (typeof input?.preco_unitario === "number"
        ? input.preco_unitario.toFixed(2)
        : typeof input?.unitPrice === "number"
        ? input.unitPrice.toFixed(2)
        : input?.valor_unitario);
    return {
      nome: input?.nome ?? input?.name,
      descricao: input?.descricao,
      tipo: input?.tipo ?? input?.categoria ?? input?.category ?? "Suprimento",
      marca: input?.marca ?? input?.brand,
      modelo: input?.modelo ?? input?.model,
      codigo_interno: input?.codigo_interno,
      unidade_medida: input?.unidade_medida ?? "Unidade",
      quantidade_atual: input?.quantidade_atual ?? input?.currentStock ?? 0,
      quantidade_minima: input?.quantidade_minima ?? input?.minStock ?? 0,
      valor_unitario: valorUnitario,
      localizacao: input?.localizacao ?? input?.location,
      compatibilidade: input?.compatibilidade ?? input?.compatibility,
      fornecedor: input?.fornecedor ?? input?.supplier,
      observacoes: input?.observacoes ?? input?.notes,
      ativo: input?.ativo ?? true,
    };
  }

  // ===== EQUIPAMENTOS =====

  async getEquipments(filters?: {
    tipo?: string;
    status?: string;
    departamento_id?: number;
  }): Promise<Equipment[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.tipo) params.append("tipo", filters.tipo);
      if (filters?.status) params.append("status", filters.status);
      if (filters?.departamento_id)
        params.append("departamento_id", filters.departamento_id.toString());

      const response = await fetch(
        `${API_BASE_URL}/api/equipamentos?${params.toString()}`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao buscar equipamentos: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar equipamentos:", error);
      throw error;
    }
  }

  async getEquipment(id: number): Promise<Equipment> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/equipamentos/${id}`, {
        headers: this.getAuthHeaders(),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Erro ao buscar equipamento: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar equipamento:", error);
      throw error;
    }
  }

  async getEquipmentById(id: string): Promise<Equipment> {
    return this.getEquipment(Number(id));
  }

  async createEquipment(
    equipment: Omit<
      Equipment,
      | "id"
      | "criadoEm"
      | "atualizadoEm"
      | "departamento"
      | "usuario_responsavel"
    >
  ): Promise<Equipment> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/equipamentos`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(equipment),
      });

      if (!response.ok) {
        throw new Error(`Erro ao criar equipamento: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao criar equipamento:", error);
      throw error;
    }
  }

  async updateEquipment(
    id: number,
    equipment: Partial<Equipment>
  ): Promise<Equipment> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/equipamentos/${id}`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(equipment),
      });

      if (!response.ok) {
        throw new Error(
          `Erro ao atualizar equipamento: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao atualizar equipamento:", error);
      throw error;
    }
  }

  async deleteEquipment(id: number): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/equipamentos/${id}`, {
        method: "DELETE",
        headers: {
          ...this.getAuthHeaders(),
          "X-Confirm-Message":
            "Confirmar exclusão do equipamento? Esta ação é irreversível.",
        },
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Erro ao deletar equipamento: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Erro ao deletar equipamento:", error);
      throw error;
    }
  }

  // ===== SUPRIMENTOS =====

  async getSupplies(filters?: {
    tipo?: string;
    estoque_baixo?: boolean;
  }): Promise<Supply[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.tipo) params.append("tipo", filters.tipo);
      if (filters?.estoque_baixo) params.append("estoque_baixo", "true");

      const response = await fetch(
        `${API_BASE_URL}/api/suprimentos?${params.toString()}`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao buscar suprimentos: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar suprimentos:", error);
      throw error;
    }
  }

  async getSupply(id: number): Promise<Supply> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/suprimentos/${Number(id)}`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao buscar suprimento: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar suprimento:", error);
      throw error;
    }
  }

  // Compatível com actions: aceitar payload flexível e normalizar mapeamentos
  async createSupply(supply: any): Promise<Supply> {
    try {
      const payload = this.normalizeSupplyPayload(supply);
      const response = await fetch(`${API_BASE_URL}/api/suprimentos`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Erro ao criar suprimento: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao criar suprimento:", error);
      throw error;
    }
  }

  // Compatível com actions: aceitar id string/number e payload flexível
  async updateSupply(id: string | number, supply: any): Promise<Supply> {
    try {
      const payload = this.normalizeSupplyPayload(supply);
      const response = await fetch(`${API_BASE_URL}/api/suprimentos/${id}`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Erro ao atualizar suprimento: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao atualizar suprimento:", error);
      throw error;
    }
  }

  async deleteSupply(id: number | string): Promise<void> {
    try {
      const numericId = typeof id === "string" ? Number(id) : id;
      const response = await fetch(
        `${API_BASE_URL}/api/suprimentos/${numericId}`,
        {
          method: "DELETE",
          headers: {
            ...this.getAuthHeaders(),
            "X-Confirm-Message":
              "Confirmar exclusão do suprimento? Esta ação é irreversível.",
          },
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao deletar suprimento: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Erro ao deletar suprimento:", error);
      throw error;
    }
  }

  // Métodos compatíveis com supply-actions
  async getSupplyById(id: string): Promise<Supply> {
    return this.getSupply(Number(id));
  }

  async updateStock(
    id: string,
    data: { quantidade: number; tipo: "entrada" | "saida"; motivo?: string }
  ): Promise<Supply> {
    try {
      await this.createSupplyMovement(Number(id), {
        tipo: data.tipo.toUpperCase(), // Converter para maiúsculo (ENTRADA/SAIDA)
        quantidade: data.quantidade,
        motivo: data.motivo,
        suprimento_id: Number(id), // Adicionar o suprimento_id exigido pelo backend
      });
      // Após criar a movimentação, buscar o suprimento atualizado
      return await this.getSupply(Number(id));
    } catch (error) {
      console.error("Erro ao atualizar estoque:", error);
      throw error;
    }
  }

  async getSupplyStats(): Promise<{
    total: number;
    estoque_baixo: number;
    valor_total: number;
    categorias: number;
  }> {
    try {
      const supplies = await this.getSupplies();
      const total = supplies.length;
      const estoque_baixo = supplies.filter(
        (s) => s.quantidade_atual <= s.quantidade_minima
      ).length;
      const valor_total = supplies.reduce((sum, s) => {
        const v =
          typeof s.valor_unitario === "string"
            ? parseFloat(s.valor_unitario.replace(",", "."))
            : (s as any).preco_unitario ?? 0;
        return sum + s.quantidade_atual * (isNaN(v) ? 0 : v);
      }, 0);
      // Como não há campo categoria no modelo, usar "tipo" como proxy
      const categorias = new Set(supplies.map((s) => s.tipo || "Outros")).size;
      return { total, estoque_baixo, valor_total, categorias };
    } catch (error) {
      console.error("Erro ao calcular estatísticas dos suprimentos:", error);
      throw error;
    }
  }

  // ===== MOVIMENTAÇÃO DE SUPRIMENTOS =====

  async createSupplyMovement(
    supplyId: number,
    movement: {
      tipo: string;
      quantidade: number;
      motivo?: string;
      equipamento_destino_id?: number;
      observacoes?: string;
      suprimento_id?: number;
    }
  ): Promise<SupplyMovement> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/suprimentos/${supplyId}/movimentacao`,
        {
          method: "POST",
          headers: this.getAuthHeaders(),
          credentials: "include",
          body: JSON.stringify(movement),
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao criar movimentação: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao criar movimentação:", error);
      throw error;
    }
  }

  async getSupplyMovements(
    supplyId: number,
    limit = 50
  ): Promise<SupplyMovement[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/suprimentos/${supplyId}/movimentacoes?limit=${limit}`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao buscar movimentações: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar movimentações:", error);
      throw error;
    }
  }

  // ===== MANUTENÇÃO DE EQUIPAMENTOS =====

  async createEquipmentMaintenance(
    equipmentId: number,
    maintenance: {
      tipo: string;
      descricao: string;
      data_inicio: string;
      data_fim?: string;
      tecnico_responsavel_id?: number;
      responsavel_pessoa_id?: number;
      custo?: string;
      observacoes?: string;
    }
  ): Promise<EquipmentMaintenance> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/equipamentos/${equipmentId}/manutencao`,
        {
          method: "POST",
          headers: this.getAuthHeaders(),
          credentials: "include",
          body: JSON.stringify({
            ...maintenance,
            equipamento_id: equipmentId,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao criar manutenção: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao criar manutenção:", error);
      throw error;
    }
  }

  async getEquipmentMaintenances(
    equipmentId: number
  ): Promise<EquipmentMaintenance[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/equipamentos/${equipmentId}/manutencoes`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao buscar manutenções: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar manutenções:", error);
      throw error;
    }
  }

  // ===== RELATÓRIOS E ESTATÍSTICAS =====

  async getEquipmentStats(): Promise<{
    total: number;
    ativos: number;
    inativos: number;
    manutencao: number;
    valor_total: number;
  }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/inventario/estatisticas/equipamentos`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          `Erro ao buscar estatísticas de equipamentos: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar estatísticas de equipamentos:", error);
      throw error;
    }
  }

  async getSupplyStats(): Promise<{
    total: number;
    estoque_baixo: number;
    valor_total: number;
    categorias: number;
  }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/inventario/estatisticas/suprimentos`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          `Erro ao buscar estatísticas de suprimentos: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar estatísticas de suprimentos:", error);
      throw error;
    }
  }

  async getEquipmentsByStatus(): Promise<{ status: string; total: number }[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/inventario/relatorio/equipamentos-por-status`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          `Erro ao buscar relatório de equipamentos: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar relatório de equipamentos:", error);
      throw error;
    }
  }

  async getLowStockSupplies(): Promise<Supply[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/inventario/relatorio/suprimentos-estoque-baixo`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          `Erro ao buscar relatório de estoque baixo: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar relatório de estoque baixo:", error);
      throw error;
    }
  }

  // ===== CONVERSORES PARA COMPATIBILIDADE =====

  convertEquipmentToLegacyFormat(equipment: Equipment): any {
    return {
      id: equipment.id.toString(),
      name: equipment.nome,
      type: equipment.tipo,
      user: equipment.usuario_responsavel?.nome || "Não atribuído",
      location: equipment.localizacao || "Não informado",
      status: equipment.status,
      lastUpdate: equipment.atualizadoEm || equipment.criadoEm,
      serialNumber: equipment.numero_serie,
      warranty: equipment.garantia_ate,
      specs: {
        marca: equipment.marca,
        modelo: equipment.modelo,
        patrimonio: equipment.patrimonio,
      },
    };
  }

  convertSupplyToLegacyFormat(supply: Supply): any {
    let status = "Disponível";
    if (supply.quantidade_atual === 0) {
      status = "Sem Estoque";
    } else if (supply.quantidade_atual <= supply.quantidade_minima) {
      status = "Estoque Baixo";
    }

    return {
      id: supply.id.toString(),
      name: supply.nome,
      type: supply.tipo,
      category: "Suprimento",
      stock: supply.quantidade_atual,
      minStock: supply.quantidade_minima,
      location: supply.localizacao || "Almoxarifado",
      status,
      lastUpdate: supply.atualizadoEm || supply.criadoEm,
      compatibility: supply.compatibilidade || [],
      supplier: supply.fornecedor,
      unitPrice: supply.valor_unitario,
    };
  }
}

export const inventoryService = new InventoryService();
