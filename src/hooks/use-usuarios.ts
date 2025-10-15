import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { 
  getUsuarios, 
  getUsuario, 
  createUsuario, 
  updateUsuario, 
  deleteUsuario,
  toggleUsuarioStatus,
  changeUsuarioPassword,
  updateUsuarioFuncoes,
  type Usuario, 
  type UsuarioCreate, 
  type UsuarioUpdate 
} from '@/lib/api'
import { useToast } from '@/hooks/use-toast'

const QUERY_KEYS = {
  usuarios: ['usuarios'] as const,
  usuario: (id: number) => ['usuarios', id] as const,
}

// Hook para listar todos os usuários
export function useUsuarios() {
  return useQuery({
    queryKey: QUERY_KEYS.usuarios,
    queryFn: getUsuarios,
  })
}

// Hook para obter um usuário específico
export function useUsuario(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.usuario(id),
    queryFn: () => getUsuario(id),
    enabled: !!id,
  })
}

// Hook para criar um novo usuário
export function useCreateUsuario() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: createUsuario,
    onSuccess: (newUsuario) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.usuarios })
      
      toast({
        title: 'Usuário criado',
        description: `Usuário "${newUsuario.nome}" foi criado com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao criar usuário',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para atualizar um usuário
export function useUpdateUsuario() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UsuarioUpdate }) => 
      updateUsuario(id, data),
    onSuccess: (updatedUsuario) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.usuarios })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.usuario(updatedUsuario.id) })
      
      toast({
        title: 'Usuário atualizado',
        description: `Usuário "${updatedUsuario.nome}" foi atualizado com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao atualizar usuário',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para deletar um usuário
export function useDeleteUsuario() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: deleteUsuario,
    onSuccess: (_, deletedId) => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.usuario(deletedId) })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.usuarios })
      
      toast({
        title: 'Usuário excluído',
        description: 'Usuário foi excluído com sucesso.',
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao excluir usuário',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para alternar status do usuário (ativar/desativar)
export function useToggleUsuarioStatus() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: toggleUsuarioStatus,
    onSuccess: (updatedUsuario) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.usuarios })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.usuario(updatedUsuario.id) })
      
      const status = updatedUsuario.ativo ? 'ativado' : 'desativado'
      toast({
        title: 'Status alterado',
        description: `Usuário "${updatedUsuario.nome}" foi ${status} com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao alterar status',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para alterar senha do usuário
export function useChangeUsuarioPassword() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, newPassword }: { id: number; newPassword: string }) => 
      changeUsuarioPassword(id, newPassword),
    onSuccess: (updatedUsuario) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.usuarios })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.usuario(updatedUsuario.id) })
      
      toast({
        title: 'Senha alterada',
        description: `Senha do usuário "${updatedUsuario.nome}" foi alterada com sucesso.`,
      })
    },
    onError: (error) => {
      toast({
        title: 'Erro ao alterar senha',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

// Hook para atualizar funções (roles) do usuário
export function useUpdateUsuarioFuncoes() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, funcao_ids }: { id: number; funcao_ids: number[] }) =>
      updateUsuarioFuncoes(id, funcao_ids),
    onSuccess: (updatedUsuario) => {
      queryClient.invalidateQueries({ queryKey: ['usuarios'] })
      queryClient.invalidateQueries({ queryKey: ['usuarios', updatedUsuario.id] })
      toast({
        title: 'Funções atualizadas',
        description: `Funções do usuário "${updatedUsuario.nome}" foram atualizadas com sucesso.`,
      })
    },
    onError: (error: any) => {
      toast({
        title: 'Erro ao atualizar funções',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}