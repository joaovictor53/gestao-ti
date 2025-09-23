import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Bell, Check, CheckCheck, X } from 'lucide-react'
import { useNotificacoesUsuario, useMarcarNotificacaoLida, useMarcarTodasNotificacoesLidas } from '@/hooks/use-notificacoes'
import { useToast } from '@/hooks/use-toast'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface NotificationsProps {
  usuarioId: number
}

const formatTimeAgo = (date: string) => {
  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
    locale: ptBR
  })
}

const getNotificationIcon = (tipo: string) => {
  switch (tipo) {
    case 'chamado_criado':
      return '🎫'
    case 'chamado_atualizado':
      return '📝'
    case 'comentario_adicionado':
      return '💬'
    case 'chamado_atribuido':
      return '👤'
    default:
      return '📢'
  }
}

const getNotificationColor = (tipo: string) => {
  switch (tipo) {
    case 'chamado_criado':
      return 'bg-blue-100 text-blue-800'
    case 'chamado_atualizado':
      return 'bg-yellow-100 text-yellow-800'
    case 'comentario_adicionado':
      return 'bg-green-100 text-green-800'
    case 'chamado_atribuido':
      return 'bg-purple-100 text-purple-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const Notifications: React.FC<NotificationsProps> = ({ usuarioId }) => {
  const { toast } = useToast()
  const { data: notificacoes = [], isLoading, error } = useNotificacoesUsuario(usuarioId)
  const marcarLidaMutation = useMarcarNotificacaoLida()
  const marcarTodasLidasMutation = useMarcarTodasNotificacoesLidas()

  const handleMarcarLida = async (notificacaoId: number) => {
    try {
      await marcarLidaMutation.mutateAsync(notificacaoId)
      toast({
        title: 'Sucesso',
        description: 'Notificação marcada como lida'
      })
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao marcar notificação como lida',
        variant: 'destructive'
      })
    }
  }

  const handleMarcarTodasLidas = async () => {
    try {
      await marcarTodasLidasMutation.mutateAsync(usuarioId)
      toast({
        title: 'Sucesso',
        description: 'Todas as notificações foram marcadas como lidas'
      })
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao marcar todas as notificações como lidas',
        variant: 'destructive'
      })
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notificações
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notificações
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">Erro ao carregar notificações</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const notificacaosPendentes = notificacoes.filter(n => !n.lida)
  const notificacoesLidas = notificacoes.filter(n => n.lida)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notificações
            {notificacaosPendentes.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {notificacaosPendentes.length}
              </Badge>
            )}
          </CardTitle>
          {notificacaosPendentes.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarcarTodasLidas}
              disabled={marcarTodasLidasMutation.isPending}
            >
              <CheckCheck className="h-4 w-4 mr-2" />
              Marcar todas como lidas
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {notificacoes.length === 0 ? (
          <div className="text-center py-8">
            <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhuma notificação encontrada</p>
          </div>
        ) : (
          <ScrollArea className="h-[400px]">
            <div className="space-y-4">
              {/* Notificações não lidas */}
              {notificacaosPendentes.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm text-muted-foreground mb-3">Não lidas</h4>
                  <div className="space-y-3">
                    {notificacaosPendentes.map((notificacao) => (
                      <div
                        key={notificacao.id}
                        className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg border-l-4 border-primary"
                      >
                        <div className="text-lg">
                          {getNotificationIcon(notificacao.tipo)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <p className="font-medium text-sm">{notificacao.titulo}</p>
                              <p className="text-sm text-muted-foreground mt-1">
                                {notificacao.mensagem}
                              </p>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge 
                                  variant="secondary" 
                                  className={`text-xs ${getNotificationColor(notificacao.tipo)}`}
                                >
                                  {notificacao.tipo.replace('_', ' ')}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {formatTimeAgo(notificacao.criadaEm)}
                                </span>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarcarLida(notificacao.id)}
                              disabled={marcarLidaMutation.isPending}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Separador */}
              {notificacaosPendentes.length > 0 && notificacoesLidas.length > 0 && (
                <Separator />
              )}

              {/* Notificações lidas */}
              {notificacoesLidas.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm text-muted-foreground mb-3">Lidas</h4>
                  <div className="space-y-3">
                    {notificacoesLidas.map((notificacao) => (
                      <div
                        key={notificacao.id}
                        className="flex items-start gap-3 p-3 rounded-lg opacity-60"
                      >
                        <div className="text-lg">
                          {getNotificationIcon(notificacao.tipo)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{notificacao.titulo}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {notificacao.mensagem}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge 
                              variant="secondary" 
                              className={`text-xs ${getNotificationColor(notificacao.tipo)}`}
                            >
                              {notificacao.tipo.replace('_', ' ')}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatTimeAgo(notificacao.criadaEm)}
                            </span>
                            <Check className="h-3 w-3 text-green-600" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}

export default Notifications