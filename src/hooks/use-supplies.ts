import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getSupplies,
  createSupply,
  updateSupply,
  deleteSupply,
  type Supply,
  type SupplyCreate,
  type SupplyUpdate,
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const QUERY_KEYS = {
  supplies: ["suprimentos"] as const,
  supply: (id: number) => ["suprimentos", id] as const,
};

// Hook para listar todos os suprimentos
export function useSupplies() {
  return useQuery({
    queryKey: QUERY_KEYS.supplies,
    queryFn: getSupplies,
  });
}

// Hook para criar um novo suprimento
export function useCreateSupply() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: SupplyCreate) => createSupply(data),
    onSuccess: (newSupply) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplies });
      toast({
        title: "Suprimento criado",
        description: `Suprimento "${newSupply.nome}" foi criado com sucesso.`,
        variant: "success",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao criar suprimento",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Hook para atualizar um suprimento
export function useUpdateSupply() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: SupplyUpdate }) =>
      updateSupply(id, data),
    onSuccess: (updatedSupply) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplies });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.supply(updatedSupply.id),
      });
      toast({
        title: "Suprimento atualizado",
        description: `Suprimento "${updatedSupply.nome}" foi atualizado com sucesso.`,
        variant: "success",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao atualizar suprimento",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Hook para deletar um suprimento
export function useDeleteSupply() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: number) => deleteSupply(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplies });
      toast({
        title: "Suprimento excluído",
        description: "Suprimento foi excluído com sucesso.",
        variant: "success",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao excluir suprimento",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
