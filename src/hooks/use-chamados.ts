import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getChamados, getChamado, createChamado, updateChamado, deleteChamado, type Chamado, type ChamadoCreate, type ChamadoUpdate } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'

const QUERY_KEYS = {
  chamados: ['chamados'] as const,
  chamado: (id: number) => ['chamados', id] as const,
}

// Hook para listar todos os chamados
export function useChamados() {
  return useQuery({
    queryKey: QUERY_KEYS.chamados,
    queryFn: getChamados,
  })
}

// Hook para obter um chamado específico
export function useChamado(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.chamado(id),
    queryFn: () => getChamado(id),
    enabled: !!id,
  })
}

// Hook para criar um novo chamado
export function useCreateChamado() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: createChamado,
    onSuccess: (newChamado) => {
      // Invalida a lista de chamados para refetch
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.chamados })
      
      toast({
        title: 'Chamado criado',
        description: `Chamado #${newChamado.id} foi criado com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao criar chamado',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para atualizar um chamado
export function useUpdateChamado() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ChamadoUpdate }) => 
      updateChamado(id, data),
    onSuccess: (updatedChamado) => {
      // Invalida tanto a lista quanto o chamado específico
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.chamados })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.chamado(updatedChamado.id) })
      
      toast({
        title: 'Chamado atualizado',
        description: `Chamado #${updatedChamado.id} foi atualizado com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao atualizar chamado',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para deletar um chamado
export function useDeleteChamado() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: deleteChamado,
    onSuccess: (_, deletedId) => {
      // Remove o chamado específico do cache e invalida a lista
      queryClient.removeQueries({ queryKey: QUERY_KEYS.chamado(deletedId) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.chamados })
      
      toast({
        title: 'Chamado excluído',
        description: `Chamado #${deletedId} foi excluído com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao excluir chamado',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}