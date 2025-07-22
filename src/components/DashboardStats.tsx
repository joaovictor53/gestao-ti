import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Ticket, Monitor, Users, AlertTriangle, CheckCircle, Clock, TrendingUp } from "lucide-react"

const stats = [
  {
    title: "Tickets Abertos",
    value: "23",
    icon: Ticket,
    trend: "+12%",
    color: "text-warning"
  },
  {
    title: "Equipamentos Ativos",
    value: "156",
    icon: Monitor,
    trend: "+2%",
    color: "text-primary"
  },
  {
    title: "Usuários Online",
    value: "89",
    icon: Users,
    trend: "+5%",
    color: "text-success"
  },
  {
    title: "Incidentes Críticos",
    value: "3",
    icon: AlertTriangle,
    trend: "-25%",
    color: "text-destructive"
  }
]

const recentActivity = [
  {
    id: 1,
    type: "ticket",
    title: "Problema na impressora do setor fiscal",
    user: "João Silva",
    time: "2 min atrás",
    status: "aberto",
    icon: Ticket
  },
  {
    id: 2,
    type: "equipment",
    title: "Novo computador adicionado ao inventário",
    user: "Sistema",
    time: "15 min atrás",
    status: "concluído",
    icon: Monitor
  },
  {
    id: 3,
    type: "user",
    title: "Maria Santos fez login no sistema",
    user: "Maria Santos",
    time: "1 hora atrás",
    status: "info",
    icon: Users
  },
  {
    id: 4,
    type: "ticket",
    title: "Ticket #1234 foi resolvido",
    user: "Carlos Tech",
    time: "2 horas atrás",
    status: "resolvido",
    icon: CheckCircle
  }
]

export function DashboardStats() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "aberto":
        return "text-warning"
      case "concluído":
      case "resolvido":
        return "text-success"
      case "crítico":
        return "text-destructive"
      default:
        return "text-muted-foreground"
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="bg-gradient-to-br from-card to-accent/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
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
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors">
                  <activity.icon className={`h-4 w-4 mt-1 ${getStatusColor(activity.status)}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {activity.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      por {activity.user} • {activity.time}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full bg-accent ${getStatusColor(activity.status)}`}>
                    {activity.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <button className="p-4 border rounded-lg hover:bg-accent transition-colors text-left">
                <Ticket className="h-5 w-5 text-primary mb-2" />
                <p className="text-sm font-medium">Novo Ticket</p>
                <p className="text-xs text-muted-foreground">Abrir chamado</p>
              </button>
              <button className="p-4 border rounded-lg hover:bg-accent transition-colors text-left">
                <Monitor className="h-5 w-5 text-primary mb-2" />
                <p className="text-sm font-medium">Adicionar Equipamento</p>
                <p className="text-xs text-muted-foreground">Inventário</p>
              </button>
              <button className="p-4 border rounded-lg hover:bg-accent transition-colors text-left">
                <Users className="h-5 w-5 text-primary mb-2" />
                <p className="text-sm font-medium">Novo Usuário</p>
                <p className="text-xs text-muted-foreground">Cadastrar</p>
              </button>
              <button className="p-4 border rounded-lg hover:bg-accent transition-colors text-left">
                <AlertTriangle className="h-5 w-5 text-primary mb-2" />
                <p className="text-sm font-medium">Relatório</p>
                <p className="text-xs text-muted-foreground">Gerar</p>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}