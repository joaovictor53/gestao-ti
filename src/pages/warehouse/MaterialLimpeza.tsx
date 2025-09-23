import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Filter,
  Search,
  Droplets,
  Eye,
  Edit,
  Trash2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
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

const MaterialLimpeza = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showMovimentacaoDialog, setShowMovimentacaoDialog] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(
    null
  );
  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
    unidade_medida: "",
    quantidade_atual: 0,
    quantidade_minima: 0,
    valor_unitario: "",
    codigo_interno: "",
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
        "/api/almoxarifado/materiais?categoria=MATERIAL_LIMPEZA"
      );
      setMaterials(response || []);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar materiais de limpeza",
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
          (mov: Movimentacao) => mov.material?.categoria === "MATERIAL_LIMPEZA"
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
        categoria: "MATERIAL_LIMPEZA",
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
    if (!selectedMaterial) return;

    try {
      await api.put(
        `/api/almoxarifado/materiais/${selectedMaterial.id}`,
        formData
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
    if (!selectedMaterial) return;

    try {
      await api.post("/api/almoxarifado/movimentacoes", {
        material_id: selectedMaterial.id,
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
    if (!confirm("Tem certeza que deseja remover este material?")) return;

    try {
      await api.delete(`/api/almoxarifado/materiais/${material.id}`);
      toast({
        title: "Sucesso",
        description: "Material removido com sucesso",
      });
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
    });
    setSelectedMaterial(null);
  };

  const resetMovimentacaoForm = () => {
    setMovimentacaoData({
      tipo: "ENTRADA",
      quantidade: 0,
      motivo: "",
      observacoes: "",
    });
    setSelectedMaterial(null);
  };

  const openEditDialog = (material: Material) => {
    setSelectedMaterial(material);
    setFormData({
      nome: material.nome,
      descricao: material.descricao || "",
      unidade_medida: material.unidade_medida,
      quantidade_atual: material.quantidade_atual,
      quantidade_minima: material.quantidade_minima,
      valor_unitario: material.valor_unitario || "",
      codigo_interno: material.codigo_interno || "",
    });
    setShowEditDialog(true);
  };

  const openMovimentacaoDialog = (material: Material) => {
    setSelectedMaterial(material);
    resetMovimentacaoForm();
    setShowMovimentacaoDialog(true);
  };

  const filteredMaterials = (materials || []).filter(
    (material) =>
      material.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.codigo_interno?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
          <h1 className="text-3xl font-bold">Material de Limpeza</h1>
          <p className="text-muted-foreground">
            Gerencie o estoque de produtos de limpeza e higiene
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
            <Droplets className="h-4 w-4 text-muted-foreground" />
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
                (movimentacoes || []).filter(
                  (m) =>
                    new Date(m.criadoEm).toDateString() ===
                    new Date().toDateString()
                ).length
              }
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar por nome ou código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filtros
        </Button>
      </div>

      {/* Materials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMaterials.map((material) => (
          <Card key={material.id} className="hover:shadow-md transition-shadow">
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
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Estoque:
                  </span>
                  <span className="font-medium">
                    {material.quantidade_atual} {material.unidade_medida}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Mínimo:</span>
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
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openMovimentacaoDialog(material)}
                  >
                    <Droplets className="h-3 w-3 mr-1" />
                    Movimentar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditDialog(material)}
                  >
                    <Edit className="h-3 w-3 mr-1" />
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeleteMaterial(material)}
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Remover
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Material Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Material de Limpeza</DialogTitle>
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
                    <SelectItem value="litro">Litro</SelectItem>
                    <SelectItem value="unidade">Unidade</SelectItem>
                    <SelectItem value="kg">Quilograma</SelectItem>
                    <SelectItem value="pacote">Pacote</SelectItem>
                    <SelectItem value="galao">Galão</SelectItem>
                    <SelectItem value="frasco">Frasco</SelectItem>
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
                  placeholder="LMP001"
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
            <div className="space-y-2">
              <Label htmlFor="valor_unitario">Valor Unitário (R$)</Label>
              <Input
                id="valor_unitario"
                value={formData.valor_unitario}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    valor_unitario: e.target.value,
                  }))
                }
                placeholder="0.00"
              />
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
              <Button type="submit">Criar Material</Button>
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
              <Label htmlFor="edit_nome">Nome *</Label>
              <Input
                id="edit_nome"
                value={formData.nome}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, nome: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_descricao">Descrição</Label>
              <Textarea
                id="edit_descricao"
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
                <Label htmlFor="edit_unidade_medida">Unidade *</Label>
                <Select
                  value={formData.unidade_medida}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, unidade_medida: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="litro">Litro</SelectItem>
                    <SelectItem value="unidade">Unidade</SelectItem>
                    <SelectItem value="kg">Quilograma</SelectItem>
                    <SelectItem value="pacote">Pacote</SelectItem>
                    <SelectItem value="galao">Galão</SelectItem>
                    <SelectItem value="frasco">Frasco</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_codigo_interno">Código</Label>
                <Input
                  id="edit_codigo_interno"
                  value={formData.codigo_interno}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      codigo_interno: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_quantidade_minima">Qtd. Mínima</Label>
              <Input
                id="edit_quantidade_minima"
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
              <Label htmlFor="edit_valor_unitario">Valor Unitário (R$)</Label>
              <Input
                id="edit_valor_unitario"
                value={formData.valor_unitario}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    valor_unitario: e.target.value,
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
              Movimentar Estoque - {selectedMaterial?.nome}
            </DialogTitle>
          </DialogHeader>
          <div className="mb-4 p-3 bg-muted rounded-lg">
            <p className="text-sm">
              Estoque atual:{" "}
              <span className="font-bold">
                {selectedMaterial?.quantidade_atual}{" "}
                {selectedMaterial?.unidade_medida}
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
                placeholder="Ex: Compra, Uso, Correção"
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

export { MaterialLimpeza };
