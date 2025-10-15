import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Bell, Settings } from 'lucide-react'
import { useNotificacoesNaoLidas } from '@/hooks/use-notificacoes'
import NotificationsComponent from '@/components/Notifications'

// Mock do usuário atual - em uma aplicação real, isso viria do contexto de autenticação
const CURRENT_USER_ID = 1

const NotificationsPage: React.FC = () => {
  const { data: naoLidas = 0 } = useNotificacoesNaoLidas(CURRENT_USER_ID)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notificações</h1>
          <p className="text-muted-foreground">
            Acompanhe todas as atualizações e atividades do sistema
          </p>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Não Lidas</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{naoLidas}</div>
            <p className="text-xs text-muted-foreground">
              {naoLidas === 1 ? 'notificação pendente' : 'notificações pendentes'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Configurações</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Ativas</div>
            <p className="text-xs text-muted-foreground">
              Todas as notificações habilitadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tipos</CardTitle>
            <Badge variant="outline">4</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-sm space-y-1">
              <div className="flex items-center gap-2">
                <span>🎫</span>
                <span className="text-xs">Chamados</span>
              </div>
              <div className="flex items-center gap-2">
                <span>💬</span>
                <span className="text-xs">Comentários</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <Badge className="bg-green-100 text-green-800">Online</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">✓</div>
            <p className="text-xs text-muted-foreground">
              Sistema funcionando normalmente
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Componente de Notificações */}
      <NotificationsComponent usuarioId={CURRENT_USER_ID} />
    </div>
  )
}

export default NotificationsPage