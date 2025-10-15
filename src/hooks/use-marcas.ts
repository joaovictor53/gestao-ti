import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMarcas,
  getMarca,
  createMarca,
  updateMarca,
  deleteMarca,
  type Marca,
  type MarcaCreate,
  type MarcaUpdate,
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const QUERY_KEYS = {
  marcas: ["marcas"] as const,
  marca: (id: number) => ["marcas", id] as const,
  marcasAtivas: ["marcas", "ativas"] as const,
};

// Hook para listar todas as marcas
export function useMarcas(ativo?: boolean) {
  return useQuery({
    queryKey: ativo !== undefined ? [...QUERY_KEYS.marcas, ativo] : QUERY_KEYS.marcas,
    queryFn: () => getMarcas(ativo),
  });
}

// Hook para listar apenas marcas ativas (para selects)
export function useMarcasAtivas() {
  return useQuery({
    queryKey: QUERY_KEYS.marcasAtivas,
    queryFn: () => getMarcas(true),
  });
}

// Hook para obter uma marca específica
export function useMarca(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.marca(id),
    queryFn: () => getMarca(id),
    enabled: !!id,
  });
}

// Hook para criar uma nova marca
export function useCreateMarca() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: createMarca,
    onSuccess: (newMarca) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.marcas });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.marcasAtivas });

      toast({
        title: "Marca criada",
        description: `Marca "${newMarca.nome}" foi criada com sucesso.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao criar marca",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Hook para atualizar uma marca
export function useUpdateMarca() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: MarcaUpdate }) =>
      updateMarca(id, data),
    onSuccess: (updatedMarca) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.marcas });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.marcasAtivas });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.marca(updatedMarca.id),
      });

      toast({
        title: "Marca atualizada",
        description: `Marca "${updatedMarca.nome}" foi atualizada com sucesso.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao atualizar marca",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Hook para deletar uma marca (soft delete)
export function useDeleteMarca() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: deleteMarca,
    onSuccess: (_, deletedId) => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.marca(deletedId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.marcas });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.marcasAtivas });

      toast({
        title: "Marca excluída",
        description: "Marca foi excluída com sucesso (marcada como inativa).",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao excluir marca",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}