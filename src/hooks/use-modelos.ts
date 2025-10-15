import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getModelos,
  getModelo,
  createModelo,
  updateModelo,
  deleteModelo,
  type Modelo,
  type ModeloCreate,
  type ModeloUpdate,
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const QUERY_KEYS = {
  modelos: ["modelos"] as const,
  modelo: (id: number) => ["modelos", id] as const,
  modelosPorMarca: (marcaId: number) => ["modelos", "marca", marcaId] as const,
  modelosAtivos: ["modelos", "ativos"] as const,
};

// Hook para listar todos os modelos
export function useModelos(marcaId?: number, ativo?: boolean) {
  const queryKey = marcaId 
    ? [...QUERY_KEYS.modelosPorMarca(marcaId), ativo]
    : ativo !== undefined 
      ? [...QUERY_KEYS.modelos, ativo]
      : QUERY_KEYS.modelos;

  return useQuery({
    queryKey,
    queryFn: () => getModelos(marcaId, ativo),
  });
}

// Hook para listar modelos por marca (para selects encadeados)
export function useModelosPorMarca(marcaId: number, ativo: boolean = true) {
  return useQuery({
    queryKey: QUERY_KEYS.modelosPorMarca(marcaId),
    queryFn: () => getModelos(marcaId, ativo),
    enabled: !!marcaId,
  });
}

// Hook para listar apenas modelos ativos (para selects)
export function useModelosAtivos() {
  return useQuery({
    queryKey: QUERY_KEYS.modelosAtivos,
    queryFn: () => getModelos(undefined, true),
  });
}

// Hook para obter um modelo específico
export function useModelo(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.modelo(id),
    queryFn: () => getModelo(id),
    enabled: !!id,
  });
}

// Hook para criar um novo modelo
export function useCreateModelo() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: createModelo,
    onSuccess: (newModelo) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.modelos });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.modelosAtivos });
      queryClient.invalidateQueries({ 
        queryKey: QUERY_KEYS.modelosPorMarca(newModelo.marca_id) 
      });

      toast({
        title: "Modelo criado",
        description: `Modelo "${newModelo.nome}" foi criado com sucesso.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao criar modelo",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Hook para atualizar um modelo
export function useUpdateModelo() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ModeloUpdate }) =>
      updateModelo(id, data),
    onSuccess: (updatedModelo) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.modelos });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.modelosAtivos });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.modelo(updatedModelo.id),
      });
      queryClient.invalidateQueries({ 
        queryKey: QUERY_KEYS.modelosPorMarca(updatedModelo.marca_id) 
      });

      toast({
        title: "Modelo atualizado",
        description: `Modelo "${updatedModelo.nome}" foi atualizado com sucesso.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao atualizar modelo",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Hook para deletar um modelo (soft delete)
export function useDeleteModelo() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: deleteModelo,
    onSuccess: (_, deletedId) => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.modelo(deletedId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.modelos });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.modelosAtivos });
      // Invalidar todas as queries de modelos por marca
      queryClient.invalidateQueries({ 
        queryKey: ["modelos", "marca"], 
        exact: false 
      });

      toast({
        title: "Modelo excluído",
        description: "Modelo foi excluído com sucesso (marcado como inativo).",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao excluir modelo",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}