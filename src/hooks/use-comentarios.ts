import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { 
  getComentariosChamado, 
  createComentario, 
  updateComentario, 
  deleteComentario,
  type Comentario, 
  type ComentarioCreate, 
  type ComentarioUpdate 
} from '@/lib/api'
import { useToast } from '@/hooks/use-toast'

const QUERY_KEYS = {
  comentarios: (chamadoId: number) => ['comentarios', 'chamado', chamadoId] as const,
}

// Hook para listar comentários de um chamado
export function useComentariosChamado(chamadoId: number) {
  return useQuery({
    queryKey: QUERY_KEYS.comentarios(chamadoId),
    queryFn: () => getComentariosChamado(chamadoId),
    enabled: !!chamadoId,
  })
}

// Hook para criar um novo comentário
export function useCreateComentario() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: createComentario,
    onSuccess: (newComentario) => {
      queryClient.invalidateQueries({ 
        queryKey: QUERY_KEYS.comentarios(newComentario.chamadoId) 
      })
      
      toast({
        title: 'Comentário adicionado',
        description: 'Comentário foi adicionado com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao adicionar comentário',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para atualizar um comentário
export function useUpdateComentario() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ComentarioUpdate }) => 
      updateComentario(id, data),
    onSuccess: (updatedComentario) => {
      queryClient.invalidateQueries({ 
        queryKey: QUERY_KEYS.comentarios(updatedComentario.chamadoId) 
      })
      
      toast({
        title: 'Comentário atualizado',
        description: 'Comentário foi atualizado com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao atualizar comentário',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para deletar um comentário
export function useDeleteComentario() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: deleteComentario,
    onSuccess: (_, deletedId) => {
      // Invalida todas as queries de comentários pois não temos o chamadoId aqui
      queryClient.invalidateQueries({ 
        queryKey: ['comentarios'] 
      })
      
      toast({
        title: 'Comentário excluído',
        description: 'Comentário foi excluído com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao excluir comentário',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}