import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Minus,
  Package,
  AlertTriangle,
  Trash2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  almoxarifadoService,
  type Material,
  type RequisicaoMaterialCreate,
  type RequisicaoItem,
} from "@/services/almoxarifadoService";

interface CreateRequisitionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SelectedItem extends RequisicaoItem {
  material: Material;
}

export const CreateRequisitionForm: React.FC<CreateRequisitionFormProps> = ({
  open,
  onOpenChange,
}) => {
  const { toast } = useToast();
  const { user, hasPermission } = useAuth();
  const [loading, setLoading] = useState(false);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<string>("");
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [observacoes, setObservacoes] = useState("");

  type AccessLevel = "full" | "cleaning_only" | "office_only";
  const getAccessLevel = (): AccessLevel => {
    const roleNames = (user?.funcoes || []).map((f: any) => (typeof f === "string" ? f : f?.nome)).filter(Boolean);
    // Admin, RH ou Almoxarifado têm acesso completo
    if (
      roleNames.some((n: string) => ["Administrador", "RH", "Almoxarifado"].includes(n)) ||
      hasPermission("almoxarifado.editar") ||
      hasPermission("almoxarifado.excluir")
    ) {
      return "full";
    }
    // Serviços Gerais: apenas limpeza
    if (roleNames.some((n: string) => n === "Serviços Gerais" || n === "Servicos Gerais")) {
      return "cleaning_only";
    }
    // Usuário comum: apenas expediente
    return "office_only";
  };

  useEffect(() => {
    if (open) {
      loadMaterials();
    }
  }, [open]);

  const loadMaterials = async () => {
    try {
      const accessLevel = getAccessLevel();
      let allMaterials: Material[] = [];

      if (accessLevel === "full") {
        const materiaisLimpeza = await almoxarifadoService.getMateriais(
          "MATERIAL_LIMPEZA"
        );
        const materiaisExpediente = await almoxarifadoService.getMateriais(
          "MATERIAL_EXPEDIENTE"
        );
        allMaterials = [...materiaisLimpeza, ...materiaisExpediente];
      } else if (accessLevel === "cleaning_only") {
        const materiaisLimpeza = await almoxarifadoService.getMateriais(
          "MATERIAL_LIMPEZA"
        );
        allMaterials = materiaisLimpeza;
      } else if (accessLevel === "office_only") {
        const materiaisExpediente = await almoxarifadoService.getMateriais(
          "MATERIAL_EXPEDIENTE"
        );
        allMaterials = materiaisExpediente;
      }

      setMaterials(allMaterials);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar materiais",
        variant: "destructive",
      });
    }
  };

  const addMaterialById = (materialId: string) => {
    if (!materialId) return;
    
    const material = materials.find(m => m.id.toString() === materialId);
    if (!material) return;

    addMaterial(material);
    setSelectedMaterial(""); // Reset selection after adding
  };

  const addMaterial = (material: Material) => {
    const existingItem = selectedItems.find(
      (item) => item.material_id === material.id
    );

    if (existingItem) {
      toast({
        title: "Material já adicionado",
        description: "Este material já está na lista de requisição",
        variant: "destructive",
      });
      return;
    }

    const newItem: SelectedItem = {
      material_id: material.id,
      quantidade_solicitada: 1,
      material: material,
    };

    setSelectedItems((prev) => [...prev, newItem]);
  };

  const updateQuantity = (materialId: number, quantidade: number) => {
    if (quantidade <= 0) {
      removeItem(materialId);
      return;
    }

    setSelectedItems((prev) =>
      prev.map((item) =>
        item.material_id === materialId ? { ...item, quantidade_solicitada: quantidade } : item
      )
    );
  };

  const removeItem = (materialId: number) => {
    setSelectedItems((prev) =>
      prev.filter((item) => item.material_id !== materialId)
    );
  };

  const handleSubmit = async () => {
    if (selectedItems.length === 0) {
      toast({
        title: "Erro",
        description: "Adicione pelo menos um material à requisição",
        variant: "destructive",
      });
      return;
    }

    if (!user?.id) {
      toast({
        title: "Erro",
        description: "Usuário não identificado",
        variant: "destructive",
      });
      return;
    }

    const depId = user?.departamento_id ?? user?.departamento?.id;
    if (!depId) {
      toast({
        title: "Erro",
        description: "Departamento do usuário não identificado",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const requisicaoData: RequisicaoMaterialCreate = {
        departamento_id: depId,
        justificativa: observacoes.trim() || undefined,
        itens: selectedItems.map((item) => ({
          material_id: item.material_id,
          quantidade_solicitada: item.quantidade_solicitada,
        })),
      };

      await almoxarifadoService.criarRequisicaoMaterial(requisicaoData);

      toast({
        title: "Sucesso",
        description: "Requisição criada com sucesso",
      });

      // Notificar listas para recarregar
      try {
        window.dispatchEvent(new Event('requisicoes:atualizar'));
      } catch {}

      // Reset form
      setSelectedItems([]);
      setObservacoes("");
      setSelectedMaterial("");
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao criar requisição",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedItems([]);
    setObservacoes("");
    setSelectedMaterial("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nova Requisição de Material</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Informação sobre permissões */}
          {user && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Package className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-900 mb-1">
                    Materiais Disponíveis para Requisição
                  </h4>
                  <p className="text-sm text-blue-700">
                    {(() => {
                      const accessLevel = getAccessLevel();
                      return accessLevel === "full"
                        ? "Você pode solicitar materiais de limpeza e expediente."
                        : accessLevel === "cleaning_only"
                        ? "Você pode solicitar apenas materiais de limpeza."
                        : "Você pode solicitar apenas materiais de expediente.";
                    })()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Seleção de Materiais */}
          <div className="space-y-4">
            <Label>Selecionar Materiais</Label>
            <div className="flex gap-2">
              <Select 
                value={selectedMaterial} 
                onValueChange={setSelectedMaterial}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Selecione um material para adicionar..." />
                </SelectTrigger>
                <SelectContent>
                  {materials.map((material) => (
                    <SelectItem key={material.id} value={material.id.toString()}>
                      <div className="flex flex-col">
                        <span className="font-medium">{material.nome}</span>
                        <span className="text-sm text-muted-foreground">
                          {material.codigo_interno} • Estoque: {material.quantidade_atual} {material.unidade_medida}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                onClick={() => addMaterialById(selectedMaterial)}
                disabled={!selectedMaterial}
                size="default"
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar
              </Button>
            </div>
          </div>

          {/* Itens Selecionados */}
          <div className="space-y-4">
            <Label>Itens da Requisição ({selectedItems.length})</Label>

            {selectedItems.length === 0 ? (
              <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-muted-foreground mb-2">
                  Nenhum item adicionado
                </h3>
                <p className="text-sm text-muted-foreground">
                  Use o seletor acima para adicionar materiais à requisição
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedItems.map((item) => (
                  <div key={item.material_id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium">{item.material.nome}</div>
                        <div className="text-sm text-muted-foreground">
                          {item.material.codigo_interno} • Disponível:{" "}
                          {item.material.quantidade_atual}{" "}
                          {item.material.unidade_medida}
                        </div>
                        {item.quantidade_solicitada > item.material.quantidade_atual && (
                          <div className="flex items-center gap-1 text-red-600 text-sm mt-1">
                            <AlertTriangle className="h-4 w-4" />
                            Quantidade solicitada maior que o estoque disponível
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateQuantity(
                                item.material_id,
                                item.quantidade_solicitada - 1
                              )
                            }
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <Input
                            type="number"
                            min="1"
                            value={item.quantidade_solicitada}
                            onChange={(e) =>
                              updateQuantity(
                                item.material_id,
                                parseInt(e.target.value) || 1
                              )
                            }
                            className="w-20 text-center"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateQuantity(
                                item.material_id,
                                item.quantidade_solicitada + 1
                              )
                            }
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeItem(item.material_id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Observações */}
          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações (opcional)</Label>
            <Textarea
              id="observacoes"
              placeholder="Adicione observações sobre a requisição..."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || selectedItems.length === 0}
          >
            {loading ? "Criando..." : "Criar Requisição"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
