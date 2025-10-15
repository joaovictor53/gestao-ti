import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { 
  getPessoas, 
  getPessoa, 
  createPessoa, 
  updatePessoa, 
  deletePessoa,
  concederAcesso,
  type Pessoa, 
  type PessoaCreate, 
  type PessoaUpdate,
  type ConcederAcessoRequest
} from '@/lib/api'
import { useToast } from '@/hooks/use-toast'

const QUERY_KEYS = {
  pessoas: ['pessoas'] as const,
  pessoa: (id: number) => ['pessoas', id] as const,
}

// Hook para listar todas as pessoas
export function usePessoas() {
  return useQuery({
    queryKey: QUERY_KEYS.pessoas,
    queryFn: getPessoas,
  })
}

// Hook para obter uma pessoa específica
export function usePessoa(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.pessoa(id),
    queryFn: () => getPessoa(id),
    enabled: !!id,
  })
}

// Hook para criar uma nova pessoa
export function useCreatePessoa() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: createPessoa,
    onSuccess: (newPessoa) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.pessoas })
      
      toast({
        title: 'Pessoa criada',
        description: `Pessoa "${newPessoa.nome}" foi criada com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao criar pessoa',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para atualizar uma pessoa
export function useUpdatePessoa() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: PessoaUpdate }) => 
      updatePessoa(id, data),
    onSuccess: (updatedPessoa) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.pessoas })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.pessoa(updatedPessoa.id) })
      
      toast({
        title: 'Pessoa atualizada',
        description: `Pessoa "${updatedPessoa.nome}" foi atualizada com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao atualizar pessoa',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para deletar uma pessoa
export function useDeletePessoa() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: deletePessoa,
    onSuccess: (_, deletedId) => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.pessoa(deletedId) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.pessoas })
      
      toast({
        title: 'Pessoa excluída',
        description: 'Pessoa foi excluída com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao excluir pessoa',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para conceder acesso (transformar pessoa em usuário)
export function useConcederAcesso() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ pessoaId, data }: { pessoaId: number; data: ConcederAcessoRequest }) => 
      concederAcesso(pessoaId, data),
    onSuccess: (newUsuario, { pessoaId }) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.pessoas })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.pessoa(pessoaId) })
      queryClient.invalidateQueries({ queryKey: ['usuarios'] })
      
      toast({
        title: 'Acesso concedido',
        description: `Usuário "${newUsuario.nome}" foi criado com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao conceder acesso',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}