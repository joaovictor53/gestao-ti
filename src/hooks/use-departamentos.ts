import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { 
  getDepartamentos, 
  getDepartamento, 
  createDepartamento, 
  updateDepartamento, 
  deleteDepartamento,
  type Departamento, 
  type DepartamentoCreate, 
  type DepartamentoUpdate 
} from '@/lib/api'
import { useToast } from '@/hooks/use-toast'

const QUERY_KEYS = {
  departamentos: ['departamentos'] as const,
  departamento: (id: number) => ['departamentos', id] as const,
}

// Hook para listar todos os departamentos
export function useDepartamentos() {
  return useQuery({
    queryKey: QUERY_KEYS.departamentos,
    queryFn: getDepartamentos,
  })
}

// Hook para obter um departamento específico
export function useDepartamento(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.departamento(id),
    queryFn: () => getDepartamento(id),
    enabled: !!id,
  })
}

// Hook para criar um novo departamento
export function useCreateDepartamento() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: createDepartamento,
    onSuccess: (newDepartamento) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.departamentos })
      
      toast({
        title: 'Departamento criado',
        description: `Departamento "${newDepartamento.nome}" foi criado com sucesso.`,
      })
    },
    onError: (error: any) => {
      let errorMessage = 'Erro desconhecido ao criar departamento'
      
      if (error.message) {
        if (error.message.includes('400')) {
          // Extrair mensagem de erro da API
          const match = error.message.match(/API Error: 400 (.+)/)
          errorMessage = match ? match[1] : 'Dados inválidos'
        } else {
          errorMessage = error.message
        }
      }
      
      toast({
        title: 'Erro ao criar departamento',
        description: errorMessage,
        variant: 'destructive',
      })
    },
  })
}

// Hook para atualizar um departamento
export function useUpdateDepartamento() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: DepartamentoUpdate }) => 
      updateDepartamento(id, data),
    onSuccess: (updatedDepartamento) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.departamentos })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.departamento(updatedDepartamento.id) })
      
      toast({
        title: 'Departamento atualizado',
        description: `Departamento "${updatedDepartamento.nome}" foi atualizado com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao atualizar departamento',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para deletar um departamento
export function useDeleteDepartamento() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: deleteDepartamento,
    onSuccess: (_, deletedId) => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.departamento(deletedId) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.departamentos })
      
      toast({
        title: 'Departamento excluído',
        description: 'Departamento foi excluído com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao excluir departamento',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}