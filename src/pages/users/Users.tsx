import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Mail,
  Edit,
  Trash2,
  Search,
  Filter,
  Eye,
  Building2,
  UserPlus,
  Key,
  Power,
  PowerOff,
  UserX,
  UserCheck,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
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
import { useToast } from "@/hooks/use-toast";
import {
  useUsuarios,
  useCreateUsuario,
  useUpdateUsuario,
  useDeleteUsuario,
  useToggleUsuarioStatus,
  useChangeUsuarioPassword,
} from "@/hooks/use-usuarios";
import {
  useDepartamentos,
  useCreateDepartamento,
  useUpdateDepartamento,
  useDeleteDepartamento,
} from "@/hooks/use-departamentos";
import { usePessoas, useConcederAcesso } from "@/hooks/use-people";
import { type Usuario, type ConcederAcessoRequest } from "@/lib/api";
import { useState } from "react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

interface UserFormData {
  nome: string;
  email: string;
  departamento_id: string;
  senha?: string;
  tipo?: string;
}

const UserForm = ({
  initialData,
  onSubmit,
  onCancel,
  isEditing = false,
}: {
  initialData?: any;
  onSubmit: (data: UserFormData) => void;
  onCancel: () => void;
  isEditing?: boolean;
}) => {
  const { data: departamentos = [] } = useDepartamentos();
  const [formData, setFormData] = useState<UserFormData>({
    nome: initialData?.nome || "",
    email: initialData?.email || "",
    departamento_id: initialData?.departamento_id?.toString() || "",
    senha: "",
    tipo: initialData?.tipo || "usuario",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="nome">Nome Completo</Label>
          <Input
            id="nome"
            value={formData.nome}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, nome: e.target.value }))
            }
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="departamento">Departamento</Label>
          <Select
            value={formData.departamento_id}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, departamento_id: value }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione um departamento" />
            </SelectTrigger>
            <SelectContent>
              {departamentos.map((dept: any) => (
                <SelectItem key={dept.id} value={dept.id.toString()}>
                  {dept.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tipo">Tipo de Usuário</Label>
          <Select
            value={formData.tipo}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, tipo: value }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Administrador</SelectItem>
              <SelectItem value="tecnico">Técnico</SelectItem>
              <SelectItem value="usuario">Usuário Normal</SelectItem>
              <SelectItem value="rh">RH</SelectItem>
              <SelectItem value="servicos_gerais">Serviços Gerais</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {!isEditing && (
          <div className="space-y-2 col-span-2">
            <Label htmlFor="senha">Senha Inicial</Label>
            <Input
              id="senha"
              type="password"
              value={formData.senha}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, senha: e.target.value }))
              }
              placeholder="Digite uma senha para o usuário"
              required={!isEditing}
            />
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">{isEditing ? "Atualizar" : "Criar"}</Button>
      </div>
    </form>
  );
};
// Componente para conceder acesso
const ConcederAcessoForm = ({
  onSubmit,
  onCancel,
}: {
  onSubmit: (data: {
    pessoaId: number;
    accessData: ConcederAcessoRequest;
  }) => void;
  onCancel: () => void;
}) => {
  const { data: pessoas = [] } = usePessoas();
  const [selectedPessoaId, setSelectedPessoaId] = useState<string>("");
  const [accessData, setAccessData] = useState<ConcederAcessoRequest>({
    tipo: "",
    senha: "",
  });

  // Filtrar apenas pessoas que não têm usuário
  const pessoasSemUsuario = pessoas.filter((pessoa) => !pessoa.usuario);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPessoaId && accessData.tipo && accessData.senha) {
      onSubmit({ pessoaId: parseInt(selectedPessoaId, 10), accessData });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="pessoa">Selecionar Pessoa</Label>
          <Select value={selectedPessoaId} onValueChange={setSelectedPessoaId}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione uma pessoa cadastrada" />
            </SelectTrigger>
            <SelectContent>
              {pessoasSemUsuario.map((pessoa) => (
                <SelectItem key={pessoa.id} value={pessoa.id.toString()}>
                  {pessoa.nome} - {pessoa.email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {pessoasSemUsuario.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Todas as pessoas já possuem acesso ao sistema.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="tipo-acesso">Tipo de Acesso</Label>
          <Select
            value={accessData.tipo}
            onValueChange={(value) =>
              setAccessData((prev) => ({ ...prev, tipo: value }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o tipo de acesso" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Administrador</SelectItem>
              <SelectItem value="tecnico">Técnico</SelectItem>
              <SelectItem value="usuario">Usuário Normal</SelectItem>
              <SelectItem value="rh">RH</SelectItem>
              <SelectItem value="servicos_gerais">Serviços Gerais</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="senha">Senha Inicial</Label>
          <Input
            id="senha"
            type="password"
            value={accessData.senha}
            onChange={(e) =>
              setAccessData((prev) => ({ ...prev, senha: e.target.value }))
            }
            placeholder="Digite uma senha para o usuário"
            required
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={!selectedPessoaId || !accessData.tipo || !accessData.senha}
        >
          Conceder Acesso
        </Button>
      </div>
    </form>
  );
};

// Componente para alterar senha
const AlterarSenhaForm = ({
  usuario,
  onSubmit,
  onCancel,
}: {
  usuario: Usuario;
  onSubmit: (newPassword: string) => void;
  onCancel: () => void;
}) => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword === confirmPassword && newPassword.length >= 6) {
      onSubmit(newPassword);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Usuário</Label>
          <p className="text-sm text-muted-foreground">
            {usuario.nome} - {usuario.email}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="nova-senha">Nova Senha</Label>
          <Input
            id="nova-senha"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Digite a nova senha"
            required
            minLength={6}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmar-senha">Confirmar Senha</Label>
          <Input
            id="confirmar-senha"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirme a nova senha"
            required
            minLength={6}
          />
          {newPassword &&
            confirmPassword &&
            newPassword !== confirmPassword && (
              <p className="text-sm text-red-500">As senhas não coincidem</p>
            )}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={
            !newPassword ||
            !confirmPassword ||
            newPassword !== confirmPassword ||
            newPassword.length < 6
          }
        >
          Alterar Senha
        </Button>
      </div>
    </form>
  );
};

const Users = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDepartmentModalOpen, setIsDepartmentModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingDept, setEditingDept] = useState<any>(null);
  const [deptFormData, setDeptFormData] = useState({
    nome: "",
    descricao: "",
  });
  const [activeTab, setActiveTab] = useState("todos");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [tipoFilter, setTipoFilter] = useState("todos");

  const { data: usuarios = [], isLoading } = useUsuarios();
  const { data: departamentos = [] } = useDepartamentos();
  const concederAcesso = useConcederAcesso();
  const updateUsuario = useUpdateUsuario();
  const deleteUsuario = useDeleteUsuario();
  const toggleUsuarioStatus = useToggleUsuarioStatus();
  const changeUsuarioPassword = useChangeUsuarioPassword();
  const createDepartamento = useCreateDepartamento();
  const updateDepartamento = useUpdateDepartamento();
  const deleteDepartamento = useDeleteDepartamento();
  const { toast } = useToast();

  // Filtrar usuários baseado no termo de busca e filtros
  const filteredUsuarios = usuarios.filter((usuario) => {
    const matchesSearch =
      usuario.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      usuario.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "todos" ||
      (statusFilter === "ativo" && usuario.ativo) ||
      (statusFilter === "inativo" && !usuario.ativo);

    const matchesTipo = tipoFilter === "todos" || usuario.tipo === tipoFilter;

    return matchesSearch && matchesStatus && matchesTipo;
  });

  // Separar usuários por status
  const usuariosAtivos = filteredUsuarios.filter((u) => u.ativo);
  const usuariosInativos = filteredUsuarios.filter((u) => !u.ativo);

  const handleConcederAcesso = async (data: {
    pessoaId: number;
    accessData: ConcederAcessoRequest;
  }) => {
    try {
      await concederAcesso.mutateAsync({
        pessoaId: data.pessoaId,
        data: data.accessData,
      });
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error("Erro ao conceder acesso:", error);
    }
  };

  const handleUpdateUser = async (data: any) => {
    if (!selectedUser) return;
    try {
      await updateUsuario.mutateAsync({
        id: selectedUser.id,
        data,
      });
      setIsEditModalOpen(false);
      setSelectedUser(null);
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
    }
  };

  const handleToggleStatus = async (usuario: Usuario) => {
    try {
      await toggleUsuarioStatus.mutateAsync(usuario.id);
    } catch (error) {
      console.error("Erro ao alterar status:", error);
    }
  };

  const handleChangePassword = async (newPassword: string) => {
    if (!selectedUser) return;
    try {
      await changeUsuarioPassword.mutateAsync({
        id: selectedUser.id,
        newPassword,
      });
      setIsPasswordModalOpen(false);
      setSelectedUser(null);
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
    }
  };

  const openEditModal = (usuario: Usuario) => {
    setSelectedUser(usuario);
    setIsEditModalOpen(true);
  };

  const openViewModal = (usuario: Usuario) => {
    setSelectedUser(usuario);
    setIsViewModalOpen(true);
  };

  const openPasswordModal = (usuario: Usuario) => {
    setSelectedUser(usuario);
    setIsPasswordModalOpen(true);
  };

  const handleCreateDepartment = async () => {
    try {
      if (editingDept) {
        await updateDepartamento.mutateAsync({
          id: editingDept.id,
          data: deptFormData,
        });
      } else {
        await createDepartamento.mutateAsync(deptFormData);
      }
      setIsDepartmentModalOpen(false);
      setEditingDept(null);
      setDeptFormData({ nome: "", descricao: "" });
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao criar departamento",
        variant: "destructive",
      });
    }
  };

  const openEditDepartment = (dept: any) => {
    setEditingDept(dept);
    setDeptFormData({
      nome: dept.nome,
      descricao: dept.descricao || "",
    });
    setIsDepartmentModalOpen(true);
  };

  const handleDeleteDepartment = async (id: number) => {
    try {
      await deleteDepartamento.mutateAsync(id);
    } catch (error) {
      console.error("Erro ao deletar departamento:", error);
    }
  };

  const getTipoBadgeVariant = (tipo: string) => {
    switch (tipo) {
      case "admin":
        return "destructive";
      case "tecnico":
        return "default";
      case "rh":
        return "secondary";
      case "servicos_gerais":
        return "outline";
      default:
        return "default";
    }
  };

  const getTipoLabel = (tipo: string) => {
    switch (tipo) {
      case "admin":
        return "Administrador";
      case "tecnico":
        return "Técnico";
      case "rh":
        return "RH";
      case "servicos_gerais":
        return "Serviços Gerais";
      default:
        return "Usuário";
    }
  };

  if (isLoading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Usuários</h1>
          <p className="text-muted-foreground">
            Gerenciar usuários e permissões do sistema
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setIsDepartmentModalOpen(true)}
          >
            <Building2 className="h-4 w-4" />
            Departamentos
          </Button>
          <Button className="gap-2" onClick={() => setIsCreateModalOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Conceder Acesso
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{usuarios.length}</div>
            <p className="text-sm text-muted-foreground">Total de Usuários</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{usuariosAtivos.length}</div>
            <p className="text-sm text-green-600">Usuários Ativos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{usuariosInativos.length}</div>
            <p className="text-sm text-red-600">Usuários Inativos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{departamentos.length}</div>
            <p className="text-sm text-blue-600">Departamentos</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar usuários..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os Status</SelectItem>
            <SelectItem value="ativo">Apenas Ativos</SelectItem>
            <SelectItem value="inativo">Apenas Inativos</SelectItem>
          </SelectContent>
        </Select>
        <Select value={tipoFilter} onValueChange={setTipoFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os Tipos</SelectItem>
            <SelectItem value="admin">Administrador</SelectItem>
            <SelectItem value="tecnico">Técnico</SelectItem>
            <SelectItem value="rh">RH</SelectItem>
            <SelectItem value="servicos_gerais">Serviços Gerais</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Users Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="todos">
            Todos ({filteredUsuarios.length})
          </TabsTrigger>
          <TabsTrigger value="ativos">
            Ativos ({usuariosAtivos.length})
          </TabsTrigger>
          <TabsTrigger value="inativos" className="text-red-600">
            Inativos ({usuariosInativos.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="todos" className="mt-6">
          <UsersTable
            usuarios={filteredUsuarios}
            onViewUser={openViewModal}
            onEditUser={openEditModal}
            onChangePassword={openPasswordModal}
            onToggleStatus={handleToggleStatus}
            getTipoBadgeVariant={getTipoBadgeVariant}
            getTipoLabel={getTipoLabel}
            formatDate={formatDate}
          />
        </TabsContent>

        <TabsContent value="ativos" className="mt-6">
          <UsersTable
            usuarios={usuariosAtivos}
            onViewUser={openViewModal}
            onEditUser={openEditModal}
            onChangePassword={openPasswordModal}
            onToggleStatus={handleToggleStatus}
            getTipoBadgeVariant={getTipoBadgeVariant}
            getTipoLabel={getTipoLabel}
            formatDate={formatDate}
          />
        </TabsContent>

        <TabsContent value="inativos" className="mt-6">
          <InactiveUsersTable
            usuarios={usuariosInativos}
            onViewUser={openViewModal}
            onEditUser={openEditModal}
            onChangePassword={openPasswordModal}
            onToggleStatus={handleToggleStatus}
            getTipoBadgeVariant={getTipoBadgeVariant}
            getTipoLabel={getTipoLabel}
            formatDate={formatDate}
          />
        </TabsContent>
      </Tabs>

      {/* Modal de Conceder Acesso */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Conceder Acesso ao Sistema</DialogTitle>
          </DialogHeader>
          <ConcederAcessoForm
            onSubmit={handleConcederAcesso}
            onCancel={() => setIsCreateModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Modal de Alterar Senha */}
      <Dialog open={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Alterar Senha</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <AlterarSenhaForm
              usuario={selectedUser}
              onSubmit={handleChangePassword}
              onCancel={() => setIsPasswordModalOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Visualização */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Detalhes do Usuário</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nome</Label>
                  <p className="text-sm text-muted-foreground">
                    {selectedUser.nome}
                  </p>
                </div>
                <div>
                  <Label>Email</Label>
                  <p className="text-sm text-muted-foreground">
                    {selectedUser.email}
                  </p>
                </div>
                <div>
                  <Label>Tipo</Label>
                  <Badge variant={getTipoBadgeVariant(selectedUser.tipo)}>
                    {getTipoLabel(selectedUser.tipo)}
                  </Badge>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge variant={selectedUser.ativo ? "default" : "secondary"}>
                    {selectedUser.ativo ? "Ativo" : "Inativo"}
                  </Badge>
                </div>
                <div>
                  <Label>Departamento</Label>
                  <p className="text-sm text-muted-foreground">
                    {selectedUser.departamento?.nome || "Não definido"}
                  </p>
                </div>
                <div>
                  <Label>Criado em</Label>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(selectedUser.criadoEm)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Departamentos */}
      <Dialog
        open={isDepartmentModalOpen}
        onOpenChange={setIsDepartmentModalOpen}
      >
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Gerenciar Departamentos</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                className="gap-2"
                onClick={() => {
                  setEditingDept(null);
                  setDeptFormData({ nome: "", descricao: "" });
                }}
              >
                <Plus className="h-4 w-4" />
                Novo Departamento
              </Button>
            </div>

            <div className="space-y-2">
              {departamentos.map((dept: any) => (
                <div
                  key={dept.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <h4 className="font-medium">{dept.nome}</h4>
                    {dept.descricao && (
                      <p className="text-sm text-muted-foreground">
                        {dept.descricao}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDepartment(dept)}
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
                          <AlertDialogTitle>
                            Confirmar exclusão
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir o departamento "
                            {dept.nome}"? Esta ação não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteDepartment(dept.id)}
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>

            {(editingDept || deptFormData.nome) && (
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">
                  {editingDept ? "Editar Departamento" : "Novo Departamento"}
                </h4>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="dept-nome">Nome</Label>
                    <Input
                      id="dept-nome"
                      value={deptFormData.nome}
                      onChange={(e) =>
                        setDeptFormData((prev) => ({
                          ...prev,
                          nome: e.target.value,
                        }))
                      }
                      placeholder="Nome do departamento"
                    />
                  </div>
                  <div>
                    <Label htmlFor="dept-descricao">Descrição</Label>
                    <Input
                      id="dept-descricao"
                      value={deptFormData.descricao}
                      onChange={(e) =>
                        setDeptFormData((prev) => ({
                          ...prev,
                          descricao: e.target.value,
                        }))
                      }
                      placeholder="Descrição do departamento"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleCreateDepartment}>
                      {editingDept ? "Atualizar" : "Criar"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setEditingDept(null);
                        setDeptFormData({ nome: "", descricao: "" });
                      }}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Componente de Gestão de Departamentos
function DepartmentManagement({ onClose }: { onClose: () => void }) {
  const { data: departments = [], isLoading: deptLoading } = useDepartamentos();
  const createDepartamento = useCreateDepartamento();
  const updateDepartamento = useUpdateDepartamento();
  const deleteDepartamento = useDeleteDepartamento();
  const [isCreateMode, setIsCreateMode] = useState(false);
  const [editingDept, setEditingDept] = useState<any>(null);
  const [formData, setFormData] = useState({ nome: "", descricao: "" });
  const { toast } = useToast();

  const handleSubmit = () => {
    if (!formData.nome.trim()) {
      toast({
        title: "Erro",
        description: "Nome do departamento é obrigatório",
        variant: "destructive",
      });
      return;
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
            });
            setFormData({ nome: "", descricao: "" });
            setIsCreateMode(false);
            setEditingDept(null);
          },
          onError: (error: any) => {
            toast({
              title: "Erro",
              description: error.message || "Erro ao atualizar departamento",
              variant: "destructive",
            });
          },
        }
      );
    } else {
      // Criar novo departamento
      createDepartamento.mutate(formData, {
        onSuccess: () => {
          toast({
            title: "Sucesso",
            description: "Departamento criado com sucesso",
          });
          setFormData({ nome: "", descricao: "" });
          setIsCreateMode(false);
        },
        onError: (error: any) => {
          toast({
            title: "Erro",
            description: error.message || "Erro ao criar departamento",
            variant: "destructive",
          });
        },
      });
    }
  };

  const handleEdit = (dept: any) => {
    setEditingDept(dept);
    setFormData({ nome: dept.nome, descricao: dept.descricao });
    setIsCreateMode(true);
  };

  const handleDelete = (id: number) => {
    deleteDepartamento.mutate(id, {
      onSuccess: () => {
        toast({
          title: "Sucesso",
          description: "Departamento excluído com sucesso",
        });
      },
      onError: (error: any) => {
        toast({
          title: "Erro",
          description: error.message || "Erro ao excluir departamento",
          variant: "destructive",
        });
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Departamentos</h3>
        <Button
          onClick={() => {
            setIsCreateMode(true);
            setEditingDept(null);
            setFormData({ nome: "", descricao: "" });
          }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Novo Departamento
        </Button>
      </div>

      {isCreateMode && (
        <div className="border rounded-lg p-4 space-y-4">
          <h4 className="font-medium">
            {editingDept ? "Editar Departamento" : "Novo Departamento"}
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dept-nome">Nome</Label>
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
            <Button onClick={handleSubmit}>
              {editingDept ? "Atualizar" : "Criar"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateMode(false);
                setEditingDept(null);
                setFormData({ nome: "", descricao: "" });
              }}
            >
              Cancelar
            </Button>
          </div>
        </div>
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
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(dept.id)}
                          disabled={
                            updateDepartamento.isPending ||
                            deleteDepartamento.isPending
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

// Componente para tabela de usuários padrão
function UsersTable({
  usuarios,
  onViewUser,
  onEditUser,
  onChangePassword,
  onToggleStatus,
  getTipoBadgeVariant,
  getTipoLabel,
  formatDate,
}: {
  usuarios: Usuario[];
  onViewUser: (user: Usuario) => void;
  onEditUser: (user: Usuario) => void;
  onChangePassword: (user: Usuario) => void;
  onToggleStatus: (user: Usuario) => void;
  getTipoBadgeVariant: (tipo: string) => any;
  getTipoLabel: (tipo: string) => string;
  formatDate: (date: string) => string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lista de Usuários</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuário</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Departamento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {usuarios.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-8 text-muted-foreground"
                >
                  Nenhum usuário encontrado
                </TableCell>
              </TableRow>
            ) : (
              usuarios.map((usuario) => (
                <TableRow key={usuario.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>
                          {usuario.nome
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span>{usuario.nome}</span>
                    </div>
                  </TableCell>
                  <TableCell>{usuario.email}</TableCell>
                  <TableCell>
                    <Badge variant={getTipoBadgeVariant(usuario.tipo)}>
                      {getTipoLabel(usuario.tipo)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {usuario.departamento?.nome || "Não definido"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={usuario.ativo ? "default" : "secondary"}>
                      {usuario.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(usuario.criadoEm)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewUser(usuario)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditUser(usuario)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onChangePassword(usuario)}
                      >
                        <Key className="h-4 w-4" />
                      </Button>
                      {/* INÍCIO DA ALTERAÇÃO */}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={
                              usuario.ativo ? "text-red-600" : "text-green-600"
                            }
                          >
                            {usuario.ativo ? (
                              <PowerOff className="h-4 w-4" />
                            ) : (
                              <Power className="h-4 w-4" />
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirmar Ação</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja{" "}
                              {usuario.ativo ? "desativar" : "reativar"} o
                              usuário "{usuario.nome}"?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => onToggleStatus(usuario)}
                            >
                              Confirmar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      {/* FIM DA ALTERAÇÃO */}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

// Componente especializado para usuários inativos
function InactiveUsersTable({
  usuarios,
  onViewUser,
  onEditUser,
  onChangePassword,
  onToggleStatus,
  getTipoBadgeVariant,
  getTipoLabel,
  formatDate,
}: {
  usuarios: Usuario[];
  onViewUser: (user: Usuario) => void;
  onEditUser: (user: Usuario) => void;
  onChangePassword: (user: Usuario) => void;
  onToggleStatus: (user: Usuario) => void;
  getTipoBadgeVariant: (tipo: string) => any;
  getTipoLabel: (tipo: string) => string;
  formatDate: (date: string) => string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserX className="h-5 w-5 text-red-600" />
          Usuários Inativos
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Lista completa de usuários desativados no sistema. Você pode reativar
          ou visualizar detalhes de qualquer usuário.
        </p>
      </CardHeader>
      <CardContent>
        {usuarios.length === 0 ? (
          <div className="text-center py-12">
            <UserCheck className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-green-600 mb-2">
              Todos os usuários estão ativos!
            </h3>
            <p className="text-muted-foreground">
              Não há usuários inativos no momento.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Desativado em</TableHead>
                <TableHead>Tempo Inativo</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usuarios.map((usuario) => {
                const diasInativo = Math.floor(
                  (new Date().getTime() -
                    new Date(
                      usuario.atualizadoEm || usuario.criadoEm
                    ).getTime()) /
                    (1000 * 60 * 60 * 24)
                );

                return (
                  <TableRow key={usuario.id} className="opacity-75">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 opacity-60">
                          <AvatarFallback className="bg-gray-200">
                            {usuario.nome
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <span className="text-gray-600">{usuario.nome}</span>
                          <Badge variant="secondary" className="ml-2 text-xs">
                            Inativo
                          </Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {usuario.email}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={getTipoBadgeVariant(usuario.tipo)}
                        className="opacity-75"
                      >
                        {getTipoLabel(usuario.tipo)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {usuario.departamento?.nome || "Não definido"}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {formatDate(usuario.atualizadoEm || usuario.criadoEm)}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-500">
                        {diasInativo === 0
                          ? "Hoje"
                          : diasInativo === 1
                          ? "1 dia"
                          : `${diasInativo} dias`}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewUser(usuario)}
                          title="Visualizar detalhes"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditUser(usuario)}
                          title="Editar usuário"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onChangePassword(usuario)}
                          title="Alterar senha"
                        >
                          <Key className="h-4 w-4" />
                        </Button>
                        {/* INÍCIO DA ALTERAÇÃO */}
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-green-600 hover:text-green-700"
                              title="Reativar usuário"
                            >
                              <Power className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Confirmar Ação
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza que deseja reativar o usuário "
                                {usuario.nome}"?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => onToggleStatus(usuario)}
                              >
                                Confirmar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                        {/* FIM DA ALTERAÇÃO */}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export default Users;
