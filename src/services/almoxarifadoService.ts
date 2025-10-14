import { API_BASE_URL } from "../config/api";

interface Material {
  id: number;
  nome: string;
  codigo_interno: string;
  categoria: "MATERIAL_EXPEDIENTE" | "MATERIAL_LIMPEZA";
  unidade_medida: string;
  quantidade_atual: number;
  quantidade_minima: number;
  preco_unitario?: number;
  fornecedor?: string;
  localizacao?: string;
  data_validade?: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

interface MovimentacaoEstoque {
  material_id: number;
  tipo: "ENTRADA" | "SAIDA";
  quantidade: number;
  motivo: string;
}

interface RequisicaoItem {
  material_id: number;
  quantidade_solicitada: number;
}

interface RequisicaoCreate {
  departamento_id: number;
  justificativa?: string;
  itens: RequisicaoItem[];
}

interface RequisicaoMaterialCreate {
  departamento_id: number;
  justificativa?: string;
  itens: RequisicaoItem[];
}

interface RequisicaoComprasCreate {
  departamento_id: number;
  justificativa?: string;
  descricao_materiais: string;
  justificativa_compra: string;
  valor_estimado?: string;
  urgencia?: "BAIXA" | "NORMAL" | "ALTA" | "URGENTE";
}

interface Requisicao {
  prioridade(prioridade: any): import("react").ReactNode;
  id: number;
  solicitante_id: number;
  aprovador_id?: number;
  departamento_id: number;
  tipo?: "MATERIAL_EXPEDIENTE_LIMPEZA" | "COMPRAS";
  status: "PENDENTE" | "APROVADA" | "REJEITADA" | "CONCLUIDA" | "CANCELADA";
  justificativa?: string;
  motivo_rejeicao?: string;
  // Campos específicos para requisições de compras
  descricao_materiais?: string;
  justificativa_compra?: string;
  valor_estimado?: string;
  urgencia?: string;
  criadoEm: string;
  atualizadoEm?: string;
  solicitante?: {
    id: number;
    nome: string;
    email: string;
  };
  aprovador?: {
    id: number;
    nome: string;
    email: string;
  };
  departamento?: {
    id: number;
    nome: string;
  };
  itens?: Array<{
    id: number;
    material_id: number;
    quantidade_solicitada: number;
    material?: Material;
  }>;
}

class AlmoxarifadoService {
  private getAuthHeaders() {
    return {
      "Content-Type": "application/json",
    };
  }

  async getMateriais(categoria?: string, ativo?: boolean): Promise<Material[]> {
    try {
      const params = new URLSearchParams();
      if (categoria) params.append("categoria", categoria);
      if (ativo !== undefined) params.append("ativo", ativo.toString());

      const response = await fetch(
        `${API_BASE_URL}/api/almoxarifado/materiais?${params}`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao buscar materiais: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar materiais:", error);
      throw error;
    }
  }

  async getMaterial(id: number): Promise<Material> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/almoxarifado/materiais/${id}`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao buscar material: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar material:", error);
      throw error;
    }
  }

  async criarMovimentacao(movimentacao: MovimentacaoEstoque): Promise<void> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/almoxarifado/movimentacoes`,
        {
          method: "POST",
          headers: this.getAuthHeaders(),
          credentials: "include",
          body: JSON.stringify(movimentacao),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail ||
            `Erro ao criar movimentação: ${response.statusText}`
        );
      }
    } catch (error) {
      console.error("Erro ao criar movimentação:", error);
      throw error;
    }
  }

  async atualizarEstoque(
    materialId: number,
    quantidade: number,
    operacao: "add" | "subtract",
    motivo: string = ""
  ): Promise<void> {
    const tipo = operacao === "add" ? "ENTRADA" : "SAIDA";
    const motivoFinal =
      motivo || (operacao === "add" ? "Entrada manual" : "Saída manual");

    await this.criarMovimentacao({
      material_id: materialId,
      tipo,
      quantidade,
      motivo: motivoFinal,
    });
  }

  async getEstoqueBaixo(): Promise<Material[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/almoxarifado/relatorio/estoque-baixo`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao buscar estoque baixo: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar estoque baixo:", error);
      throw error;
    }
  }

  // ===== MÉTODOS PARA REQUISIÇÕES =====

  async criarRequisicao(requisicao: RequisicaoCreate): Promise<Requisicao> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/requisicoes`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(requisicao),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail || `Erro ao criar requisição: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao criar requisição:", error);
      throw error;
    }
  }

  async criarRequisicaoMaterial(
    requisicao: RequisicaoMaterialCreate
  ): Promise<Requisicao> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/requisicoes/material`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(requisicao),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail ||
            `Erro ao criar requisição de material: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao criar requisição de material:", error);
      throw error;
    }
  }

  async criarRequisicaoCompras(
    requisicao: RequisicaoComprasCreate
  ): Promise<Requisicao> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/requisicoes/compras`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(requisicao),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail ||
            `Erro ao criar requisição de compras: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao criar requisição de compras:", error);
      throw error;
    }
  }

  async getRequisicoes(
    status?: string,
    departamento_id?: number
  ): Promise<Requisicao[]> {
    try {
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      if (departamento_id)
        params.append("departamento_id", departamento_id.toString());

      const response = await fetch(
        `${API_BASE_URL}/api/requisicoes?${params}`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Erro ao buscar requisições: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar requisições:", error);
      throw error;
    }
  }

  async getRequisicoesMaterial(
    status?: string,
    departamento_id?: number
  ): Promise<Requisicao[]> {
    try {
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      if (departamento_id)
        params.append("departamento_id", departamento_id.toString());

      const response = await fetch(
        `${API_BASE_URL}/api/requisicoes/material?${params}`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          `Erro ao buscar requisições de material: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar requisições de material:", error);
      throw error;
    }
  }

  async getRequisicoesCompras(
    status?: string,
    departamento_id?: number
  ): Promise<Requisicao[]> {
    try {
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      if (departamento_id)
        params.append("departamento_id", departamento_id.toString());

      const response = await fetch(
        `${API_BASE_URL}/api/requisicoes/compras?${params}`,
        {
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          `Erro ao buscar requisições de compras: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar requisições de compras:", error);
      throw error;
    }
  }

  async getRequisicao(id: number): Promise<Requisicao> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/requisicoes/${id}`, {
        headers: this.getAuthHeaders(),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Erro ao buscar requisição: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar requisição:", error);
      throw error;
    }
  }

  async aprovarRequisicao(id: number): Promise<Requisicao> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/requisicoes/${id}/aprovar`,
        {
          method: "PUT",
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail ||
            `Erro ao aprovar requisição: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao aprovar requisição:", error);
      throw error;
    }
  }

  async rejeitarRequisicao(id: number, motivo: string): Promise<Requisicao> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/requisicoes/${id}/rejeitar?motivo_rejeicao=${encodeURIComponent(
          motivo
        )}`,
        {
          method: "PUT",
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail ||
            `Erro ao rejeitar requisição: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao rejeitar requisição:", error);
      throw error;
    }
  }

  async atenderRequisicao(id: number): Promise<Requisicao> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/requisicoes/${id}/atender`,
        {
          method: "PUT",
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail ||
            `Erro ao atender requisição: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao atender requisição:", error);
      throw error;
    }
  }

  async cancelarRequisicao(id: number): Promise<Requisicao> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/requisicoes/${id}/cancelar`,
        {
          method: "PUT",
          headers: this.getAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail ||
            `Erro ao cancelar requisição: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Erro ao cancelar requisição:", error);
      throw error;
    }
  }

  // Métodos adicionais para compatibilidade com o hook
  async approveRequisicao(id: number, userId: number): Promise<Requisicao> {
    return this.aprovarRequisicao(id);
  }

  async rejectRequisicao(
    id: number,
    userId: number,
    observacoes?: string
  ): Promise<Requisicao> {
    return this.rejeitarRequisicao(id, observacoes);
  }

  async fulfillRequisicao(id: number, userId: number): Promise<Requisicao> {
    return this.atenderRequisicao(id);
  }

  async cancelRequisicao(id: number, userId: number): Promise<Requisicao> {
    return this.cancelarRequisicao(id);
  }

  // Converter dados do backend para o formato usado no frontend
  convertToSupplyFormat(material: Material) {
    const getIcon = (categoria: string) => {
      switch (categoria) {
        case "MATERIAL_EXPEDIENTE":
          return "Package";
        case "MATERIAL_LIMPEZA":
          return "Package";
        default:
          return "Package";
      }
    };

    const getStatus = (quantidadeAtual: number, quantidadeMinima: number) => {
      if (quantidadeAtual === 0) return "Sem Estoque";
      if (quantidadeAtual <= quantidadeMinima) return "Estoque Baixo";
      return "Disponível";
    };

    return {
      id: material.codigo_interno,
      name: material.nome,
      type:
        material.categoria === "MATERIAL_EXPEDIENTE" ? "Expediente" : "Limpeza",
      category:
        material.categoria === "MATERIAL_EXPEDIENTE" ? "Expediente" : "Limpeza",
      stock: material.quantidade_atual,
      minStock: material.quantidade_minima,
      location: material.localizacao || "Almoxarifado",
      status: getStatus(material.quantidade_atual, material.quantidade_minima),
      lastUpdate: new Date(material.atualizadoEm).toLocaleDateString("pt-BR"),
      icon: getIcon(material.categoria),
      supplier: material.fornecedor || "Não informado",
      unitPrice: material.preco_unitario
        ? `R$ ${material.preco_unitario.toFixed(2).replace(".", ",")}`
        : "Não informado",
      dbId: material.id, // ID do banco para operações
    };
  }
}

export const almoxarifadoService = new AlmoxarifadoService();
export type {
  Material,
  MovimentacaoEstoque,
  Requisicao,
  RequisicaoCreate,
  RequisicaoMaterialCreate,
  RequisicaoComprasCreate,
  RequisicaoItem,
};
