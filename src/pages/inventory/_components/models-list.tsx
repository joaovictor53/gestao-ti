"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Edit, Trash2, Cpu } from "lucide-react";
import { useMarcas } from "@/hooks/use-marcas";
import { useModelos } from "@/hooks/use-modelos";
import { createModelo, updateModelo, deleteModelo } from "@/lib/api";
import { toast } from "sonner";

interface ModelsListProps {
  selectedBrandId?: number;
}

export function ModelsList({ selectedBrandId }: ModelsListProps) {
  const { data: marcas = [] } = useMarcas(true);
  const { data: modelos = [], refetch: refetchModelos } = useModelos(undefined, true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingModel, setEditingModel] = useState<any>(null);
  const [newModelName, setNewModelName] = useState("");
  const [newModelBrandId, setNewModelBrandId] = useState<string>("");
  const [editModelName, setEditModelName] = useState("");
  const [editModelBrandId, setEditModelBrandId] = useState<string>("");

  // Filtrar modelos pela marca selecionada
  const filteredModelos = selectedBrandId 
    ? modelos.filter(modelo => modelo.marca_id === selectedBrandId)
    : modelos;

  const getBrandName = (brandId: number) => {
    const brand = marcas.find(marca => marca.id === brandId);
    return brand?.nome || "Marca não encontrada";
  };

  const handleCreateModel = async () => {
    if (!newModelName.trim()) {
      toast.error("Nome do modelo é obrigatório");
      return;
    }

    if (!newModelBrandId) {
      toast.error("Marca é obrigatória");
      return;
    }

    try {
      await createModelo({ 
        nome: newModelName.trim(),
        marca_id: parseInt(newModelBrandId)
      });
      toast.success("Modelo criado com sucesso!");
      setNewModelName("");
      setNewModelBrandId("");
      setIsCreateOpen(false);
      refetchModelos();
    } catch (error) {
      toast.error("Erro ao criar modelo");
      console.error(error);
    }
  };

  const handleEditModel = async () => {
    if (!editModelName.trim()) {
      toast.error("Nome do modelo é obrigatório");
      return;
    }

    if (!editModelBrandId) {
      toast.error("Marca é obrigatória");
      return;
    }

    try {
      await updateModelo(editingModel.id, { 
        nome: editModelName.trim(),
        marca_id: parseInt(editModelBrandId)
      });
      toast.success("Modelo atualizado com sucesso!");
      setEditModelName("");
      setEditModelBrandId("");
      setEditingModel(null);
      setIsEditOpen(false);
      refetchModelos();
    } catch (error) {
      toast.error("Erro ao atualizar modelo");
      console.error(error);
    }
  };

  const handleDeleteModel = async (modelId: number) => {
    try {
      await deleteModelo(modelId);
      toast.success("Modelo excluído com sucesso!");
      refetchModelos();
    } catch (error) {
      toast.error("Erro ao excluir modelo");
      console.error(error);
    }
  };

  const openEditDialog = (model: any) => {
    setEditingModel(model);
    setEditModelName(model.nome);
    setEditModelBrandId(model.marca_id.toString());
    setIsEditOpen(true);
  };

  const openCreateDialog = () => {
    // Se uma marca estiver selecionada, pré-selecionar ela no formulário
    if (selectedBrandId) {
      setNewModelBrandId(selectedBrandId.toString());
    }
    setIsCreateOpen(true);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Cpu className="h-5 w-5" />
            Modelos
            {selectedBrandId && (
              <Badge variant="outline">
                {getBrandName(selectedBrandId)}
              </Badge>
            )}
          </CardTitle>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={openCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Novo Modelo
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Criar Novo Modelo</DialogTitle>
                <DialogDescription>
                  Adicione um novo modelo de equipamento ao sistema.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="model-brand">Marca</Label>
                  <Select value={newModelBrandId} onValueChange={setNewModelBrandId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma marca" />
                    </SelectTrigger>
                    <SelectContent>
                      {marcas.map((marca) => (
                        <SelectItem key={marca.id} value={marca.id.toString()}>
                          {marca.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="model-name">Nome do Modelo</Label>
                  <Input
                    id="model-name"
                    value={newModelName}
                    onChange={(e) => setNewModelName(e.target.value)}
                    placeholder="Ex: OptiPlex 7090, ThinkPad X1..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateModel}>Criar Modelo</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {filteredModelos.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              {selectedBrandId 
                ? "Nenhum modelo cadastrado para esta marca" 
                : "Nenhum modelo cadastrado"
              }
            </p>
          ) : (
            filteredModelos.map((modelo) => (
              <div
                key={modelo.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <Cpu className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-medium">{modelo.nome}</h4>
                    <p className="text-sm text-muted-foreground">
                      {getBrandName(modelo.marca_id)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(modelo)}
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
                        <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja excluir o modelo "{modelo.nome}"?
                          Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteModel(modelo.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Dialog de Edição */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Modelo</DialogTitle>
              <DialogDescription>
                Altere as informações do modelo selecionado.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-model-brand">Marca</Label>
                <Select value={editModelBrandId} onValueChange={setEditModelBrandId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma marca" />
                  </SelectTrigger>
                  <SelectContent>
                    {marcas.map((marca) => (
                      <SelectItem key={marca.id} value={marca.id.toString()}>
                        {marca.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-model-name">Nome do Modelo</Label>
                <Input
                  id="edit-model-name"
                  value={editModelName}
                  onChange={(e) => setEditModelName(e.target.value)}
                  placeholder="Ex: OptiPlex 7090, ThinkPad X1..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleEditModel}>Salvar Alterações</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}