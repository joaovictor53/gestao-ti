import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { 
  getFuncoes, 
  createFuncao, 
  updateFuncao, 
  deleteFuncao,
  getPermissoes,
  type Funcao, 
  type FuncaoCreate, 
  type FuncaoUpdate,
  type Permissao
} from '@/lib/api'
import { useToast } from '@/hooks/use-toast'

const QUERY_KEYS = {
  funcoes: ['funcoes'] as const,
  funcao: (id: number) => ['funcoes', id] as const,
  permissoes: ['permissoes'] as const,
}

// Hook para listar todas as funções
export function useFuncoes() {
  return useQuery({
    queryKey: QUERY_KEYS.funcoes,
    queryFn: getFuncoes,
  })
}

// Hook para listar todas as permissões
export function usePermissoes() {
  return useQuery({
    queryKey: QUERY_KEYS.permissoes,
    queryFn: getPermissoes,
  })
}

// Hook para criar uma nova função
export function useCreateFuncao() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: createFuncao,
    onSuccess: (newFuncao) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.funcoes })
      
      toast({
        title: 'Função criada',
        description: `Função "${newFuncao.nome}" foi criada com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao criar função',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para atualizar uma função
export function useUpdateFuncao() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: FuncaoUpdate }) => 
      updateFuncao(id, data),
    onSuccess: (updatedFuncao) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.funcoes })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.funcao(updatedFuncao.id) })
      
      toast({
        title: 'Função atualizada',
        description: `Função "${updatedFuncao.nome}" foi atualizada com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao atualizar função',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para deletar uma função
export function useDeleteFuncao() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: deleteFuncao,
    onSuccess: (_, deletedId) => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.funcao(deletedId) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.funcoes })
      
      toast({
        title: 'Função excluída',
        description: 'Função foi excluída com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao excluir função',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}