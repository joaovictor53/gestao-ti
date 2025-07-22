import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Filter, Search, Monitor, Smartphone, Printer, Server } from "lucide-react"
import { Input } from "@/components/ui/input"

const equipment = [
  {
    id: "EQ001",
    name: "Desktop Dell OptiPlex 7090",
    type: "Computador",
    user: "João Silva",
    location: "Setor Fiscal",
    status: "Ativo",
    lastUpdate: "2024-01-15",
    icon: Monitor
  },
  {
    id: "EQ002", 
    name: "iPhone 13 Pro",
    type: "Celular",
    user: "Maria Santos",
    location: "Gerência",
    status: "Ativo",
    lastUpdate: "2024-01-14",
    icon: Smartphone
  },
  {
    id: "EQ003",
    name: "Impressora HP LaserJet Pro",
    type: "Impressora",
    user: "Compartilhado",
    location: "Administração",
    status: "Manutenção",
    lastUpdate: "2024-01-13",
    icon: Printer
  },
  {
    id: "EQ004",
    name: "Servidor Dell PowerEdge R740",
    type: "Servidor",
    user: "Infraestrutura",
    location: "Data Center",
    status: "Ativo",
    lastUpdate: "2024-01-12",
    icon: Server
  }
]

const stats = [
  { label: "Total de Equipamentos", value: "156", color: "text-primary" },
  { label: "Ativos", value: "142", color: "text-success" },
  { label: "Em Manutenção", value: "8", color: "text-warning" },
  { label: "Inativos", value: "6", color: "text-muted-foreground" }
]

const Inventory = () => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ativo":
        return "bg-success text-success-foreground"
      case "Manutenção":
        return "bg-warning text-warning-foreground"
      case "Inativo":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventário</h1>
          <p className="text-muted-foreground">
            Gerenciar equipamentos e ativos de TI
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Adicionar Equipamento
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className={`text-sm ${stat.color}`}>{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Equipamentos</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar equipamentos..." 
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
            {equipment.map((item) => (
              <div key={item.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-accent rounded-lg">
                      <item.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-primary">{item.id}</span>
                        <Badge variant="outline">{item.type}</Badge>
                      </div>
                      <h3 className="font-medium">{item.name}</h3>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>Usuário: {item.user}</p>
                        <p>Local: {item.location}</p>
                        <p>Última atualização: {item.lastUpdate}</p>
                      </div>
                    </div>
                  </div>
                  <Badge className={getStatusColor(item.status)}>
                    {item.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Inventory