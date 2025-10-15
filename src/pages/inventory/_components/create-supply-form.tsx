import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, X } from "lucide-react";
import { useSupplyActions } from "@/actions/supply-actions";

interface CreateSupplyFormProps {
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

export function CreateSupplyForm({
  onSuccess,
  trigger,
}: CreateSupplyFormProps) {
  const [open, setOpen] = useState(false);
  const { createSupply } = useSupplyActions();
  const [compatibility, setCompatibility] = useState<string[]>([]);
  const [newCompatibility, setNewCompatibility] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    category: "TONER" as const,
    brand: "",
    model: "",
    currentStock: 0,
    minStock: 0,
    maxStock: 0,
    unitPrice: 0,
    supplier: "",
    location: "",
    expirationDate: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Mapear dados do formulário para o formato esperado pelo service
      const supplyData = {
        nome: formData.name,
        descricao: `${formData.brand} ${formData.model}`,
        categoria: formData.category,
        marca: formData.brand,
        modelo: formData.model,
        unidade_medida: "Unidade",
        quantidade_atual: formData.currentStock,
        quantidade_minima: formData.minStock,
        quantidade_maxima: formData.maxStock,
        preco_unitario: formData.unitPrice.toString(),
        fornecedor: formData.supplier,
        localizacao: formData.location,
        observacoes: formData.notes,
        ativo: true,
      };

      await createSupply(supplyData);

      // Reset form
      setFormData({
        name: "",
        category: "TONER",
        brand: "",
        model: "",
        currentStock: 0,
        minStock: 0,
        maxStock: 0,
        unitPrice: 0,
        supplier: "",
        location: "",
        expirationDate: "",
        notes: "",
      });
      setCompatibility([]);

      setOpen(false);
      onSuccess?.();
    } catch (error) {
      console.error("Erro ao criar suprimento:", error);
      // Aqui você pode adicionar uma notificação de erro para o usuário
      alert("Erro ao criar suprimento. Verifique os dados e tente novamente.");
    }
  };

  const addCompatibility = () => {
    if (
      newCompatibility.trim() &&
      !compatibility.includes(newCompatibility.trim())
    ) {
      setCompatibility([...compatibility, newCompatibility.trim()]);
      setNewCompatibility("");
    }
  };

  const removeCompatibility = (item: string) => {
    setCompatibility(compatibility.filter((c) => c !== item));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Suprimento
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Suprimento</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Categoria</Label>
              <Select
                value={formData.category}
                onValueChange={(value: any) =>
                  setFormData((prev) => ({ ...prev, category: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TONER">Toner</SelectItem>
                  <SelectItem value="CARTUCHO">Cartucho</SelectItem>
                  <SelectItem value="CABO">Cabo</SelectItem>
                  <SelectItem value="MEMORIA">Memória</SelectItem>
                  <SelectItem value="HD">HD</SelectItem>
                  <SelectItem value="SSD">SSD</SelectItem>
                  <SelectItem value="OUTRO">Outros</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="name">Nome do Suprimento</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Ex: Toner HP LaserJet CF217A"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="brand">Marca</Label>
              <Input
                id="brand"
                value={formData.brand}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, brand: e.target.value }))
                }
                placeholder="Ex: HP"
                required
              />
            </div>
            <div>
              <Label htmlFor="model">Modelo</Label>
              <Input
                id="model"
                value={formData.model}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, model: e.target.value }))
                }
                placeholder="Ex: CF217A"
                required
              />
            </div>
          </div>

          <div>
            <Label>Compatibilidade</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={newCompatibility}
                onChange={(e) => setNewCompatibility(e.target.value)}
                placeholder="Ex: HP LaserJet Pro M102"
                onKeyPress={(e) =>
                  e.key === "Enter" && (e.preventDefault(), addCompatibility())
                }
              />
              <Button type="button" onClick={addCompatibility} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {compatibility.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => removeCompatibility(item)}
                    className="ml-1 hover:text-blue-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="currentStock">Estoque Atual</Label>
              <Input
                id="currentStock"
                type="number"
                min="0"
                value={formData.currentStock}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    currentStock: Number.parseInt(e.target.value) || 0,
                  }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="minStock">Estoque Mínimo</Label>
              <Input
                id="minStock"
                type="number"
                min="0"
                value={formData.minStock}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    minStock: Number.parseInt(e.target.value) || 0,
                  }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="maxStock">Estoque Máximo</Label>
              <Input
                id="maxStock"
                type="number"
                min="0"
                value={formData.maxStock}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    maxStock: Number.parseInt(e.target.value) || 0,
                  }))
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="unitPrice">Preço Unitário (R$)</Label>
              <Input
                id="unitPrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.unitPrice}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    unitPrice: Number.parseFloat(e.target.value) || 0,
                  }))
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="supplier">Fornecedor</Label>
              <Input
                id="supplier"
                value={formData.supplier}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, supplier: e.target.value }))
                }
                placeholder="Ex: Tech Supply Ltda"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="location">Localização</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="Ex: Almoxarifado - Prateleira A1"
                required
              />
            </div>
            <div>
              <Label htmlFor="expirationDate">
                Data de Validade (opcional)
              </Label>
              <Input
                id="expirationDate"
                type="date"
                value={formData.expirationDate}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    expirationDate: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="Observações adicionais sobre o suprimento"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700">
              Adicionar Suprimento
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
