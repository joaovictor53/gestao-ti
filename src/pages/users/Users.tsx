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
  useUpdateUsuarioFuncoes,
} from "@/hooks/use-usuarios";

import { usePessoas, useConcederAcesso } from "@/hooks/use-people";
import { useFuncoes } from "@/hooks/use-funcoes";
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
import { Checkbox } from "@/components/ui/checkbox";
import { useDepartamentos } from "@/hooks/use-departamentos";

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
  funcao_ids: number[];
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
  const { data: funcoes = [] } = useFuncoes();
  const [formData, setFormData] = useState<UserFormData>({
    nome: initialData?.nome || "",
    email: initialData?.email || "",
    departamento_id: initialData?.departamento_id?.toString() || "",
    senha: "",
    funcao_ids: initialData?.funcoes?.map((f: any) => f.id) || [],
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
          <Label>Funções do Usuário</Label>
          <div className="space-y-2 border rounded-md p-3 max-h-32 overflow-y-auto">
            {funcoes.map((funcao: any) => (
              <div key={funcao.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`funcao-${funcao.id}`}
                  checked={formData.funcao_ids.includes(funcao.id)}
                  onCheckedChange={(checked) => {
                    setFormData((prev) => ({
                      ...prev,
                      funcao_ids: checked
                        ? [...prev.funcao_ids, funcao.id]
                        : prev.funcao_ids.filter((id) => id !== funcao.id),
                    }));
                  }}
                />
                <Label htmlFor={`funcao-${funcao.id}`} className="text-sm">
                  {funcao.nome}
                </Label>
              </div>
            ))}
          </div>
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
  const { data: funcoes = [] } = useFuncoes();
  const [selectedPessoaId, setSelectedPessoaId] = useState<string>("");
  const [accessData, setAccessData] = useState<ConcederAcessoRequest>({
    funcao_ids: [],
    senha: "",
  });

  // Filtrar apenas pessoas que não têm usuário
  const pessoasSemUsuario = pessoas.filter((pessoa) => !pessoa.usuario);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPessoaId && accessData.funcao_ids.length > 0 && accessData.senha) {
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
          <Label>Funções do Usuário</Label>
          <div className="space-y-2 border rounded-md p-3 max-h-32 overflow-y-auto">
            {funcoes.map((funcao: any) => (
              <div key={funcao.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`access-funcao-${funcao.id}`}
                  checked={accessData.funcao_ids.includes(funcao.id)}
                  onCheckedChange={(checked) => {
                    setAccessData((prev) => ({
                      ...prev,
                      funcao_ids: checked
                        ? [...prev.funcao_ids, funcao.id]
                        : prev.funcao_ids.filter((id) => id !== funcao.id),
                    }));
                  }}
                />
                <Label htmlFor={`access-funcao-${funcao.id}`} className="text-sm">
                  {funcao.nome}
                </Label>
              </div>
            ))}
          </div>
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
          disabled={!selectedPessoaId || accessData.funcao_ids.length === 0 || !accessData.senha}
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
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("todos");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [funcaoFilter, setFuncaoFilter] = useState("todos");

  const { data: usuarios = [], isLoading } = useUsuarios();
  const { data: funcoes = [] } = useFuncoes();
  const { data: departamentos = [] } = useDepartamentos();
  const concederAcesso = useConcederAcesso();
  const updateUsuario = useUpdateUsuario();
  const updateUsuarioFuncoes = useUpdateUsuarioFuncoes();
  const deleteUsuario = useDeleteUsuario();
  const toggleUsuarioStatus = useToggleUsuarioStatus();
  const changeUsuarioPassword = useChangeUsuarioPassword();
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

    const matchesFuncao = funcaoFilter === "todos" || 
      (usuario.funcoes && usuario.funcoes.some((f: any) => f.nome === funcaoFilter));

    return matchesSearch && matchesStatus && matchesFuncao;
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
      const { funcao_ids, senha, departamento_id, ...rest } = data;
      const payload = {
        ...rest,
        departamento_id: departamento_id ? Number(departamento_id) : undefined,
      };

      // Atualiza dados básicos do usuário
      await updateUsuario.mutateAsync({
        id: selectedUser.id,
        data: payload,
      });

      // Atualiza funções (roles) do usuário
      if (Array.isArray(funcao_ids)) {
        await updateUsuarioFuncoes.mutateAsync({
          id: selectedUser.id,
          funcao_ids,
        });
      }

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



  const getRoleBadgeVariant = (funcoes: any[]) => {
    if (!funcoes || funcoes.length === 0) {
      return "default";
    }
    
    // Prioridade: Administrador > Técnico > RH > Almoxarifado > Usuário
    if (funcoes.some(f => f.nome === "Administrador")) {
      return "destructive";
    }
    if (funcoes.some(f => f.nome === "Técnico")) {
      return "default";
    }
    if (funcoes.some(f => f.nome === "RH")) {
      return "secondary";
    }
    if (funcoes.some(f => f.nome === "Almoxarifado")) {
      return "outline";
    }
    return "default";
  };

  const getRoleLabel = (funcoes: any[]) => {
    if (!funcoes || funcoes.length === 0) {
      return "Usuário";
    }
    
    // Prioridade: Administrador > Técnico > RH > Almoxarifado > Usuário
    if (funcoes.some(f => f.nome === "Administrador")) {
      return "Administrador";
    }
    if (funcoes.some(f => f.nome === "Técnico")) {
      return "Técnico";
    }
    if (funcoes.some(f => f.nome === "RH")) {
      return "RH";
    }
    if (funcoes.some(f => f.nome === "Almoxarifado")) {
      return "Almoxarifado";
    }
    return "Usuário";
  };

  // Funções para exibir tipos de pessoa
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

  // Funções para exibir funções do usuário
  const getFuncaoBadgeVariant = (funcoes: any[]) => {
    if (!funcoes || funcoes.length === 0) {
      return "default";
    }
    
    // Prioridade: Administrador > Técnico > RH > Almoxarifado > Usuário
    if (funcoes.some(f => f.nome === "Administrador")) {
      return "destructive";
    }
    if (funcoes.some(f => f.nome === "Técnico")) {
      return "default";
    }
    if (funcoes.some(f => f.nome === "RH")) {
      return "secondary";
    }
    if (funcoes.some(f => f.nome === "Almoxarifado")) {
      return "outline";
    }
    return "default";
  };

  const getFuncaoLabel = (funcoes: any[]) => {
    if (!funcoes || funcoes.length === 0) {
      return "Usuário";
    }
    
    // Prioridade: Administrador > Técnico > RH > Almoxarifado > Usuário
    if (funcoes.some(f => f.nome === "Administrador")) {
      return "Administrador";
    }
    if (funcoes.some(f => f.nome === "Técnico")) {
      return "Técnico";
    }
    if (funcoes.some(f => f.nome === "RH")) {
      return "RH";
    }
    if (funcoes.some(f => f.nome === "Almoxarifado")) {
      return "Almoxarifado";
    }
    return "Usuário";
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
        <Select value={funcaoFilter} onValueChange={setFuncaoFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Função" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todas as Funções</SelectItem>
            {funcoes.map((funcao: any) => (
              <SelectItem key={funcao.id} value={funcao.nome}>
                {funcao.nome}
              </SelectItem>
            ))}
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
            getFuncaoBadgeVariant={getFuncaoBadgeVariant}
            getFuncaoLabel={getFuncaoLabel}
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
            getFuncaoBadgeVariant={getFuncaoBadgeVariant}
            getFuncaoLabel={getFuncaoLabel}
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
            getFuncaoBadgeVariant={getFuncaoBadgeVariant}
            getFuncaoLabel={getFuncaoLabel}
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
                  <Badge variant={getTipoBadgeVariant(selectedUser.pessoa?.tipo || "COLABORADOR")}>
                    {getTipoLabel(selectedUser.pessoa?.tipo || "COLABORADOR")}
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

      {/* Modal de Edição */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Usuário</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <UserForm
              initialData={selectedUser}
              onSubmit={handleUpdateUser}
              onCancel={() => setIsEditModalOpen(false)}
              isEditing={true}
            />
          )}
        </DialogContent>
      </Dialog>


    </div>
  );
};



// Componente para tabela de usuários padrão
function UsersTable({
  usuarios,
  onViewUser,
  onEditUser,
  onChangePassword,
  onToggleStatus,
  getFuncaoBadgeVariant,
  getFuncaoLabel,
  formatDate,
}: {
  usuarios: Usuario[];
  onViewUser: (user: Usuario) => void;
  onEditUser: (user: Usuario) => void;
  onChangePassword: (user: Usuario) => void;
  onToggleStatus: (user: Usuario) => void;
  getFuncaoBadgeVariant: (funcoes: any[]) => string;
  getFuncaoLabel: (funcoes: any[]) => string;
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
              <TableHead>Função</TableHead>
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
                    <Badge variant={getFuncaoBadgeVariant(usuario.funcoes || [])}>
                      {getFuncaoLabel(usuario.funcoes || [])}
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
  getFuncaoBadgeVariant,
  getFuncaoLabel,
  formatDate,
}: {
  usuarios: Usuario[];
  onViewUser: (user: Usuario) => void;
  onEditUser: (user: Usuario) => void;
  onChangePassword: (user: Usuario) => void;
  onToggleStatus: (user: Usuario) => void;
  getFuncaoBadgeVariant: (funcoes: any[]) => string;
  getFuncaoLabel: (funcoes: any[]) => string;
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
                <TableHead>Função</TableHead>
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
                        variant={getFuncaoBadgeVariant(usuario.funcoes || [])}
                        className="opacity-75"
                      >
                        {getFuncaoLabel(usuario.funcoes || [])}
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
