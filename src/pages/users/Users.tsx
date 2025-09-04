import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Filter, Search, User, Mail, Phone } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const users = [
  {
    id: "001",
    name: "João Silva",
    email: "joao.silva@empresa.com",
    department: "Fiscal",
    role: "Usuário",
    status: "Ativo",
    lastLogin: "2024-01-15 14:30",
    phone: "(11) 9999-1234"
  },
  {
    id: "002",
    name: "Maria Santos",
    email: "maria.santos@empresa.com",
    department: "Gerência",
    role: "Gerente",
    status: "Ativo",
    lastLogin: "2024-01-15 09:15",
    phone: "(11) 9999-5678"
  },
  {
    id: "003",
    name: "Carlos Tech",
    email: "carlos.tech@empresa.com",
    department: "TI",
    role: "Administrador",
    status: "Ativo",
    lastLogin: "2024-01-15 16:45",
    phone: "(11) 9999-9012"
  },
  {
    id: "004",
    name: "Ana Costa",
    email: "ana.costa@empresa.com",
    department: "Vendas",
    role: "Usuário",
    status: "Inativo",
    lastLogin: "2024-01-10 11:20",
    phone: "(11) 9999-3456"
  }
]

const userStats = [
  { label: "Total de Usuários", value: "89", color: "text-primary" },
  { label: "Ativos", value: "82", color: "text-success" },
  { label: "Inativos", value: "7", color: "text-muted-foreground" },
  { label: "Administradores", value: "4", color: "text-warning" }
]

const Users = () => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ativo":
        return "bg-success text-success-foreground"
      case "Inativo":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Administrador":
        return "bg-destructive text-destructive-foreground"
      case "Gerente":
        return "bg-warning text-warning-foreground"
      case "Usuário":
        return "bg-primary text-primary-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Usuários</h1>
          <p className="text-muted-foreground">
            Gerenciar usuários e permissões do sistema
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Novo Usuário
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {userStats.map((stat, index) => (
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
            <CardTitle>Lista de Usuários</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar usuários..." 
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
            {users.map((user) => (
              <div key={user.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-primary">#{user.id}</span>
                        <Badge variant="outline">{user.department}</Badge>
                      </div>
                      <h3 className="font-medium">{user.name}</h3>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          {user.email}
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3" />
                          {user.phone}
                        </div>
                        <p>Último login: {user.lastLogin}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getRoleColor(user.role)}>
                      {user.role}
                    </Badge>
                    <Badge className={getStatusColor(user.status)}>
                      {user.status}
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

export default Users