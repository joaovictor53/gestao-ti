import React from 'react'
import { Bell, Check, CheckCheck, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useNotificacoesUsuario, useMarcarNotificacaoLida, useMarcarTodasNotificacoesLidas } from '@/hooks/use-notificacoes'
import { useAuth } from '@/contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

export function NotificationBell() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data: notificacoes = [], isLoading } = useNotificacoesUsuario(user?.id || 0)
  const marcarLidaMutation = useMarcarNotificacaoLida()
  const marcarTodasLidasMutation = useMarcarTodasNotificacoesLidas()

  const naoLidas = notificacoes.filter(n => !n.lida).length

  const handleMarcarComoLida = (notificacaoId: number) => {
    marcarLidaMutation.mutate(notificacaoId)
  }

  const handleMarcarTodasComoLidas = () => {
    if (user?.id) {
      marcarTodasLidasMutation.mutate(user.id)
    }
  }

  const handleNotificationClick = (notificacao: any) => {
    // Marcar como lida se não estiver lida
    if (!notificacao.lida) {
      handleMarcarComoLida(notificacao.id)
    }
    
    // Redirecionar para a página de chamados
    navigate('/tickets')
  }

  const getNotificationIcon = (tipo: string) => {
    switch (tipo) {
      case 'SUCESSO':
        return <Check className="h-4 w-4 text-green-500" />
      case 'ERRO':
        return <X className="h-4 w-4 text-red-500" />
      case 'AVISO':
        return <Bell className="h-4 w-4 text-yellow-500" />
      default:
        return <Bell className="h-4 w-4 text-blue-500" />
    }
  }

  const getNotificationColor = (tipo: string) => {
    switch (tipo) {
      case 'SUCESSO': return 'bg-green-50 border-green-200'
      case 'ERRO': return 'bg-red-50 border-red-200'
      case 'AVISO': return 'bg-yellow-50 border-yellow-200'
      default: return 'bg-blue-50 border-blue-200'
    }
  }

  if (!user) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {naoLidas > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {naoLidas > 99 ? '99+' : naoLidas}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notificações</span>
          {naoLidas > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleMarcarTodasComoLidas}
              className="h-auto p-1 text-xs"
              disabled={marcarTodasLidasMutation.isPending}
            >
              <CheckCheck className="h-3 w-3 mr-1" />
              Marcar todas como lidas
            </Button>
          )}
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator />
        
        <ScrollArea className="h-96">
          {isLoading ? (
            <div className="p-4 text-center text-muted-foreground">
              Carregando...
            </div>
          ) : notificacoes.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              Nenhuma notificação
            </div>
          ) : (
            notificacoes.map((notificacao) => (
              <DropdownMenuItem
                key={notificacao.id}
                className={`p-4 cursor-pointer border-l-4 ${
                  !notificacao.lida ? 'bg-blue-50 border-l-blue-500' : 'border-l-transparent'
                } ${getNotificationColor(notificacao.tipo)}`}
                onClick={() => handleNotificationClick(notificacao)}
              >
                <div className="flex items-start space-x-3 w-full">
                  <div className="flex-shrink-0">
                    {getNotificationIcon(notificacao.tipo)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {notificacao.titulo}
                      </p>
                      {!notificacao.lida && (
                        <Badge variant="secondary" className="ml-2 h-2 w-2 p-0 bg-blue-500" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {notificacao.mensagem}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDistanceToNow(new Date(notificacao.criadoEm), {
                        addSuffix: true,
                        locale: ptBR
                      })}
                    </p>
                  </div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </ScrollArea>
        
        {notificacoes.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-center justify-center">
              <span className="text-sm text-muted-foreground">
                Ver todas as notificações
              </span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}