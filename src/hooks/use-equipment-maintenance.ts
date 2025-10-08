import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { inventoryService, type EquipmentMaintenance } from "@/services/inventoryService";
import { useToast } from "@/hooks/use-toast";

const QUERY_KEYS = {
  maintenances: (equipmentId: number) => ["equipment-maintenances", equipmentId] as const,
};

// Hook para obter manutenções de um equipamento
export function useEquipmentMaintenances(equipmentId: number) {
  return useQuery({
    queryKey: QUERY_KEYS.maintenances(equipmentId),
    queryFn: () => inventoryService.getEquipmentMaintenances(equipmentId),
    enabled: !!equipmentId,
  });
}

// Hook para criar uma nova manutenção
export function useCreateEquipmentMaintenance() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ 
      equipmentId, 
      maintenance 
    }: { 
      equipmentId: number; 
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
    }) => inventoryService.createEquipmentMaintenance(equipmentId, maintenance),
    onSuccess: (newMaintenance, { equipmentId }) => {
      // Invalida as manutenções do equipamento específico
      queryClient.invalidateQueries({ 
        queryKey: QUERY_KEYS.maintenances(equipmentId) 
      });
      
      // Invalida a lista de equipamentos para atualizar status
      queryClient.invalidateQueries({ 
        queryKey: ["equipments"] 
      });

      toast({
        title: "Manutenção criada",
        description: "A manutenção foi registrada com sucesso.",
        variant: "success",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao criar manutenção",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}