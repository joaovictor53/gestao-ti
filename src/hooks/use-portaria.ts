import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

// Interfaces
export interface Visita {
  id: number;
  pessoa_id: number;
  data_hora_entrada: string;
  data_hora_saida: string | null;
  motivo: string | null;
  observacoes: string | null;
  pessoa: {
    id: number;
    nome: string;
    email: string;
    tipo: string;
    documento: string | null;
    empresa: string | null;
    tipo_servico: string | null;
    telefone: string | null;
    departamento?: {
      id: number;
      nome: string;
    } | null;
  };
}

export interface CheckInData {
  documento?: string;
  nome: string;
  email?: string;
  tipo?: string;
  empresa?: string;
  tipo_servico?: string;
  telefone?: string;
  departamento_id?: number;
  motivo?: string;
  observacoes?: string;
}

export interface Pessoa {
  id: number;
  nome: string;
  email: string;
  tipo: string;
  documento: string | null;
  empresa: string | null;
  tipo_servico: string | null;
  telefone: string | null;
  departamento: {
    id: number;
    nome: string;
  };
}

// Hook para listar visitas ativas
export function useVisitasAtivas() {
  return useQuery<Visita[]>({
    queryKey: ["visitas", "ativas"],
    queryFn: async () => {
      const response = await api.get<Visita[]>("/api/portaria/visitas/ativas");
      return response;
    },
    refetchInterval: 30000, // Atualizar a cada 30 segundos
  });
}

// Hook para listar histórico de visitas
export function useHistoricoVisitas(skip: number = 0, limit: number = 100) {
  return useQuery<Visita[]>({
    queryKey: ["visitas", "historico", skip, limit],
    queryFn: async () => {
      const response = await api.get<Visita[]>(
        `/api/portaria/visitas/historico?skip=${skip}&limit=${limit}`
      );
      return response;
    },
  });
}

// Hook para fazer check-in
export function useCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CheckInData) => {
      const response = await api.post<Visita>("/api/portaria/check-in", data);
      return response;
    },
    onSuccess: () => {
      // Invalidar queries para atualizar a lista
      queryClient.invalidateQueries({ queryKey: ["visitas", "ativas"] });
    },
  });
}

// Hook para fazer check-out
export function useCheckOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (visitaId: number) => {
      const response = await api.put<Visita>(
        `/api/portaria/check-out/${visitaId}`,
        {}
      );
      return response;
    },
    onSuccess: () => {
      // Invalidar queries para atualizar as listas
      queryClient.invalidateQueries({ queryKey: ["visitas", "ativas"] });
      queryClient.invalidateQueries({ queryKey: ["visitas", "historico"] });
    },
  });
}

// Hook para buscar pessoa por documento ou nome
export function useBuscarPessoa() {
  return useMutation({
    mutationFn: async (params: { documento?: string; nome?: string }) => {
      const queryParams = new URLSearchParams();
      if (params.documento) queryParams.append("documento", params.documento);
      if (params.nome) queryParams.append("nome", params.nome);

      const response = await api.get<Pessoa[]>(
        `/api/portaria/pessoas/buscar?${queryParams.toString()}`
      );
      return response;
    },
  });
}
