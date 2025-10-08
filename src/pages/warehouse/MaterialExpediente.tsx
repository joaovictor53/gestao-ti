import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Filter,
  Search,
  Package,
  Edit,
  Trash2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  CalendarClock,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { format, differenceInDays, parseISO } from "date-fns";

interface Material {
  id: number;
  nome: string;
  descricao?: string;
  categoria: string;
  unidade_medida: string;
  quantidade_atual: number;
  quantidade_minima: number;
  valor_unitario?: string;
  codigo_interno?: string;
  data_validade?: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm?: string;
}

interface Movimentacao {
  id: number;
  material_id: number;
  tipo: "ENTRADA" | "SAIDA" | "AJUSTE";
  quantidade: number;
  quantidade_anterior: number;
  quantidade_atual: number;
  motivo?: string;
  observacoes?: string;
  usuario_id: number;
  criadoEm: string;
  material?: Material;
  usuario?: any;
}

const MaterialExpediente = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMaterial, setSelectedMaterial] = useState<string>("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showMovimentacaoDialog, setShowMovimentacaoDialog] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filterCategoria, setFilterCategoria] = useState<string | undefined>(undefined);
  const [filterLowStock, setFilterLowStock] = useState<boolean>(false);
  const [filterValidade, setFilterValidade] = useState<"todos" | "vencidos" | "vencendo_30">("todos");
  const [selectedMaterialForEdit, setSelectedMaterialForEdit] =
    useState<Material | null>(null);
  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
    unidade_medida: "",
    quantidade_atual: 0,
    quantidade_minima: 0,
    valor_unitario: "",
    codigo_interno: "",
    data_validade: "",
  });
  const [movimentacaoData, setMovimentacaoData] = useState({
    tipo: "ENTRADA" as "ENTRADA" | "SAIDA" | "AJUSTE",
    quantidade: 0,
    motivo: "",
    observacoes: "",
  });

  useEffect(() => {
    loadMaterials();
    loadMovimentacoes();
  }, []);

  const loadMaterials = async () => {
    try {
      const response = await api.get<Material[]>(
        "/api/almoxarifado/materiais?categoria=MATERIAL_EXPEDIENTE"
      );
      setMaterials(response || []);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar materiais de expediente",
        variant: "destructive",
      });
      setMaterials([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMovimentacoes = async () => {
    try {
      const response = await api.get<Movimentacao[]>(
        "/api/almoxarifado/movimentacoes?limit=50"
      );
      const movimentacoes = response || [];
      setMovimentacoes(
        movimentacoes.filter(
          (mov: Movimentacao) =>
            mov.material?.categoria === "MATERIAL_EXPEDIENTE"
        )
      );
    } catch (error) {
      console.error("Erro ao carregar movimentações:", error);
      setMovimentacoes([]);
    }
  };

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/api/almoxarifado/materiais", {
        ...formData,
        unidade_medida: formData.unidade_medida?.trim(),
        descricao: formData.descricao?.trim() || null,
        valor_unitario: formData.valor_unitario?.trim()
          ? formData.valor_unitario.trim()
          : null,
        codigo_interno: formData.codigo_interno?.trim()
          ? formData.codigo_interno.trim()
          : null,
        data_validade: formData.data_validade || null,
        categoria: "MATERIAL_EXPEDIENTE",
      });
      toast({
        title: "Sucesso",
        description: "Material criado com sucesso",
      });
      setShowCreateDialog(false);
      resetForm();
      loadMaterials();
      loadMovimentacoes();
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.response?.data?.detail || "Erro ao criar material",
        variant: "destructive",
      });
    }
  };

  const handleEditMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterialForEdit) return;
    try {
      await api.put(
        `/api/almoxarifado/materiais/${selectedMaterialForEdit.id}`,
        {
          ...formData,
          unidade_medida: formData.unidade_medida?.trim(),
          descricao: formData.descricao?.trim() || null,
          valor_unitario: formData.valor_unitario?.trim()
            ? formData.valor_unitario.trim()
            : null,
          codigo_interno: formData.codigo_interno?.trim()
            ? formData.codigo_interno.trim()
            : null,
          data_validade: formData.data_validade || null,
          categoria: "MATERIAL_EXPEDIENTE",
        }
      );
      toast({
        title: "Sucesso",
        description: "Material atualizado com sucesso",
      });
      setShowEditDialog(false);
      resetForm();
      loadMaterials();
    } catch (error: any) {
      toast({
        title: "Erro",
        description:
          error.response?.data?.detail || "Erro ao atualizar material",
        variant: "destructive",
      });
    }
  };

  const handleMovimentacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterialForEdit) return;
    try {
      await api.post("/api/almoxarifado/movimentacoes", {
        material_id: selectedMaterialForEdit.id,
        ...movimentacaoData,
      });
      toast({
        title: "Sucesso",
        description: "Movimentação registrada com sucesso",
      });
      setShowMovimentacaoDialog(false);
      resetMovimentacaoForm();
      loadMaterials();
      loadMovimentacoes();
    } catch (error: any) {
      toast({
        title: "Erro",
        description:
          error.response?.data?.detail || "Erro ao registrar movimentação",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMaterial = async (material: Material) => {
    try {
      await api.delete(`/api/almoxarifado/materiais/${material.id}`, {
        headers: {
          "X-Confirm-Message":
            "Tem certeza que deseja remover este material? Esta ação não poderá ser desfeita.",
        },
      });
      toast({ title: "Sucesso", description: "Material removido com sucesso" });
      loadMaterials();
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.response?.data?.detail || "Erro ao remover material",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      nome: "",
      descricao: "",
      unidade_medida: "",
      quantidade_atual: 0,
      quantidade_minima: 0,
      valor_unitario: "",
      codigo_interno: "",
      data_validade: "",
    });
    setSelectedMaterialForEdit(null);
  };

  const resetMovimentacaoForm = () => {
    setMovimentacaoData({
      tipo: "ENTRADA",
      quantidade: 0,
      motivo: "",
      observacoes: "",
    });
    setSelectedMaterialForEdit(null);
  };

  const openEditDialog = (material: Material) => {
    setSelectedMaterialForEdit(material);
    setFormData({
      nome: material.nome,
      descricao: material.descricao || "",
      unidade_medida: material.unidade_medida,
      quantidade_atual: material.quantidade_atual,
      quantidade_minima: material.quantidade_minima,
      valor_unitario: material.valor_unitario || "",
      codigo_interno: material.codigo_interno || "",
      data_validade: material.data_validade
        ? new Date(material.data_validade).toISOString().split("T")[0]
        : "",
    });
    setShowEditDialog(true);
  };

  const openMovimentacaoDialog = (material: Material) => {
    setSelectedMaterialForEdit(material);
    setShowMovimentacaoDialog(true);
  };

  const getValidadeStatus = (dataValidade?: string) => {
    if (!dataValidade) return null;
    const diasParaVencer = differenceInDays(parseISO(dataValidade), new Date());
    if (diasParaVencer < 0)
      return {
        label: "Vencido",
        color: "bg-red-200 text-red-800",
        iconColor: "text-red-600",
      };
    if (diasParaVencer <= 30)
      return {
        label: `Vence em ${diasParaVencer} dias`,
        color: "bg-yellow-200 text-yellow-800",
        iconColor: "text-yellow-600",
      };
    return null;
  };

  const filteredMaterials = (materials || []).filter((material) => {
    if (selectedMaterial === "all") return true;
    return material.id.toString() === selectedMaterial;
  });

  const materiaisEstoqueBaixo = (materials || []).filter(
    (m) => m.quantidade_atual <= m.quantidade_minima
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Carregando...</div>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Material de Expediente</h1>
          <p className="text-muted-foreground">
            Gerencie o estoque de materiais de escritório
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Material
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Materiais
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{materials.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estoque Baixo</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {materiaisEstoqueBaixo.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R${" "}
              {materials
                .reduce(
                  (acc, m) =>
                    acc +
                    parseFloat(m.valor_unitario || "0") * m.quantidade_atual,
                  0
                )
                .toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Movimentações Hoje
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                movimentacoes.filter(
                  (m) =>
                    new Date(m.criadoEm).toDateString() ===
                    new Date().toDateString()
                ).length
              }
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Material Selection and Filters */}
      <div className="flex gap-4">
        <div className="flex-1">
          <Select value={selectedMaterial} onValueChange={setSelectedMaterial}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione um material" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os materiais</SelectItem>
              {(materials || []).map((material) => (
                <SelectItem key={material.id} value={material.id.toString()}>
                  {material.nome} - {material.codigo_interno}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" onClick={() => setFiltersOpen(true)}>
          <Filter className="h-4 w-4 mr-2" />
          Filtros
        </Button>
      </div>

      {filtersOpen && (
        <Card className="mt-4 p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-medium">Categoria</p>
              <Select
                value={filterCategoria || ""}
                onValueChange={(v) =>
                  setFilterCategoria(v === "__ALL__" ? undefined : v)
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Todas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__ALL__">Todas</SelectItem>
                  {Array.from(
                    new Set(
                      (materials || []).map((m) => m.categoria).filter(Boolean)
                    )
                  ).map((cat) => (
                    <SelectItem key={String(cat)} value={String(cat)}>
                      {String(cat)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-sm font-medium">Estoque</p>
              <Select
                value={filterLowStock ? "baixo" : "todos"}
                onValueChange={(v) => setFilterLowStock(v === "baixo")}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="baixo">Apenas baixo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-sm font-medium">Validade</p>
              <Select
                value={filterValidade || "todos"}
                onValueChange={(v) => setFilterValidade(v as any)}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="vencidos">Vencidos</SelectItem>
                  <SelectItem value="vencendo_30">
                    Vencendo em 30 dias
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setFilterCategoria(undefined);
                setFilterLowStock(false);
                setFilterValidade("todos");
                setFiltersOpen(false);
              }}
            >
              Limpar
            </Button>
            <Button onClick={() => setFiltersOpen(false)}>Aplicar</Button>
          </div>
        </Card>
      )}

      {/* Materials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMaterials
          .filter((m) => !filterCategoria || m.categoria === filterCategoria)
          .filter((m) => !filterLowStock || m.quantidade_atual <= m.quantidade_minima)
          .filter((m) => {
            if (filterValidade === "todos") return true;
            if (!m.data_validade) return false;
            const dias = differenceInDays(parseISO(m.data_validade), new Date());
            if (filterValidade === "vencidos") return dias < 0;
            if (filterValidade === "vencendo_30") return dias >= 0 && dias <= 30;
            return true;
          })
          .map((material) => {
            const validadeStatus = getValidadeStatus(material.data_validade);
            return (
              <Card
                key={material.id}
                className="hover:shadow-md transition-shadow"
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{material.nome}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {material.codigo_interno}
                      </p>
                    </div>
                    <Badge
                      variant={
                        material.quantidade_atual <= material.quantidade_minima
                          ? "destructive"
                          : "default"
                      }
                    >
                      {material.quantidade_atual <= material.quantidade_minima
                        ? "Baixo"
                        : "Normal"}
                    </Badge>
                  </div>
                  {validadeStatus && (
                    <div
                      className={`flex items-center gap-2 p-2 rounded-md text-xs ${validadeStatus.color}`}
                    >
                      <CalendarClock
                        className={`h-4 w-4 ${validadeStatus.iconColor}`}
                      />
                      {validadeStatus.label}
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">
                        Estoque:
                      </span>
                      <span>
                        {material.quantidade_atual} {material.unidade_medida}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">
                        Mínimo:
                      </span>
                      <span>
                        {material.quantidade_minima} {material.unidade_medida}
                      </span>
                    </div>
                    {material.valor_unitario && (
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">
                          Valor Unit.:
                        </span>
                        <span>R$ {material.valor_unitario}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openMovimentacaoDialog(material)}
                      className="flex-1"
                    >
                      <Package className="h-3 w-3 mr-1" />
                      Movimentar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditDialog(material)}
                      className="flex-1"
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteMaterial(material)}
                      className="flex-1"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Remover
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
      </div>

      {/* Create Material Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Material de Expediente</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateMaterial} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome *</Label>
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
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea
                id="descricao"
                value={formData.descricao}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    descricao: e.target.value,
                  }))
                }
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="unidade_medida">Unidade *</Label>
                <Select
                  value={formData.unidade_medida}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, unidade_medida: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UN">Unidade</SelectItem>
                    <SelectItem value="CX">Caixa</SelectItem>
                    <SelectItem value="PC">Pacote</SelectItem>
                    <SelectItem value="RL">Rolo</SelectItem>
                    <SelectItem value="KG">Quilograma</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="codigo_interno">Código</Label>
                <Input
                  id="codigo_interno"
                  value={formData.codigo_interno}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      codigo_interno: e.target.value,
                    }))
                  }
                  placeholder="EXP001"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantidade_atual">Qtd. Inicial</Label>
                <Input
                  id="quantidade_atual"
                  type="number"
                  min="0"
                  value={formData.quantidade_atual}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      quantidade_atual: parseInt(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantidade_minima">Qtd. Mínima</Label>
                <Input
                  id="quantidade_minima"
                  type="number"
                  min="0"
                  value={formData.quantidade_minima}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      quantidade_minima: parseInt(e.target.value) || 0,
                    }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="valor_unitario">Valor Unitário</Label>
                <Input
                  id="valor_unitario"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.valor_unitario}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      valor_unitario: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="data_validade">Data de Validade</Label>
                <Input
                  id="data_validade"
                  type="date"
                  value={formData.data_validade}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      data_validade: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowCreateDialog(false);
                  resetForm();
                }}
              >
                Cancelar
              </Button>
              <Button type="submit">Criar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Material Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Material</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditMaterial} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome *</Label>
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
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea
                id="descricao"
                value={formData.descricao}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    descricao: e.target.value,
                  }))
                }
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="unidade_medida">Unidade *</Label>
                <Select
                  value={formData.unidade_medida}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, unidade_medida: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UN">Unidade</SelectItem>
                    <SelectItem value="CX">Caixa</SelectItem>
                    <SelectItem value="PC">Pacote</SelectItem>
                    <SelectItem value="RL">Rolo</SelectItem>
                    <SelectItem value="KG">Quilograma</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="codigo_interno">Código</Label>
                <Input
                  id="codigo_interno"
                  value={formData.codigo_interno}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      codigo_interno: e.target.value,
                    }))
                  }
                  placeholder="EXP001"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantidade_minima">Qtd. Mínima</Label>
              <Input
                id="quantidade_minima"
                type="number"
                min="0"
                value={formData.quantidade_minima}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    quantidade_minima: parseInt(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="valor_unitario">Valor Unitário</Label>
              <Input
                id="valor_unitario"
                type="number"
                step="0.01"
                min="0"
                value={formData.valor_unitario}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    valor_unitario: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="data_validade">Data de Validade</Label>
              <Input
                id="data_validade"
                type="date"
                value={formData.data_validade}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    data_validade: e.target.value,
                  }))
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowEditDialog(false);
                  resetForm();
                }}
              >
                Cancelar
              </Button>
              <Button type="submit">Atualizar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Movimentação Dialog */}
      <Dialog
        open={showMovimentacaoDialog}
        onOpenChange={setShowMovimentacaoDialog}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Movimentar Estoque - {selectedMaterialForEdit?.nome}
            </DialogTitle>
          </DialogHeader>
          <div className="mb-4 p-3 bg-muted rounded-lg">
            <p className="text-sm">
              Estoque atual:{" "}
              <span className="font-bold">
                {selectedMaterialForEdit?.quantidade_atual}{" "}
                {selectedMaterialForEdit?.unidade_medida}
              </span>
            </p>
          </div>
          <form onSubmit={handleMovimentacao} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo de Movimentação *</Label>
              <Select
                value={movimentacaoData.tipo}
                onValueChange={(value: "ENTRADA" | "SAIDA" | "AJUSTE") =>
                  setMovimentacaoData((prev) => ({ ...prev, tipo: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ENTRADA">Entrada</SelectItem>
                  <SelectItem value="SAIDA">Saída</SelectItem>
                  <SelectItem value="AJUSTE">Ajuste</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantidade">Quantidade *</Label>
              <Input
                id="quantidade"
                type="number"
                min="1"
                value={movimentacaoData.quantidade}
                onChange={(e) =>
                  setMovimentacaoData((prev) => ({
                    ...prev,
                    quantidade: parseInt(e.target.value) || 0,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="motivo">Motivo</Label>
              <Input
                id="motivo"
                value={movimentacaoData.motivo}
                onChange={(e) =>
                  setMovimentacaoData((prev) => ({
                    ...prev,
                    motivo: e.target.value,
                  }))
                }
                placeholder="Ex: Compra, Requisição, Correção"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea
                id="observacoes"
                value={movimentacaoData.observacoes}
                onChange={(e) =>
                  setMovimentacaoData((prev) => ({
                    ...prev,
                    observacoes: e.target.value,
                  }))
                }
                rows={2}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowMovimentacaoDialog(false);
                  resetMovimentacaoForm();
                }}
              >
                Cancelar
              </Button>
              <Button type="submit">Registrar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MaterialExpediente;
