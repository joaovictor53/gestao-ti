import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getEquipments,
  getEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  type Equipment,
  type EquipmentCreate,
  type EquipmentUpdate,
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const QUERY_KEYS = {
  equipments: ["equipments"] as const,
  equipment: (id: number) => ["equipments", id] as const,
};

// Hook para listar todos os equipamentos
export function useEquipments() {
  return useQuery({
    queryKey: QUERY_KEYS.equipments,
    queryFn: getEquipments,
  });
}

// Hook para obter um equipamento específico
export function useEquipment(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.equipment(id),
    queryFn: () => getEquipment(id),
    enabled: !!id,
  });
}

// Hook para criar um novo equipamento
export function useCreateEquipment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: createEquipment,
    onSuccess: (newEquipment) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.equipments });

      toast({
        title: "Equipamento criado",
        description: `Equipamento "${newEquipment.nome}" foi criado com sucesso.`,
        variant: "success",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao criar equipamento",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Hook para atualizar um equipamento
export function useUpdateEquipment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: EquipmentUpdate }) =>
      updateEquipment(id, data),
    onSuccess: (updatedEquipment) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.equipments });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.equipment(updatedEquipment.id),
      });

      toast({
        title: "Equipamento atualizado",
        description: `Equipamento "${updatedEquipment.nome}" foi atualizado com sucesso.`,
        variant: "success",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao atualizar equipamento",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Hook para deletar um equipamento
export function useDeleteEquipment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: deleteEquipment,
    onSuccess: (_, deletedId) => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.equipment(deletedId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.equipments });

      toast({
        title: "Equipamento excluído",
        description:
          "Equipamento foi excluído com sucesso (marcado como inativo).",
        variant: "success",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao excluir equipamento",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
