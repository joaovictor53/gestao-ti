import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { 
  getNotificacoes, 
  getNotificacoesUsuario, 
  createNotificacao, 
  marcarNotificacaoLida, 
  marcarTodasNotificacoesLidas,
  type Notificacao, 
  type NotificacaoCreate 
} from '@/lib/api'
import { useToast } from '@/hooks/use-toast'

const QUERY_KEYS = {
  notificacoes: ['notificacoes'] as const,
  notificacoesUsuario: (usuarioId: number) => ['notificacoes', 'usuario', usuarioId] as const,
}

// Hook para listar todas as notificações com refresh automático
export function useNotificacoes() {
  return useQuery({
    queryKey: QUERY_KEYS.notificacoes,
    queryFn: getNotificacoes,
    refetchInterval: 30000, // Refresh a cada 30 segundos
    refetchIntervalInBackground: true, // Continua o refresh mesmo quando a aba não está ativa
    refetchOnWindowFocus: true, // Refresh quando a janela ganha foco
    staleTime: 10000, // Considera os dados "frescos" por 10 segundos
  })
}

// Hook para listar notificações de um usuário específico com refresh automático
export function useNotificacoesUsuario(usuarioId: number) {
  return useQuery({
    queryKey: QUERY_KEYS.notificacoesUsuario(usuarioId),
    queryFn: () => getNotificacoesUsuario(usuarioId),
    enabled: !!usuarioId && usuarioId > 0,
    refetchInterval: 30000, // Refresh a cada 30 segundos
    refetchIntervalInBackground: true, // Continua o refresh mesmo quando a aba não está ativa
    refetchOnWindowFocus: true, // Refresh quando a janela ganha foco
    staleTime: 10000, // Considera os dados "frescos" por 10 segundos
  })
}

// Hook para criar uma nova notificação
export function useCreateNotificacao() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: createNotificacao,
    onSuccess: (newNotificacao) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notificacoes })
      queryClient.invalidateQueries({ 
        queryKey: QUERY_KEYS.notificacoesUsuario(newNotificacao.usuarioId) 
      })
      
      toast({
        title: 'Notificação criada',
        description: 'Notificação foi criada com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao criar notificação',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para marcar uma notificação como lida
export function useMarcarNotificacaoLida() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: marcarNotificacaoLida,
    onSuccess: (updatedNotificacao) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notificacoes })
      queryClient.invalidateQueries({ 
        queryKey: QUERY_KEYS.notificacoesUsuario(updatedNotificacao.usuarioId) 
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao marcar notificação como lida',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para marcar todas as notificações de um usuário como lidas
export function useMarcarTodasNotificacoesLidas() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: marcarTodasNotificacoesLidas,
    onSuccess: (_, usuarioId) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notificacoes })
      queryClient.invalidateQueries({ 
        queryKey: QUERY_KEYS.notificacoesUsuario(usuarioId) 
      })
      
      toast({
        title: 'Notificações marcadas como lidas',
        description: 'Todas as notificações foram marcadas como lidas.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao marcar notificações como lidas',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para contar notificações não lidas de um usuário
export function useNotificacoesNaoLidas(usuarioId: number) {
  const { data: notificacoes = [] } = useNotificacoesUsuario(usuarioId)
  
  const naoLidas = notificacoes.filter(notificacao => !notificacao.lida)
  
  return {
    count: naoLidas.length,
    notificacoes: naoLidas
  }
}