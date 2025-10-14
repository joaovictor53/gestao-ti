import { API_BASE_URL } from "../config/api";

// Interfaces para os dados de relatórios
interface TicketsByStatusData {
  status: string;
  total: number;
}

interface TicketsEvolutionData {
  month: string;
  tickets: number;
}

interface TechnicianPerformanceData {
  technician: string;
  resolved: number;
  pending: number;
}

interface InventoryByTypeData {
  type: string;
  count: number;
}

interface MaterialMovementData {
  month: string;
  entrada: number;
  saida: number;
}

interface DepartmentTicketsData {
  department: string;
  tickets: number;
}

interface EquipmentsByStatusData {
  status: string;
  total: number;
}

interface LowStockSupplyData {
  id: number;
  nome: string;
  quantidade_atual: number;
  quantidade_minima: number;
  categoria: string;
}

class ReportsService {
  private getAuthHeaders() {
    return {
      "Content-Type": "application/json",
    };
  }

  // Relatórios de Inventário (já existem endpoints)
  async getEquipmentsByStatus(): Promise<EquipmentsByStatusData[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/relatorio/equipamentos-por-status`,
      {
        headers: this.getAuthHeaders(),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Erro ao buscar relatório de equipamentos por status");
    }

    return response.json();
  }

  async getLowStockSupplies(): Promise<LowStockSupplyData[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/relatorio/suprimentos-estoque-baixo`,
      {
        headers: this.getAuthHeaders(),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error(
        "Erro ao buscar relatório de suprimentos com estoque baixo"
      );
    }

    return response.json();
  }

  // Relatórios de Chamados (endpoints a serem criados)
  async getTicketsByStatus(): Promise<TicketsByStatusData[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/relatorios/chamados/por-status`,
      {
        headers: this.getAuthHeaders(),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Erro ao buscar relatório de chamados por status");
    }

    return response.json();
  }

  async getTicketsEvolution(): Promise<TicketsEvolutionData[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/relatorios/chamados/evolucao`,
      {
        headers: this.getAuthHeaders(),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Erro ao buscar relatório de evolução de chamados");
    }

    return response.json();
  }

  async getTechnicianPerformance(): Promise<TechnicianPerformanceData[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/relatorios/chamados/performance-tecnico`,
      {
        headers: this.getAuthHeaders(),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Erro ao buscar relatório de performance de técnicos");
    }

    return response.json();
  }

  // Relatórios de Usuários (endpoints a serem criados)
  async getDepartmentTickets(): Promise<DepartmentTicketsData[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/relatorios/usuarios/chamados-por-departamento`,
      {
        headers: this.getAuthHeaders(),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Erro ao buscar relatório de chamados por departamento");
    }

    return response.json();
  }

  // Relatórios de Almoxarifado (endpoints a serem criados)
  async getMaterialMovements(): Promise<MaterialMovementData[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/relatorios/almoxarifado/movimentacao-materiais`,
      {
        headers: this.getAuthHeaders(),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Erro ao buscar relatório de movimentação de materiais");
    }

    return response.json();
  }

  async getLowStockSupplies(): Promise<LowStockSupplyData[]> {
    const response = await fetch(
      `${API_BASE_URL}/api/relatorios/almoxarifado/estoque-baixo`,
      {
        headers: this.getAuthHeaders(),
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Erro ao buscar relatório de estoque baixo");
    }

    return response.json();
  }

  // Métodos auxiliares para transformar dados para os gráficos
  transformEquipmentsToInventoryByType(
    equipments: EquipmentsByStatusData[]
  ): InventoryByTypeData[] {
    return equipments.map((eq) => ({
      type: eq.status,
      count: eq.total,
    }));
  }

  transformSuppliesForInventorySummary(
    supplies: LowStockSupplyData[]
  ): InventoryByTypeData[] {
    const grouped = supplies.reduce((acc, supply) => {
      const category =
        supply.categoria === "MATERIAL_EXPEDIENTE" ? "Expediente" : "Limpeza";
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([type, count]) => ({
      type,
      count,
    }));
  }
}

export const reportsService = new ReportsService();
export type {
  TicketsByStatusData,
  TicketsEvolutionData,
  TechnicianPerformanceData,
  InventoryByTypeData,
  MaterialMovementData,
  DepartmentTicketsData,
  EquipmentsByStatusData,
  LowStockSupplyData,
};
