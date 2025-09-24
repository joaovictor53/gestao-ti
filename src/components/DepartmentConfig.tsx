import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Edit, Trash2, Building2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast"
import {
  useDepartamentos,
  useCreateDepartamento,
  useUpdateDepartamento,
  useDeleteDepartamento,
} from "@/hooks/use-departamentos"

export default function DepartmentConfig() {
  const { data: departments = [], isLoading: deptLoading } = useDepartamentos()
  const createDepartamento = useCreateDepartamento()
  const updateDepartamento = useUpdateDepartamento()
  const deleteDepartamento = useDeleteDepartamento()
  const [isCreateMode, setIsCreateMode] = useState(false)
  const [editingDept, setEditingDept] = useState<any>(null)
  const [formData, setFormData] = useState({ nome: "", descricao: "" })
  const { toast } = useToast()

  const handleSubmit = () => {
    if (!formData.nome.trim()) {
      toast({
        title: "Erro",
        description: "Nome do departamento é obrigatório",
        variant: "destructive",
      })
      return
    }

    if (editingDept) {
      // Atualizar departamento
      updateDepartamento.mutate(
        {
          id: editingDept.id,
          data: formData,
        },
        {
          onSuccess: () => {
            toast({
              title: "Sucesso",
              description: "Departamento atualizado com sucesso",
            })
            setFormData({ nome: "", descricao: "" })
            setIsCreateMode(false)
            setEditingDept(null)
          },
          onError: (error: any) => {
            toast({
              title: "Erro",
              description: error.message || "Erro ao atualizar departamento",
              variant: "destructive",
            })
          },
        }
      )
    } else {
      // Criar novo departamento
      createDepartamento.mutate(formData, {
        onSuccess: () => {
          toast({
            title: "Sucesso",
            description: "Departamento criado com sucesso",
          })
          setFormData({ nome: "", descricao: "" })
          setIsCreateMode(false)
        },
        onError: (error: any) => {
          toast({
            title: "Erro",
            description: error.message || "Erro ao criar departamento",
            variant: "destructive",
          })
        },
      })
    }
  }

  const handleEdit = (dept: any) => {
    setEditingDept(dept)
    setFormData({ nome: dept.nome, descricao: dept.descricao || "" })
    setIsCreateMode(true)
  }

  const handleDelete = (id: number) => {
    deleteDepartamento.mutate(id, {
      onSuccess: () => {
        toast({
          title: "Sucesso",
          description: "Departamento excluído com sucesso",
        })
      },
      onError: (error: any) => {
        toast({
          title: "Erro",
          description: error.message || "Erro ao excluir departamento",
          variant: "destructive",
        })
      },
    })
  }

  const handleCancel = () => {
    setIsCreateMode(false)
    setEditingDept(null)
    setFormData({ nome: "", descricao: "" })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Gerenciar Departamentos
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">
            Configure os departamentos da organização
          </p>
          <Button
            onClick={() => {
              setIsCreateMode(true)
              setEditingDept(null)
              setFormData({ nome: "", descricao: "" })
            }}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Novo Departamento
          </Button>
        </div>

        {isCreateMode && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {editingDept ? "Editar Departamento" : "Novo Departamento"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dept-nome">Nome *</Label>
                  <Input
                    id="dept-nome"
                    value={formData.nome}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, nome: e.target.value }))
                    }
                    placeholder="Nome do departamento"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dept-descricao">Descrição</Label>
                  <Input
                    id="dept-descricao"
                    value={formData.descricao}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        descricao: e.target.value,
                      }))
                    }
                    placeholder="Descrição do departamento"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={handleSubmit}
                  disabled={createDepartamento.isPending || updateDepartamento.isPending}
                >
                  {editingDept ? "Atualizar" : "Criar"}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancel}
                >
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="border rounded-lg">
          {deptLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="w-[100px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-center text-muted-foreground py-8"
                    >
                      Nenhum departamento encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  departments.map((dept) => (
                    <TableRow key={dept.id}>
                      <TableCell className="font-medium">{dept.nome}</TableCell>
                      <TableCell>{dept.descricao || "Sem descrição"}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(dept)}
                            disabled={
                              updateDepartamento.isPending ||
                              deleteDepartamento.isPending
                            }
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={
                                  updateDepartamento.isPending ||
                                  deleteDepartamento.isPending
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja excluir o departamento "{dept.nome}"? 
                                  Esta ação não pode ser desfeita.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(dept.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </CardContent>
    </Card>
  )
}