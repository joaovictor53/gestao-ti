import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Filter, Search, Eye, Edit, Trash2, MessageSquare } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

const tickets = [
  {
    id: "#001",
    title: "Problema na impressora do setor fiscal",
    description: "A impressora HP LaserJet do setor fiscal não está funcionando. Apresenta erro de papel atolado mesmo com a bandeja vazia.",
    user: "João Silva",
    status: "Aberto",
    priority: "Média",
    created: "2024-01-15",
    category: "Hardware",
    assignedTo: "Carlos Tech"
  },
  {
    id: "#002",
    title: "Lentidão no sistema de vendas",
    description: "O sistema de vendas está muito lento, principalmente no módulo de relatórios. Os usuários estão reportando demora de mais de 2 minutos para gerar relatórios simples.",
    user: "Maria Santos",
    status: "Em Andamento",
    priority: "Alta",
    created: "2024-01-14",
    category: "Software",
    assignedTo: "Carlos Tech"
  },
  {
    id: "#003",
    title: "Acesso negado ao servidor de arquivos",
    description: "Usuários do departamento de vendas não conseguem acessar a pasta compartilhada no servidor. Erro de permissão negada.",
    user: "Carlos Tech",
    status: "Resolvido",
    priority: "Crítica",
    created: "2024-01-13",
    category: "Rede",
    assignedTo: "Carlos Tech"
  },
  {
    id: "#004",
    title: "Solicitação de novo software",
    description: "Solicitação para instalação do software Adobe Photoshop para o designer gráfico da empresa.",
    user: "Ana Costa",
    status: "Pendente",
    priority: "Baixa",
    created: "2024-01-12",
    category: "Software",
    assignedTo: null
  }
]

const Tickets = () => {
  const [ticketsList, setTicketsList] = useState(tickets)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [editingTicket, setEditingTicket] = useState<any>(null)
  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  const { toast } = useToast()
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

  const handleViewTicket = (ticket: any) => {
    setSelectedTicket(ticket)
    setIsViewModalOpen(true)
  }

  const handleEditTicket = (ticket: any) => {
    setEditingTicket(ticket)
    setIsEditModalOpen(true)
  }

  const handleDeleteTicket = (ticket: any) => {
    setTicketsList(prev => prev.filter(t => t.id !== ticket.id))
    toast({
      title: "Ticket excluído",
      description: `Ticket ${ticket.id} foi excluído com sucesso.`,
    })
  }

  const handleCreateTicket = (formData: any) => {
    const newTicket = {
      ...formData,
      id: `#${String(Date.now()).slice(-3)}`,
      created: new Date().toISOString().split('T')[0]
    }
    
    setTicketsList(prev => [newTicket, ...prev])
    setIsCreateModalOpen(false)
    toast({
      title: "Ticket criado",
      description: `Ticket ${newTicket.id} foi criado com sucesso.`,
    })
  }

  const handleUpdateTicket = (formData: any) => {
    const updatedTicket = {
      ...editingTicket,
      ...formData
    }
    
    setTicketsList(prev => prev.map(t => t.id === editingTicket.id ? updatedTicket : t))
    setIsEditModalOpen(false)
    setEditingTicket(null)
    toast({
      title: "Ticket atualizado",
      description: `Ticket ${updatedTicket.id} foi atualizado com sucesso.`,
    })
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
        <Button className="gap-2" onClick={() => setIsCreateModalOpen(true)}>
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
            {ticketsList.map((ticket) => (
              <div key={ticket.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-primary">{ticket.id}</span>
                      <Badge variant="outline">{ticket.category}</Badge>
                      {ticket.assignedTo && (
                        <Badge variant="secondary">Atribuído: {ticket.assignedTo}</Badge>
                      )}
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
                    <div className="flex gap-1">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewTicket(ticket)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditTicket(ticket)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteTicket(ticket)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* View Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              {selectedTicket?.id} - {selectedTicket?.title}
            </DialogTitle>
          </DialogHeader>
          
          {selectedTicket && (
            <div className="space-y-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{selectedTicket.category}</Badge>
                    <Badge className={getPriorityColor(selectedTicket.priority)}>
                      {selectedTicket.priority}
                    </Badge>
                    <Badge className={getStatusColor(selectedTicket.status)}>
                      {selectedTicket.status}
                    </Badge>
                  </div>
                  {selectedTicket.assignedTo && (
                    <p className="text-sm text-muted-foreground">
                      Atribuído para: <span className="font-medium">{selectedTicket.assignedTo}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">Informações do Ticket</h4>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Criado por:</span> {selectedTicket.user}</p>
                    <p><span className="font-medium">Data de criação:</span> {selectedTicket.created}</p>
                    <p><span className="font-medium">Categoria:</span> {selectedTicket.category}</p>
                    <p><span className="font-medium">Prioridade:</span> {selectedTicket.priority}</p>
                    <p><span className="font-medium">Status:</span> {selectedTicket.status}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold">Atribuição</h4>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-medium">Atribuído para:</span> 
                      {selectedTicket.assignedTo ? selectedTicket.assignedTo : "Não atribuído"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Descrição</h4>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm">{selectedTicket.description}</p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
                  Fechar
                </Button>
                <Button variant="outline" onClick={() => {
                  setIsViewModalOpen(false)
                  handleEditTicket(selectedTicket)
                }}>
                  <Edit className="h-4 w-4 mr-2" />
                  Editar
                </Button>
                <Button 
                  variant="outline" 
                  className="text-destructive hover:text-destructive"
                  onClick={() => {
                    setIsViewModalOpen(false)
                    handleDeleteTicket(selectedTicket)
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Excluir
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Novo Ticket</DialogTitle>
          </DialogHeader>
          <TicketForm onSubmit={handleCreateTicket} onCancel={() => setIsCreateModalOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Ticket</DialogTitle>
          </DialogHeader>
          <TicketForm 
            initialData={editingTicket} 
            onSubmit={handleUpdateTicket} 
            onCancel={() => setIsEditModalOpen(false)}
            isEditing 
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

const TicketForm = ({ initialData, onSubmit, onCancel, isEditing = false }: any) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    user: initialData?.user || '',
    category: initialData?.category || 'Hardware',
    priority: initialData?.priority || 'Média',
    status: initialData?.status || 'Aberto',
    assignedTo: initialData?.assignedTo || ''
  })

  const handleSubmit = (e: any) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 space-y-2">
          <Label htmlFor="title">Título</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="user">Usuário Solicitante</Label>
          <Input
            id="user"
            value={formData.user}
            onChange={(e) => setFormData(prev => ({ ...prev, user: e.target.value }))}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="assignedTo">Atribuído para</Label>
          <Input
            id="assignedTo"
            value={formData.assignedTo}
            onChange={(e) => setFormData(prev => ({ ...prev, assignedTo: e.target.value }))}
            placeholder="Nome do responsável"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Categoria</Label>
          <Select 
            value={formData.category} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Hardware">Hardware</SelectItem>
              <SelectItem value="Software">Software</SelectItem>
              <SelectItem value="Rede">Rede</SelectItem>
              <SelectItem value="Acesso">Acesso</SelectItem>
              <SelectItem value="Email">Email</SelectItem>
              <SelectItem value="Outros">Outros</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Prioridade</Label>
          <Select 
            value={formData.priority} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Baixa">Baixa</SelectItem>
              <SelectItem value="Média">Média</SelectItem>
              <SelectItem value="Alta">Alta</SelectItem>
              <SelectItem value="Crítica">Crítica</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select 
            value={formData.status} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Aberto">Aberto</SelectItem>
              <SelectItem value="Em Andamento">Em Andamento</SelectItem>
              <SelectItem value="Pendente">Pendente</SelectItem>
              <SelectItem value="Resolvido">Resolvido</SelectItem>
              <SelectItem value="Fechado">Fechado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          rows={4}
          placeholder="Descreva o problema ou solicitação detalhadamente..."
          required
        />
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">
          {isEditing ? 'Atualizar' : 'Criar'}
        </Button>
      </div>
    </form>
  )
}

export default Tickets