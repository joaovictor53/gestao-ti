import { useState } from "react";
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Users,
  Building,
  UserCheck,
  UserPlus,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  usePessoas,
  useCreatePessoa,
  useUpdatePessoa,
  useDeletePessoa,
} from "@/hooks/use-people";
import { useDepartamentos } from "@/hooks/use-departamentos";
import {
  deletePessoa,
  createPessoa,
  updatePessoa,
  type Pessoa,
  type PessoaCreate,
  type PessoaUpdate,
} from "@/lib/api";
import DepartmentConfig from "@/components/DepartmentConfig";

export default function People() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPessoa, setSelectedPessoa] = useState<Pessoa | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState<PessoaCreate>({
    nome: "",
    email: "",
    tipo: "COLABORADOR",
    documento: "",
    empresa: "",
    departamento_id: undefined,
  });

  const { data: pessoas = [], isLoading, error } = usePessoas();
  const { data: departamentos = [] } = useDepartamentos();
  const createPessoaMutation = useCreatePessoa();
  const updatePessoaMutation = useUpdatePessoa();
  const deletePessoaMutation = useDeletePessoa();

  // Filtrar pessoas baseado no termo de busca
  const filteredPessoas = pessoas.filter(
    (pessoa) =>
      pessoa.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pessoa.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calcular estatísticas
  const totalPessoas = pessoas.length;
  const colaboradores = pessoas.filter((p) => p.tipo === "COLABORADOR").length;
  const visitantes = pessoas.filter((p) => p.tipo === "VISITANTE").length;
  const comAcesso = pessoas.filter((p) => p.usuario).length;

  const handleCreatePessoa = async () => {
    try {
      await createPessoaMutation.mutateAsync(formData);
      setIsCreateDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error("Erro ao criar pessoa:", error);
    }
  };

  const handleUpdatePessoa = async () => {
    if (!selectedPessoa) return;

    try {
      await updatePessoaMutation.mutateAsync({
        id: selectedPessoa.id,
        data: formData as PessoaUpdate,
      });
      setIsEditDialogOpen(false);
      setSelectedPessoa(null);
      resetForm();
    } catch (error) {
      console.error("Erro ao atualizar pessoa:", error);
    }
  };

  const handleDeletePessoa = async (id: number) => {
    try {
      await deletePessoaMutation.mutateAsync(id);
    } catch (error) {
      console.error("Erro ao deletar pessoa:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      nome: "",
      email: "",
      tipo: "COLABORADOR",
      documento: "",
      empresa: "",
      departamento_id: undefined,
    });
  };

  const openEditDialog = (pessoa: Pessoa) => {
    setSelectedPessoa(pessoa);
    setFormData({
      nome: pessoa.nome,
      email: pessoa.email,
      tipo: pessoa.tipo,
      documento: pessoa.documento || "",
      empresa: pessoa.empresa || "",
      departamento_id: pessoa.departamento_id,
    });
    setIsEditDialogOpen(true);
  };

  const getTipoBadgeVariant = (tipo: string) => {
    switch (tipo) {
      case "COLABORADOR":
        return "default";
      case "VISITANTE":
        return "secondary";
      case "PRESTADOR_SERVICO":
        return "outline";
      case "TERCEIRO":
        return "destructive";
      default:
        return "default";
    }
  };

  const getTipoLabel = (tipo: string) => {
    switch (tipo) {
      case "COLABORADOR":
        return "Colaborador";
      case "VISITANTE":
        return "Visitante";
      case "PRESTADOR_SERVICO":
        return "Prestador de Serviço";
      case "TERCEIRO":
        return "Terceiro";
      default:
        return tipo;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Carregando...</div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Gestão de Pessoas
          </h1>
          <p className="text-muted-foreground">
            Gerencie pessoas, departamentos e controle de acesso ao sistema
          </p>
        </div>
      </div>

      {/* Abas */}
      <Tabs defaultValue="pessoas" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pessoas" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Pessoas
          </TabsTrigger>
          <TabsTrigger value="departamentos" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Departamentos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pessoas" className="space-y-6">
          <div className="flex items-center justify-between">
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Pessoa
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Adicionar Nova Pessoa</DialogTitle>
              <DialogDescription>
                Preencha as informações da pessoa. Campos obrigatórios estão
                marcados com *.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="nome">Nome Completo *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) =>
                    setFormData({ ...formData, nome: e.target.value })
                  }
                  placeholder="Digite o nome completo"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">E-mail *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="Digite o e-mail"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tipo">Tipo de Pessoa *</Label>
                <Select
                  value={formData.tipo}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, tipo: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="COLABORADOR">Colaborador</SelectItem>
                    <SelectItem value="VISITANTE">Visitante</SelectItem>
                    <SelectItem value="PRESTADOR_SERVICO">
                      Prestador de Serviço
                    </SelectItem>
                    <SelectItem value="TERCEIRO">Terceiro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="documento">Documento</Label>
                <Input
                  id="documento"
                  value={formData.documento}
                  onChange={(e) =>
                    setFormData({ ...formData, documento: e.target.value })
                  }
                  placeholder="CPF, RG, etc."
                />
              </div>
              {formData.tipo === "PRESTADOR_SERVICO" && (
                <div className="grid gap-2">
                  <Label htmlFor="empresa">Empresa</Label>
                  <Input
                    id="empresa"
                    value={formData.empresa}
                    onChange={(e) =>
                      setFormData({ ...formData, empresa: e.target.value })
                    }
                    placeholder="Nome da empresa"
                  />
                </div>
              )}
              {formData.tipo === "COLABORADOR" && (
                <div className="grid gap-2">
                  <Label htmlFor="departamento">Departamento</Label>
                  <Select
                    value={formData.departamento_id?.toString()}
                    onValueChange={(value) =>
                      setFormData({
                        ...formData,
                        departamento_id: value ? parseInt(value) : undefined,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o departamento" />
                    </SelectTrigger>
                    <SelectContent>
                      {departamentos.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id.toString()}>
                          {dept.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCreatePessoa}
                disabled={createPessoa.isPending}
              >
                {createPessoa.isPending ? "Criando..." : "Criar Pessoa"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Pessoas
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPessoas}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Colaboradores</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{colaboradores}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visitantes</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{visitantes}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Com Acesso</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{comAcesso}</div>
          </CardContent>
        </Card>
      </div>

      {/* Barra de Ferramentas */}
      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar pessoas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button variant="outline" size="sm">
          <Filter className="mr-2 h-4 w-4" />
          Filtros
        </Button>
      </div>

      {/* Lista de Pessoas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredPessoas.map((pessoa) => (
          <Card key={pessoa.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{pessoa.nome}</CardTitle>
                <div className="flex space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(pessoa)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja excluir a pessoa "{pessoa.nome}
                          "? Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeletePessoa(pessoa.id)}
                        >
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
              <CardDescription>{pessoa.email}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Badge variant={getTipoBadgeVariant(pessoa.tipo)}>
                    {getTipoLabel(pessoa.tipo)}
                  </Badge>
                  <Badge variant={pessoa.usuario ? "default" : "secondary"}>
                    {pessoa.usuario ? "Usuário do Sistema" : "Sem Acesso"}
                  </Badge>
                </div>
                {pessoa.departamento && (
                  <p className="text-sm text-muted-foreground">
                    Departamento: {pessoa.departamento.nome}
                  </p>
                )}
                {pessoa.empresa && (
                  <p className="text-sm text-muted-foreground">
                    Empresa: {pessoa.empresa}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Dialog de Edição */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Pessoa</DialogTitle>
            <DialogDescription>
              Atualize as informações da pessoa.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-nome">Nome Completo *</Label>
              <Input
                id="edit-nome"
                value={formData.nome}
                onChange={(e) =>
                  setFormData({ ...formData, nome: e.target.value })
                }
                placeholder="Digite o nome completo"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-email">E-mail *</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="Digite o e-mail"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-tipo">Tipo de Pessoa *</Label>
              <Select
                value={formData.tipo}
                onValueChange={(value: any) =>
                  setFormData({ ...formData, tipo: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="COLABORADOR">Colaborador</SelectItem>
                  <SelectItem value="VISITANTE">Visitante</SelectItem>
                  <SelectItem value="PRESTADOR_SERVICO">
                    Prestador de Serviço
                  </SelectItem>
                  <SelectItem value="TERCEIRO">Terceiro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-documento">Documento</Label>
              <Input
                id="edit-documento"
                value={formData.documento}
                onChange={(e) =>
                  setFormData({ ...formData, documento: e.target.value })
                }
                placeholder="CPF, RG, etc."
              />
            </div>
            {formData.tipo === "PRESTADOR_SERVICO" && (
              <div className="grid gap-2">
                <Label htmlFor="edit-empresa">Empresa</Label>
                <Input
                  id="edit-empresa"
                  value={formData.empresa}
                  onChange={(e) =>
                    setFormData({ ...formData, empresa: e.target.value })
                  }
                  placeholder="Nome da empresa"
                />
              </div>
            )}
            {formData.tipo === "COLABORADOR" && (
              <div className="grid gap-2">
                <Label htmlFor="edit-departamento">Departamento</Label>
                <Select
                  value={formData.departamento_id?.toString()}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      departamento_id: value ? parseInt(value) : undefined,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o departamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {departamentos.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id.toString()}>
                        {dept.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleUpdatePessoa}
              disabled={updatePessoa.isPending}
            >
              {updatePessoa.isPending ? "Atualizando..." : "Atualizar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
        </TabsContent>

        <TabsContent value="departamentos" className="space-y-6">
          <DepartmentConfig />
        </TabsContent>
      </Tabs>
    </div>
  );
}
