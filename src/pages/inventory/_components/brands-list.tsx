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
import { Label } from "@/components/ui/label";
import { Plus, Edit, Trash2, Tag } from "lucide-react";
import { useMarcas } from "@/hooks/use-marcas";
import { useModelos } from "@/hooks/use-modelos";
import {
  createMarca,
  updateMarca,
  deleteMarca,
  Marca,
  Modelo,
} from "@/lib/api";
import { toast } from "sonner";

interface BrandsListProps {
  onBrandSelect?: (brandId: number) => void;
  selectedBrandId?: number;
}

export function BrandsList({
  onBrandSelect,
  selectedBrandId,
}: BrandsListProps) {
  const { data: marcas = [], refetch: refetchMarcas } = useMarcas(true);
  const { data: modelos = [] } = useModelos(undefined, true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Marca | null>(null);
  const [newBrandName, setNewBrandName] = useState("");
  const [editBrandName, setEditBrandName] = useState("");

  const handleCreateBrand = async () => {
    if (!newBrandName.trim()) {
      toast.error("Nome da marca é obrigatório", {});
      return;
    }

    try {
      await createMarca({ nome: newBrandName.trim() });
      toast.success("Marca criada com sucesso!");
      setNewBrandName("");
      setIsCreateOpen(false);
      refetchMarcas();
    } catch (error) {
      toast.error("Erro ao criar marca");
      console.error(error);
    }
  };

  const handleEditBrand = async () => {
    if (!editBrandName.trim()) {
      toast.error("Nome da marca é obrigatório");
      return;
    }

    try {
      await updateMarca(editingBrand.id, { nome: editBrandName.trim() });
      toast.success("Marca atualizada com sucesso!");
      setEditBrandName("");
      setEditingBrand(null);
      setIsEditOpen(false);
      refetchMarcas();
    } catch (error) {
      toast.error("Erro ao atualizar marca");
      console.error(error);
    }
  };

  const handleDeleteBrand = async (brandId: number) => {
    // Verificar se a marca tem modelos associados
    const hasModels = modelos.some(
      (modelo: Modelo) => modelo.marca_id === brandId
    );

    if (hasModels) {
      toast.error(
        "Não é possível excluir uma marca que possui modelos associados"
      );
      return;
    }

    try {
      await deleteMarca(brandId);
      toast.success("Marca excluída com sucesso!");
      refetchMarcas();
    } catch (error) {
      toast.error("Erro ao excluir marca");
      console.error(error);
    }
  };

  const openEditDialog = (brand: Marca) => {
    setEditingBrand(brand);
    setEditBrandName(brand.nome);
    setIsEditOpen(true);
  };

  const getModelCount = (brandId: number) => {
    return modelos.filter((modelo) => modelo.marca_id === brandId).length;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Tag className="h-5 w-5" />
            Marcas
          </CardTitle>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Nova Marca
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Criar Nova Marca</DialogTitle>
                <DialogDescription>
                  Adicione uma nova marca de equipamento ao sistema.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="brand-name">Nome da Marca</Label>
                  <Input
                    id="brand-name"
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="Ex: Dell, HP, Lenovo..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Cancelar
                </Button>
                <Button onClick={handleCreateBrand}>Criar Marca</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {marcas.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhuma marca cadastrada
            </p>
          ) : (
            marcas.map((marca) => (
              <div
                key={marca.id}
                className={`flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer ${
                  selectedBrandId === marca.id
                    ? "border-primary bg-primary/5"
                    : ""
                }`}
                onClick={() => onBrandSelect?.(marca.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Tag className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium">{marca.nome}</h4>
                    <p className="text-sm text-muted-foreground">
                      {getModelCount(marca.id)} modelo(s)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{getModelCount(marca.id)}</Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditDialog(marca);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja excluir a marca "{marca.nome}"?
                          Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteBrand(marca.id)}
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
              <DialogTitle>Editar Marca</DialogTitle>
              <DialogDescription>
                Altere o nome da marca selecionada.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-brand-name">Nome da Marca</Label>
                <Input
                  id="edit-brand-name"
                  value={editBrandName}
                  onChange={(e) => setEditBrandName(e.target.value)}
                  placeholder="Ex: Dell, HP, Lenovo..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleEditBrand}>Salvar Alterações</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
