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
  Eye,
  Mail,
  Phone,
  IdCard,
  User,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { StatsCards } from "./_components/stats-cards";
import { FiltersDialog } from "./_components/filters-dialog";
import { PeopleTable } from "./_components/people-table";
import { PersonDetailsModal } from "./_components/person-details-modal";
import { CreatePersonDialog } from "./_components/create-person-dialog";
import { EditPersonDialog } from "./_components/edit-person-dialog";

export default function People() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPessoa, setSelectedPessoa] = useState<Pessoa | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [formData, setFormData] = useState<PessoaCreate>({
    nome: "",
    email: "",
    tipo: "COLABORADOR",
    documento: "",
    empresa: "",
    tipo_servico: "",
    telefone: "",
    departamento_id: undefined,
  });
  // Máscara simples para telefone brasileiro
  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 10) {
      const d = digits.padEnd(10, " ");
      return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6, 10)}`.trim();
    }
    const d = digits.slice(0, 11);
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`;
  };

  const { data: pessoas = [], isLoading, error } = usePessoas();
  const { data: departamentos = [] } = useDepartamentos();
  const createPessoaMutation = useCreatePessoa();
  const updatePessoaMutation = useUpdatePessoa();
  const deletePessoaMutation = useDeletePessoa();

  // Estados de filtro
  const [filterTipo, setFilterTipo] = useState<string | undefined>(undefined);
  const [filterDepartamentoId, setFilterDepartamentoId] = useState<
    number | undefined
  >(undefined);
  const [filterAcesso, setFilterAcesso] = useState<"todos" | "com" | "sem">(
    "todos"
  );

  // Filtrar pessoas baseado no termo de busca e filtros selecionados
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredPessoas = pessoas.filter((pessoa) => {
    const nome = (pessoa.nome ?? "").toLowerCase();
    const email = (pessoa.email ?? "").toLowerCase();
    const matchesSearch =
      !normalizedSearch ||
      nome.includes(normalizedSearch) ||
      email.includes(normalizedSearch);
    const matchesTipo = !filterTipo || pessoa.tipo === filterTipo;
    const matchesDept =
      !filterDepartamentoId ||
      pessoa.departamento?.id === filterDepartamentoId ||
      pessoa.departamento_id === filterDepartamentoId;
    const matchesAcesso =
      filterAcesso === "todos" ||
      (filterAcesso === "com" ? !!pessoa.usuario : !pessoa.usuario);
    return matchesSearch && matchesTipo && matchesDept && matchesAcesso;
  });

  // Calcular estatísticas
  const totalPessoas = pessoas.length;
  const colaboradores = pessoas.filter((p) => p.tipo === "COLABORADOR").length;
  const visitantes = pessoas.filter((p) => p.tipo === "VISITANTE").length;
  const comAcesso = pessoas.filter((p) => p.usuario).length;

  const handleCreatePessoa = async () => {
    try {
      if (formData.tipo === "PRESTADOR_SERVICO") {
        if (!formData.tipo_servico || !formData.tipo_servico.trim()) {
          alert(
            "Tipo de Serviço Prestado é obrigatório para Prestador de Serviço."
          );
          return;
        }
        const phoneRegex = /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/;
        if (!formData.telefone || !phoneRegex.test(formData.telefone)) {
          alert(
            "Telefone é obrigatório e deve estar no formato (99) 99999-9999."
          );
          return;
        }
      }
      await createPessoaMutation.mutateAsync({ ...formData });
      setIsCreateDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error("Erro ao criar pessoa:", error);
    }
  };

  const handleUpdatePessoa = async () => {
    if (!selectedPessoa) return;

    try {
      if (formData.tipo === "PRESTADOR_SERVICO") {
        if (!formData.tipo_servico || !formData.tipo_servico.trim()) {
          alert(
            "Tipo de Serviço Prestado é obrigatório para Prestador de Serviço."
          );
          return;
        }
        const phoneRegex = /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/;
        if (!formData.telefone || !phoneRegex.test(formData.telefone)) {
          alert(
            "Telefone é obrigatório e deve estar no formato (99) 99999-9999."
          );
          return;
        }
      }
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
      tipo_servico: "",
      telefone: "",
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
      tipo_servico: pessoa.tipo_servico || "",
      telefone: pessoa.telefone || "",
      departamento_id: pessoa.departamento_id,
    });
    setIsEditDialogOpen(true);
  };

  const openDetailsModal = (pessoa: Pessoa) => {
    setSelectedPessoa(pessoa);
    setIsDetailsModalOpen(true);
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
          <TabsTrigger
            value="departamentos"
            className="flex items-center gap-2"
          >
            <Building2 className="h-4 w-4" />
            Departamentos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pessoas" className="space-y-6">
          <div className="flex items-center justify-between">
            <Button onClick={() => { resetForm(); setIsCreateDialogOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Pessoa
            </Button>
            <CreatePersonDialog
              open={isCreateDialogOpen}
              onOpenChange={setIsCreateDialogOpen}
              formData={formData as any}
              setFormData={(d: any) => setFormData(d)}
              departamentos={departamentos}
              formatPhone={formatPhone}
              onCreate={handleCreatePessoa}
              loading={createPessoa.isPending}
            />
          </div>

          {/* Cards de Estatísticas */}
          <StatsCards
            totalPessoas={totalPessoas}
            colaboradores={colaboradores}
            visitantes={visitantes}
            comAcesso={comAcesso}
          />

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
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFilterDialogOpen(true)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filtros
            </Button>
          </div>

          <FiltersDialog
            open={isFilterDialogOpen}
            onOpenChange={setIsFilterDialogOpen}
            departamentos={departamentos}
            filterTipo={filterTipo}
            setFilterTipo={setFilterTipo}
            filterDepartamentoId={filterDepartamentoId}
            setFilterDepartamentoId={setFilterDepartamentoId}
            filterAcesso={filterAcesso}
            setFilterAcesso={setFilterAcesso}
          />

          {/* Lista de Pessoas em Tabela */}
          <PeopleTable
            pessoas={filteredPessoas}
            departamentos={departamentos}
            getTipoBadgeVariant={getTipoBadgeVariant}
            getTipoLabel={getTipoLabel}
            onView={openDetailsModal}
            onEdit={openEditDialog}
            onDelete={handleDeletePessoa}
          />

          {/* Modal de Detalhes */}
          <PersonDetailsModal
            open={isDetailsModalOpen}
            onOpenChange={(open) => {
              setIsDetailsModalOpen(open);
              if (!open) setSelectedPessoa(null);
            }}
            pessoa={selectedPessoa}
            getTipoBadgeVariant={getTipoBadgeVariant}
            getTipoLabel={getTipoLabel}
            onEdit={(p) => p && openEditDialog(p as any)}
          />

          {/* Dialog de Edição */}
          <EditPersonDialog
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            formData={formData as any}
            setFormData={(d: any) => setFormData(d)}
            departamentos={departamentos}
            formatPhone={formatPhone}
            onUpdate={handleUpdatePessoa}
            loading={updatePessoa.isPending}
          />
        </TabsContent>

        <TabsContent value="departamentos" className="space-y-6">
          <DepartmentConfig />
        </TabsContent>
      </Tabs>
    </div>
  );
}
