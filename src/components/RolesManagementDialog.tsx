import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Settings, 
  Users, 
  Shield,
  Save,
  X
} from 'lucide-react'
import { 
  getFuncoes, 
  createFuncao, 
  updateFuncao, 
  deleteFuncao,
  getPermissoes,
  type Funcao,
  type Permissao
} from '@/lib/api'

interface RolesManagementDialogProps {
  children: React.ReactNode
}

interface FuncaoForm {
  nome: string
  descricao: string
  permissoes: number[]
}

const RolesManagementDialog: React.FC<RolesManagementDialogProps> = ({ children }) => {
  const [open, setOpen] = useState(false)
  const [funcoes, setFuncoes] = useState<Funcao[]>([])
  const [permissoes, setPermissoes] = useState<Permissao[]>([])
  const [loading, setLoading] = useState(false)
  const [editingFuncao, setEditingFuncao] = useState<Funcao | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState<FuncaoForm>({
    nome: '',
    descricao: '',
    permissoes: []
  })
  const { toast } = useToast()

  useEffect(() => {
    if (open) {
      loadData()
    }
  }, [open])

  const loadData = async () => {
    setLoading(true)
    try {
      const [funcoesData, permissoesData] = await Promise.all([
        getFuncoes(),
        getPermissoes()
      ])
      setFuncoes(funcoesData)
      setPermissoes(permissoesData)
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar dados",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (editingFuncao) {
        await updateFuncao(editingFuncao.id, {
          nome: formData.nome,
          descricao: formData.descricao,
          permissao_ids: formData.permissoes,
        })
        toast({
          title: "Sucesso",
          description: "Função atualizada com sucesso",
        })
      } else {
        await createFuncao({
          nome: formData.nome,
          descricao: formData.descricao,
          permissao_ids: formData.permissoes,
        })
        toast({
          title: "Sucesso",
          description: "Função criada com sucesso",
        })
      }
      
      await loadData()
      resetForm()
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao salvar função",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (funcao: Funcao) => {
     setLoading(true)
     try {
      await deleteFuncao(funcao.id, `Tem certeza que deseja excluir a função "${funcao.nome}"? Esta ação não poderá ser desfeita.`)
       toast({
         title: "Sucesso",
         description: "Função excluída com sucesso",
       })
       await loadData()
     } catch (error) {
       toast({
         title: "Erro",
         description: "Erro ao excluir função",
         variant: "destructive",
       })
     } finally {
       setLoading(false)
     }
  }

  const handleEdit = (funcao: Funcao) => {
    setEditingFuncao(funcao)
    setFormData({
      nome: funcao.nome,
      descricao: funcao.descricao || '',
      permissoes: funcao.permissoes?.map(p => p.id) || []
    })
    setShowForm(true)
  }

  const resetForm = () => {
    setEditingFuncao(null)
    setFormData({
      nome: '',
      descricao: '',
      permissoes: []
    })
    setShowForm(false)
  }

  const handlePermissionChange = (permissaoId: number, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      permissoes: checked
        ? [...prev.permissoes, permissaoId]
        : prev.permissoes.filter(id => id !== permissaoId)
    }))
  }

  const groupedPermissions = permissoes.reduce((acc, permissao) => {
    if (!permissao.categoria) return acc
    const modulo = permissao.categoria
    if (!acc[modulo]) {
      acc[modulo] = []
    }
    acc[modulo].push(permissao)
    return acc
  }, {} as Record<string, Permissao[]>)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Gerenciamento de Funções
          </DialogTitle>
          <DialogDescription>
            Gerencie as funções e suas permissões no sistema
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {!showForm ? (
            <>
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Funções Cadastradas</h3>
                <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Nova Função
                </Button>
              </div>

              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Permissões</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {funcoes.map((funcao) => (
                      <TableRow key={funcao.id}>
                        <TableCell className="font-medium">{funcao.nome}</TableCell>
                        <TableCell>{funcao.descricao || '-'}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {funcao.permissoes?.slice(0, 3).map((permissao) => (
                              <Badge key={permissao.id} variant="secondary" className="text-xs">
                                {permissao.nome}
                              </Badge>
                            ))}
                            {(funcao.permissoes?.length || 0) > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{(funcao.permissoes?.length || 0) - 3} mais
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(funcao)}
                              className="flex items-center gap-1"
                            >
                              <Edit className="h-3 w-3" />
                              Editar
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(funcao)}
                              className="flex items-center gap-1 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                              Excluir
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {editingFuncao ? 'Editar Função' : 'Nova Função'}
                  <Button variant="ghost" size="sm" onClick={resetForm}>
                    <X className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="nome">Nome da Função</Label>
                      <Input
                        id="nome"
                        value={formData.nome}
                        onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                        placeholder="Ex: Administrador, Técnico, RH..."
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="descricao">Descrição</Label>
                      <Input
                        id="descricao"
                        value={formData.descricao}
                        onChange={(e) => setFormData(prev => ({ ...prev, descricao: e.target.value }))}
                        placeholder="Descrição da função..."
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <Label className="text-base font-semibold">Permissões</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Object.entries(groupedPermissions).map(([modulo, perms]) => (
                        <Card key={modulo} className="p-4">
                          <h4 className="font-semibold mb-3 capitalize">{modulo}</h4>
                          <div className="space-y-2">
                            {perms.map((permissao) => (
                              <div key={permissao.id} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`perm-${permissao.id}`}
                                  checked={formData.permissoes.includes(permissao.id)}
                                  onCheckedChange={(checked) => 
                                    handlePermissionChange(permissao.id, checked as boolean)
                                  }
                                />
                                <Label 
                                  htmlFor={`perm-${permissao.id}`}
                                  className="text-sm cursor-pointer"
                                >
                                  {permissao.nome}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={loading} className="flex items-center gap-2">
                      <Save className="h-4 w-4" />
                      {editingFuncao ? 'Atualizar' : 'Criar'} Função
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default RolesManagementDialog