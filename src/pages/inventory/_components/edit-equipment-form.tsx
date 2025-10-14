"use client";

import type React from "react";
import { useState, useEffect } from "react";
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
import { Edit } from "lucide-react";
import type { Equipment, EquipmentUpdate } from "@/lib/api";
import { useUpdateEquipment } from "@/hooks/use-equipments"; // Importar o novo hook
import { useUsuarios } from "@/hooks/use-usuarios"; // Usar o hook de usuários para a lista
import { useMarcas } from "@/hooks/use-marcas";
import { useModelos } from "@/hooks/use-modelos";

interface EditEquipmentFormProps {
  equipment: Equipment;
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

export function EditEquipmentForm({
  equipment,
  onSuccess,
  trigger,
}: EditEquipmentFormProps) {
  const [open, setOpen] = useState(false);
  const updateMutation = useUpdateEquipment();
  const { data: users = [] } = useUsuarios();
  const { data: marcas = [] } = useMarcas(true);
  const { data: modelos = [] } = useModelos(undefined, true);

  const [formData, setFormData] = useState({
    tipo: equipment.tipo,
    nome: equipment.nome,
    marca_id: equipment.marca_id?.toString() || "",
    modelo_id: equipment.modelo_id?.toString() || "",
    codigo_patrimonio: equipment.codigo_patrimonio || "",
    numero_serie: equipment.numero_serie || "",
    ip: equipment.ip || "",
    mac: equipment.mac || "",
    usuario_responsavel_id: equipment.usuario_responsavel_id?.toString() || "",
    localizacao: equipment.localizacao || "",
    data_aquisicao: equipment.data_aquisicao
      ? new Date(equipment.data_aquisicao).toISOString().split("T")[0]
      : "",
    status: equipment.status,
    observacoes: equipment.observacoes || "",
    manutencao_preventiva_dias:
      equipment.manutencao_preventiva_dias?.toString() || "",
    proxima_manutencao: equipment.proxima_manutencao
      ? new Date(equipment.proxima_manutencao).toISOString().split("T")[0]
      : "",
  });

  // Filtrar modelos baseado na marca selecionada
  const modelosFiltrados = modelos.filter((modelo) =>
    formData.marca_id ? modelo.marca_id === parseInt(formData.marca_id) : false
  );

  // Reset modelo quando marca muda
  useEffect(() => {
    if (formData.marca_id) {
      setFormData((prev) => ({ ...prev, modelo_id: "" }));
    }
  }, [formData.marca_id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const payload: EquipmentUpdate = {
      ...formData,
      modelo_id: formData.modelo_id ? parseInt(formData.modelo_id) : undefined,
      usuario_responsavel_id: formData.usuario_responsavel_id
        ? parseInt(formData.usuario_responsavel_id)
        : undefined,
    };

    updateMutation.mutate(
      { id: equipment.id, data: payload },
      {
        onSuccess: () => {
          setOpen(false);
          onSuccess?.();
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Equipamento #{equipment.id}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="type">Tipo</Label>
              <Select
                value={formData.tipo}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, tipo: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DESKTOP">Computador (Desktop)</SelectItem>
                  <SelectItem value="NOTEBOOK">Notebook</SelectItem>
                  <SelectItem value="IMPRESSORA">Impressora</SelectItem>
                  <SelectItem value="MONITOR">Monitor</SelectItem>
                  <SelectItem value="SERVIDOR">Servidor</SelectItem>
                  <SelectItem value="OUTRO">Outros</SelectItem>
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
                  <SelectItem value="ATIVO">Ativo</SelectItem>
                  <SelectItem value="MANUTENCAO">Manutenção</SelectItem>
                  <SelectItem value="INATIVO">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="name">Nome do Equipamento</Label>
            <Input
              id="name"
              value={formData.nome}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, nome: e.target.value }))
              }
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="marca">Marca</Label>
              <Select
                value={formData.marca_id}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, marca_id: value }))
                }
              >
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
              <Label htmlFor="modelo">Modelo</Label>
              <Select
                value={formData.modelo_id}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, modelo_id: value }))
                }
                disabled={!formData.marca_id}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      formData.marca_id
                        ? "Selecione um modelo"
                        : "Selecione uma marca primeiro"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {modelosFiltrados.map((modelo) => (
                    <SelectItem key={modelo.id} value={modelo.id.toString()}>
                      {modelo.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="serialNumber">Número de Série</Label>
            <Input
              id="serialNumber"
              value={formData.numero_serie}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  numero_serie: e.target.value,
                }))
              }
            />
          </div>

          <div>
            <Label htmlFor="ip">Endereço IP</Label>
            <Input
              id="ip"
              value={formData.ip}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  ip: e.target.value,
                }))
              }
              placeholder="Ex: 192.168.1.10"
            />
          </div>

          <div>
            <Label htmlFor="mac">Endereço MAC</Label>
            <Input
              id="mac"
              value={formData.mac}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  mac: e.target.value,
                }))
              }
              placeholder="Ex: 00:1A:2B:3C:4D:5E"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="user">Usuário Responsável</Label>
              <Select
                value={formData.usuario_responsavel_id}
                onValueChange={(value) => {
                  setFormData((prev) => ({
                    ...prev,
                    usuario_responsavel_id: value,
                  }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um usuário" />
                </SelectTrigger>
                <SelectContent>
                  {/* filtrar por usuario ativo */}
                  {users
                    .filter((user) => user.ativo)
                    .map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.nome}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="location">Localização</Label>
              <Input
                id="location"
                value={formData.localizacao}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    localizacao: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div>
            <Label htmlFor="purchaseDate">Data de Compra</Label>
            <Input
              id="purchaseDate"
              type="date"
              value={formData.data_aquisicao}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  data_aquisicao: e.target.value,
                }))
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="manutencao_preventiva_dias">
                Manutenção Preventiva (dias)
              </Label>
              <Input
                id="manutencao_preventiva_dias"
                type="number"
                value={formData.manutencao_preventiva_dias}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    manutencao_preventiva_dias: e.target.value,
                  }))
                }
                placeholder="Ex: 90"
                min="1"
              />
            </div>
            <div>
              <Label htmlFor="proxima_manutencao">Próxima Manutenção</Label>
              <Input
                id="proxima_manutencao"
                type="date"
                value={formData.proxima_manutencao}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    proxima_manutencao: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.observacoes}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  observacoes: e.target.value,
                }))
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
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
