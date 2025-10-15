import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { 
  getAvisos, 
  getAviso, 
  createAviso, 
  updateAviso, 
  deleteAviso,
  type Aviso, 
  type AvisoCreate,
  type AvisoUpdate 
} from '@/lib/api'
import { useToast } from '@/hooks/use-toast'

const QUERY_KEYS = {
  avisos: ['avisos'] as const,
  aviso: (id: number) => ['avisos', id] as const,
}

// Hook para listar avisos
export function useAvisos(params?: {
  skip?: number;
  limit?: number;
  ativo?: boolean;
}) {
  return useQuery({
    queryKey: [...QUERY_KEYS.avisos, params],
    queryFn: () => getAvisos(params),
    staleTime: 5 * 60 * 1000, // 5 minutos
    refetchOnWindowFocus: true,
  })
}

// Hook para obter um aviso específico
export function useAviso(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.aviso(id),
    queryFn: () => getAviso(id),
    enabled: !!id && id > 0,
    staleTime: 5 * 60 * 1000, // 5 minutos
  })
}

// Hook para criar um novo aviso
export function useCreateAviso() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: createAviso,
    onSuccess: (newAviso) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.avisos })
      
      toast({
        title: 'Aviso criado',
        description: 'O aviso foi criado com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao criar aviso',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para atualizar um aviso
export function useUpdateAviso() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: AvisoUpdate }) => 
      updateAviso(id, data),
    onSuccess: (updatedAviso) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.avisos })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.aviso(updatedAviso.id) })
      
      toast({
        title: 'Aviso atualizado',
        description: 'O aviso foi atualizado com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao atualizar aviso',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para deletar um aviso
export function useDeleteAviso() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: deleteAviso,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.avisos })
      
      toast({
        title: 'Aviso removido',
        description: 'O aviso foi removido com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao remover aviso',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para obter avisos fixados
export function useAvisosFixados() {
  const { data: avisos = [], ...rest } = useAvisos({ ativo: true })
  
  const fixados = avisos.filter(aviso => aviso.fixado)
  
  return {
    data: fixados,
    ...rest
  }
}

// Hook para obter avisos regulares (não fixados)
export function useAvisosRegulares() {
  const { data: avisos = [], ...rest } = useAvisos({ ativo: true })
  
  const regulares = avisos.filter(aviso => !aviso.fixado)
  
  return {
    data: regulares,
    ...rest
  }
}