import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Filter, Search, Eye, Edit, Trash2, MessageSquare, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useChamados, useCreateChamado, useUpdateChamado, useDeleteChamado } from "@/hooks/use-chamados"
import { type Chamado, Equipment } from "@/lib/api"
import { useState, useMemo } from "react"
import Comments from "@/components/Comments"
import { useAuth } from "@/contexts/AuthContext"
import { useEquipments } from "@/hooks/use-equipments"

// Mapeamento de status e prioridades entre frontend e backend
const statusMap = {
  'ABERTO': 'Aberto',
  'EM_ANDAMENTO': 'Em Andamento', 
  'RESOLVIDO': 'Resolvido',
  'FECHADO': 'Fechado'
} as const

const priorityMap = {
  'BAIXA': 'Baixa',
  'MEDIA': 'Média',
  'ALTA': 'Alta', 
  'CRITICA': 'Crítica'
} as const

const reverseStatusMap = Object.fromEntries(
  Object.entries(statusMap).map(([k, v]) => [v, k])
) as Record<string, keyof typeof statusMap>

const reversePriorityMap = Object.fromEntries(
  Object.entries(priorityMap).map(([k, v]) => [v, k])
) as Record<string, keyof typeof priorityMap>

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const Tickets = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [editingTicket, setEditingTicket] = useState<Chamado | null>(null)
  const [selectedTicket, setSelectedTicket] = useState<Chamado | null>(null)
  
  const { data: chamados = [], isLoading, error } = useChamados()
  const createMutation = useCreateChamado()
  const updateMutation = useUpdateChamado()
  const deleteMutation = useDeleteChamado()
  const { toast } = useToast()
  const { user, hasPermission } = useAuth()

  // Filtrar chamados baseado nas permissões do usuário
  const filteredChamados = useMemo(() => {
    if (!user) return []
    
    // Usuários com permissão para ver todos os chamados
    if (hasPermission('chamados.visualizar_todos')) {
      return chamados
    }
    
    // Usuários que só podem ver seus próprios chamados ou do departamento
    if (hasPermission('chamados.visualizar_proprios')) {
      return chamados.filter(chamado => 
        chamado.departamento?.id === user.departamento_id
      )
    }
    
    return []
  }, [chamados, user, hasPermission])
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Aberto":
        return "bg-warning text-warning-foreground"
      case "Em Andamento":
        return "bg-primary text-primary-foreground"
      case "Resolvido":
        return "bg-success text-success-foreground"
      case "Fechado":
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



  const handleViewTicket = (ticket: Chamado) => {
    setSelectedTicket(ticket)
    setIsViewModalOpen(true)
  }

  const handleEditTicket = (ticket: Chamado) => {
    setEditingTicket(ticket)
    setIsEditModalOpen(true)
  }

  const handleDeleteTicket = (ticket: Chamado) => {
    deleteMutation.mutate(ticket.id)
  }

  const handleCreateTicket = (formData: any) => {
    const payload = {
      titulo: formData.title,
      descricao: formData.description,
      status: reverseStatusMap[formData.status] || 'ABERTO',
      prioridade: reversePriorityMap[formData.priority] || 'MEDIA',
      categoria: formData.categoria || null,
      equipamento_id: formData.equipamento_id || null
    }
    
    createMutation.mutate(payload, {
      onSuccess: () => {
        setIsCreateModalOpen(false)
      }
    })
  }

  const handleUpdateTicket = (formData: any) => {
    if (!editingTicket) return
    
    const payload = {
      titulo: formData.title,
      descricao: formData.description,
      status: reverseStatusMap[formData.status],
      prioridade: reversePriorityMap[formData.priority],
      categoria: formData.categoria || null,
      equipamento_id: formData.equipamento_id || null
    }
    
    updateMutation.mutate(
      { id: editingTicket.id, data: payload },
      {
        onSuccess: () => {
          setIsEditModalOpen(false)
          setEditingTicket(null)
        }
      }
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Carregando chamados...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center text-destructive p-8">
        <p>Erro ao carregar chamados: {error.message}</p>
        <Button onClick={() => window.location.reload()} className="mt-4">
          Tentar novamente
        </Button>
      </div>
    )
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
            {filteredChamados.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>Nenhum chamado encontrado.</p>
                <Button 
                  onClick={() => setIsCreateModalOpen(true)}
                  className="mt-4"
                >
                  Criar primeiro chamado
                </Button>
              </div>
            ) : (
              filteredChamados.map((chamado) => (
                <div key={chamado.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-primary">#{chamado.id}</span>
                        <Badge variant="outline">Chamado</Badge>
                        {chamado.criado_por && (
                          <Badge variant="secondary" className="text-xs">
                            Solicitante: {chamado.criado_por.nome}
                          </Badge>
                        )}
                      </div>
                      <h3 className="font-medium">{chamado.titulo}</h3>
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">
                          Criado em {formatDate(chamado.criadoEm)}
                          {chamado.atualizadoEm && chamado.atualizadoEm !== chamado.criadoEm && (
                            <span> • Atualizado em {formatDate(chamado.atualizadoEm)}</span>
                          )}
                        </p>
                        {chamado.criado_por && (
                          <p className="text-sm text-muted-foreground">
                            <span className="font-medium">Solicitante:</span> {chamado.criado_por.nome}
                            {chamado.criado_por.email && (
                              <span className="text-xs ml-1">({chamado.criado_por.email})</span>
                            )}
                          </p>
                        )}
                        {chamado.departamento && (
                          <p className="text-sm text-muted-foreground">
                            <span className="font-medium">Departamento:</span> {chamado.departamento.nome}
                          </p>
                        )}
                        {chamado.categoria && (
                          <p className="text-sm text-muted-foreground">
                            <span className="font-medium">Categoria:</span> {chamado.categoria}
                          </p>
                        )}
                        {chamado.equipamento && (
                          <p className="text-sm text-muted-foreground">
                            <span className="font-medium">Equipamento:</span> {chamado.equipamento.nome} - {chamado.equipamento.tipo}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(priorityMap[chamado.prioridade])}>
                        {priorityMap[chamado.prioridade]}
                      </Badge>
                      <Badge className={getStatusColor(statusMap[chamado.status])}>
                        {statusMap[chamado.status]}
                      </Badge>
                      <div className="flex gap-1">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleViewTicket(chamado)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {hasPermission('chamados.editar') && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEditTicket(chamado)}
                            disabled={updateMutation.isPending}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        {hasPermission('chamados.excluir') && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDeleteTicket(chamado)}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* View Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              #{selectedTicket?.id} - {selectedTicket?.titulo}
            </DialogTitle>
          </DialogHeader>
          
          {selectedTicket && (
            <div className="space-y-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">Chamado</Badge>
                    <Badge className={getPriorityColor(priorityMap[selectedTicket.prioridade])}>
                      {priorityMap[selectedTicket.prioridade]}
                    </Badge>
                    <Badge className={getStatusColor(statusMap[selectedTicket.status])}>
                      {statusMap[selectedTicket.status]}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">Informações do Chamado</h4>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">ID:</span> #{selectedTicket.id}</p>
                    <p><span className="font-medium">Título:</span> {selectedTicket.titulo}</p>
                    <p><span className="font-medium">Data de criação:</span> {formatDate(selectedTicket.criadoEm)}</p>
                    <p><span className="font-medium">Prioridade:</span> {priorityMap[selectedTicket.prioridade]}</p>
                    <p><span className="font-medium">Status:</span> {statusMap[selectedTicket.status]}</p>
                    {selectedTicket.categoria && (
                      <p><span className="font-medium">Categoria:</span> {selectedTicket.categoria}</p>
                    )}
                    {selectedTicket.equipamento && (
                      <p><span className="font-medium">Equipamento:</span> {selectedTicket.equipamento.nome} - {selectedTicket.equipamento.tipo}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold">Histórico</h4>
                  <div className="space-y-2 text-sm">
                    {selectedTicket.atualizadoEm && selectedTicket.atualizadoEm !== selectedTicket.criadoEm && (
                      <p>
                        <span className="font-medium">Última atualização:</span> {formatDate(selectedTicket.atualizadoEm)}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Descrição</h4>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm">{selectedTicket.descricao || 'Sem descrição'}</p>
                </div>
              </div>

              <Separator />

              {/* Seção de Comentários */}
              <div className="space-y-4">
                <Comments chamadoId={selectedTicket.id} />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
                  Fechar
                </Button>
                {hasPermission('chamados.editar') && (
                  <Button variant="outline" onClick={() => {
                    setIsViewModalOpen(false)
                    handleEditTicket(selectedTicket)
                  }}>
                    <Edit className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                )}
                {hasPermission('chamados.excluir') && (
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
                )}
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
  const { user, hasPermission } = useAuth()
  const [formData, setFormData] = useState({
    title: initialData?.titulo || '',
    description: initialData?.descricao || '',
    priority: initialData ? priorityMap[initialData.prioridade] : 'Média',
    status: initialData ? statusMap[initialData.status] : 'Aberto',
    categoria: initialData?.categoria || '',
    equipamento_id: initialData?.equipamento_id || ''
  })

  // Buscar equipamentos do departamento do usuário
  const { data: equipments = [] } = useEquipments()
  const userDepartmentEquipments = equipments.filter(
    (equipment: Equipment) => equipment.departamento_id === user?.departamento_id
  )

  const handleSubmit = (e: any) => {
    e.preventDefault()
    onSubmit(formData)
  }

  // Verificar se o usuário pode editar status
  const canEditStatus = hasPermission('chamados.editar')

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
          <Label htmlFor="categoria">Categoria</Label>
          <Select 
            value={formData.categoria} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, categoria: value, equipamento_id: value === 'equipamento' ? prev.equipamento_id : '' }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione uma categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="computador">Computador</SelectItem>
              <SelectItem value="impressora">Impressora</SelectItem>
              <SelectItem value="equipamento">Equipamento Específico</SelectItem>
              <SelectItem value="email">E-mail</SelectItem>
              <SelectItem value="internet">Internet</SelectItem>
              <SelectItem value="sistema">Sistema</SelectItem>
              <SelectItem value="telefone">Telefone</SelectItem>
              <SelectItem value="outro">Outro</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {formData.categoria === 'equipamento' && userDepartmentEquipments.length > 0 && (
          <div className="col-span-2 space-y-2">
            <Label htmlFor="equipamento">Equipamento</Label>
            <Select 
              value={formData.equipamento_id.toString()} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, equipamento_id: parseInt(value) }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um equipamento" />
              </SelectTrigger>
              <SelectContent>
                {userDepartmentEquipments.map((equipment: Equipment) => (
                  <SelectItem key={equipment.id} value={equipment.id.toString()}>
                    {equipment.nome} - {equipment.tipo} ({equipment.numero_serie})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {canEditStatus && (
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
                <SelectItem value="Resolvido">Resolvido</SelectItem>
                <SelectItem value="Fechado">Fechado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {!canEditStatus && (
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Input
              id="status"
              value="Aberto"
              disabled
              className="bg-muted"
            />
            <p className="text-xs text-muted-foreground">
              Apenas técnicos e administradores podem alterar o status
            </p>
          </div>
        )}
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