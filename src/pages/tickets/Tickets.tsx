import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Filter, Search } from "lucide-react"
import { Input } from "@/components/ui/input"

const tickets = [
  {
    id: "#001",
    title: "Problema na impressora do setor fiscal",
    user: "João Silva",
    status: "Aberto",
    priority: "Média",
    created: "2024-01-15",
    category: "Hardware"
  },
  {
    id: "#002",
    title: "Lentidão no sistema de vendas",
    user: "Maria Santos",
    status: "Em Andamento",
    priority: "Alta",
    created: "2024-01-14",
    category: "Software"
  },
  {
    id: "#003",
    title: "Acesso negado ao servidor de arquivos",
    user: "Carlos Tech",
    status: "Resolvido",
    priority: "Crítica",
    created: "2024-01-13",
    category: "Rede"
  },
  {
    id: "#004",
    title: "Solicitação de novo software",
    user: "Ana Costa",
    status: "Pendente",
    priority: "Baixa",
    created: "2024-01-12",
    category: "Software"
  }
]

const Tickets = () => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Aberto":
        return "bg-warning text-warning-foreground"
      case "Em Andamento":
        return "bg-primary text-primary-foreground"
      case "Resolvido":
        return "bg-success text-success-foreground"
      case "Pendente":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Crítica":
        return "bg-destructive text-destructive-foreground"
      case "Alta":
        return "bg-warning text-warning-foreground"
      case "Média":
        return "bg-primary text-primary-foreground"
      case "Baixa":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tickets</h1>
          <p className="text-muted-foreground">
            Gerenciar chamados e solicitações
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Novo Ticket
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lista de Tickets</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar tickets..." 
                  className="pl-10 w-64"
                />
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="h-4 w-4" />
                Filtros
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <div key={ticket.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-primary">{ticket.id}</span>
                      <Badge variant="outline">{ticket.category}</Badge>
                    </div>
                    <h3 className="font-medium">{ticket.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      Criado por {ticket.user} em {ticket.created}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getPriorityColor(ticket.priority)}>
                      {ticket.priority}
                    </Badge>
                    <Badge className={getStatusColor(ticket.status)}>
                      {ticket.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Tickets