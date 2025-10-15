import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Ticket, Monitor, Users, AlertTriangle, CheckCircle, Clock, TrendingUp, Plus, FileText, Loader2 } from "lucide-react"
import { useChamados } from "@/hooks/use-chamados"
import { useEquipments } from "@/hooks/use-equipments"
import { useUsuarios } from "@/hooks/use-usuarios"
import { useNotificacoes } from "@/hooks/use-notificacoes"
import { inventoryService } from "@/services/inventoryService"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

export function DashboardStats() {
  const navigate = useNavigate()
  const { hasPermission } = useAuth()
  
  // Buscar dados reais das APIs
  const { data: chamados = [], isLoading: loadingChamados } = useChamados()
  const { data: equipments = [], isLoading: loadingEquipments } = useEquipments()
  const { data: usuarios = [], isLoading: loadingUsuarios } = useUsuarios()
  const { data: notificacoes = [], isLoading: loadingNotificacoes } = useNotificacoes()

  // Buscar estatísticas de equipamentos
  const { data: equipmentStats, isLoading: loadingEquipmentStats } = useQuery({
    queryKey: ['equipment-stats'],
    queryFn: () => inventoryService.getEquipmentStats(),
    refetchInterval: 30000, // Atualizar a cada 30 segundos
  })

  // Calcular estatísticas dos dados reais
  const ticketsAbertos = chamados.filter(c => c.status === 'ABERTO' || c.status === 'EM_ANDAMENTO').length
  const equipamentosAtivos = equipmentStats?.ativos || equipments.filter(e => e.status === 'ATIVO').length
  const usuariosAtivos = usuarios.filter(u => u.ativo).length
  const incidentesCriticos = chamados.filter(c => c.prioridade === 'CRITICA').length

  // Criar atividade recente baseada em dados reais
  const recentActivity = [
    ...chamados.slice(0, 2).map(chamado => ({
      id: `ticket-${chamado.id}`,
      type: "ticket",
      title: chamado.titulo,
      user: chamado.solicitante?.nome || "Usuário",
      time: formatDistanceToNow(new Date(chamado.criadoEm), { addSuffix: true, locale: ptBR }),
      status: chamado.status.toLowerCase(),
      icon: Ticket
    })),
    ...notificacoes.slice(0, 2).map(notif => ({
      id: `notif-${notif.id}`,
      type: "notification",
      title: notif.titulo,
      user: "Sistema",
      time: formatDistanceToNow(new Date(notif.criadoEm), { addSuffix: true, locale: ptBR }),
      status: notif.lida ? "lida" : "nova",
      icon: CheckCircle
    }))
  ].slice(0, 4)

  const stats = [
    {
      title: "Tickets Abertos",
      value: loadingChamados ? "..." : ticketsAbertos.toString(),
      icon: Ticket,
      trend: "+12%",
      color: "text-warning",
      loading: loadingChamados
    },
    {
      title: "Equipamentos Ativos",
      value: loadingEquipments || loadingEquipmentStats ? "..." : equipamentosAtivos.toString(),
      icon: Monitor,
      trend: "+2%",
      color: "text-primary",
      loading: loadingEquipments || loadingEquipmentStats
    },
    {
      title: "Usuários Ativos",
      value: loadingUsuarios ? "..." : usuariosAtivos.toString(),
      icon: Users,
      trend: "+5%",
      color: "text-success",
      loading: loadingUsuarios
    },
    {
      title: "Incidentes Críticos",
      value: loadingChamados ? "..." : incidentesCriticos.toString(),
      icon: AlertTriangle,
      trend: "-25%",
      color: "text-destructive",
      loading: loadingChamados
    }
  ]

  // Funções para navegação dos botões de ação rápida
  const handleNewTicket = () => {
    if (hasPermission('chamados.criar')) {
      navigate('/tickets')
    }
  }

  const handleAddEquipment = () => {
    if (hasPermission('inventario.criar')) {
      navigate('/inventory')
    }
  }

  const handleNewUser = () => {
    if (hasPermission('usuarios.criar')) {
      navigate('/users')
    }
  }

  const handleGenerateReport = () => {
    if (hasPermission('relatorios.visualizar')) {
      navigate('/reports')
    }
  }
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aberto':
      case 'em_andamento':
        return 'text-warning'
      case 'resolvido':
      case 'concluído':
      case 'lida':
        return 'text-success'
      case 'fechado':
        return 'text-muted-foreground'
      case 'nova':
        return 'text-primary'
      default:
        return 'text-muted-foreground'
    }
  }

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'aberto':
      case 'em_andamento':
        return 'bg-warning/10'
      case 'resolvido':
      case 'concluído':
      case 'lida':
        return 'bg-success/10'
      case 'fechado':
        return 'bg-muted'
      case 'nova':
        return 'bg-primary/10'
      default:
        return 'bg-muted'
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-gradient-to-br from-card to-accent/20 hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              {stat.loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              ) : (
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stat.loading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Carregando...
                  </div>
                ) : (
                  stat.value
                )}
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {stat.trend} em relação ao mês passado
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Atividade Recente
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingChamados || loadingNotificacoes ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="ml-2">Carregando atividades...</span>
              </div>
            ) : recentActivity.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma atividade recente encontrada
              </div>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors">
                    <div className={`p-2 rounded-full ${getStatusBg(activity.status)}`}>
                      <activity.icon className={`h-4 w-4 ${getStatusColor(activity.status)}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {activity.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        por {activity.user} • {activity.time}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(activity.status)} ${getStatusBg(activity.status)} font-medium`}>
                      {activity.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button 
                onClick={handleNewTicket}
                className="h-auto p-4 flex-col items-start"
                variant="outline"
                disabled={!hasPermission('chamados.criar')}
              >
                <Ticket className="h-5 w-5 text-primary mb-2" />
                <p className="text-sm font-medium">Novo Ticket</p>
                <p className="text-xs text-muted-foreground">Abrir chamado</p>
              </Button>
              <Button 
                onClick={handleAddEquipment}
                className="h-auto p-4 flex-col items-start"
                variant="outline"
                disabled={!hasPermission('inventario.criar')}
              >
                <Monitor className="h-5 w-5 text-primary mb-2" />
                <p className="text-sm font-medium">Adicionar Equipamento</p>
                <p className="text-xs text-muted-foreground">Inventário</p>
              </Button>
              <Button 
                onClick={handleNewUser}
                className="h-auto p-4 flex-col items-start"
                variant="outline"
                disabled={!hasPermission('usuarios.criar')}
              >
                <Users className="h-5 w-5 text-primary mb-2" />
                <p className="text-sm font-medium">Novo Usuário</p>
                <p className="text-xs text-muted-foreground">Cadastrar</p>
              </Button>
              <Button 
                onClick={handleGenerateReport}
                className="h-auto p-4 flex-col items-start"
                variant="outline"
                disabled={!hasPermission('relatorios.visualizar')}
              >
                <FileText className="h-5 w-5 text-primary mb-2" />
                <p className="text-sm font-medium">Relatório</p>
                <p className="text-xs text-muted-foreground">Gerar</p>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}