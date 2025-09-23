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
import { Plus } from "lucide-react";
import { useEquipmentActions } from "@/actions/equipment-actions";
import { useUserActions } from "@/actions/user-actions";

interface CreateEquipmentFormProps {
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

export function CreateEquipmentForm({
  onSuccess,
  trigger,
}: CreateEquipmentFormProps) {
  const [open, setOpen] = useState(false);
  const { createEquipment } = useEquipmentActions();
  const { users } = useUserActions();
  const [formData, setFormData] = useState({
    type: "",
    name: "",
    brand: "",
    model: "",
    serialNumber: "",
    user: "",
    userId: "",
    location: "",
    purchaseDate: "",
    status: "Ativo" as const,
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação de campos obrigatórios
    if (!formData.name.trim()) {
      alert("Nome do equipamento é obrigatório");
      return;
    }
    
    if (!formData.type) {
      alert("Tipo do equipamento é obrigatório");
      return;
    }
    
    try {
      // Mapear tipos do frontend para os enums do backend
      const tipoMapping: { [key: string]: string } = {
        "Computador": "DESKTOP",
        "Notebook": "NOTEBOOK", 
        "Celular": "OUTRO",
        "Tablet": "OUTRO",
        "Impressora": "IMPRESSORA",
        "Monitor": "MONITOR",
        "Servidor": "SERVIDOR",
        "Outros": "OUTRO"
      };

      // Mapear status do frontend para os enums do backend
      const statusMapping: { [key: string]: string } = {
        "Ativo": "ATIVO",
        "Manutenção": "MANUTENCAO",
        "Inativo": "INATIVO"
      };

      // Mapear dados do formulário para o formato esperado pelo service
      const equipmentData = {
        nome: formData.name,
        descricao: `${formData.brand} ${formData.model}`.trim(),
        tipo: tipoMapping[formData.type] || "OUTRO",
        marca: formData.brand || null,
        modelo: formData.model || null,
        numero_serie: formData.serialNumber || null,
        patrimonio: null, // Campo opcional
        status: statusMapping[formData.status] || "ATIVO",
        localizacao: formData.location || null,
        departamento_id: 1, // Valor padrão
        usuario_responsavel_id: formData.userId
          ? parseInt(formData.userId)
          : null,
        data_aquisicao: formData.purchaseDate ? new Date(formData.purchaseDate).toISOString() : null,
        valor_aquisicao: "0.00", // Valor padrão
        garantia_ate: null,
        observacoes: formData.notes || null,
        ativo: true,
      };

      console.log('Dados enviados para o backend:', equipmentData);
      await createEquipment(equipmentData);

      // Reset form
      setFormData({
        type: "",
        name: "",
        brand: "",
        model: "",
        serialNumber: "",
        user: "",
        userId: "",
        location: "",
        purchaseDate: "",
        status: "Ativo",
        notes: "",
      });

      setOpen(false);
      onSuccess?.();
    } catch (error) {
      console.error("Erro ao criar equipamento:", error);
      // Aqui você pode adicionar uma notificação de erro para o usuário
      alert("Erro ao criar equipamento. Verifique os dados e tente novamente.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Equipamento
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Equipamento</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="type">Tipo</Label>
              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Computador">Computador (Desktop)</SelectItem>
                  <SelectItem value="Notebook">Notebook</SelectItem>
                  <SelectItem value="Impressora">Impressora</SelectItem>
                  <SelectItem value="Monitor">Monitor</SelectItem>
                  <SelectItem value="Servidor">Servidor</SelectItem>
                  <SelectItem value="Outros">Outros</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: any) =>
                  setFormData((prev) => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ativo">Ativo</SelectItem>
                  <SelectItem value="Manutenção">Manutenção</SelectItem>
                  <SelectItem value="Inativo">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="name">Nome do Equipamento</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Ex: Desktop Dell OptiPlex 7090"
              required
            />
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
                placeholder="Ex: Dell"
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
                placeholder="Ex: OptiPlex 7090"
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="serialNumber">Número de Série</Label>
            <Input
              id="serialNumber"
              value={formData.serialNumber}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  serialNumber: e.target.value,
                }))
              }
              placeholder="Ex: DL7090001"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="user">Usuário</Label>
              <Select
                value={formData.user}
                onValueChange={(value) => {
                  const selectedUser = users.find((u) => u.name === value);
                  setFormData((prev) => ({
                    ...prev,
                    user: value,
                    userId: selectedUser?.id || "",
                  }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um usuário" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Compartilhado">Compartilhado</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.name}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="location">Localização</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="Ex: Setor Fiscal"
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="purchaseDate">Data de Compra</Label>
            <Input
              id="purchaseDate"
              type="date"
              value={formData.purchaseDate}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  purchaseDate: e.target.value,
                }))
              }
              required
            />
          </div>

          <div>
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="Observações adicionais sobre o equipamento"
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
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              Adicionar Equipamento
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
