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
import { Plus } from "lucide-react";
import { useCreateEquipment } from "@/hooks/use-equipments"; // Importado o hook correto
// Remover useUserActions mock e usar hook real de usuários
import { useUsuarios } from "@/hooks/use-usuarios";
import { useMarcas } from "@/hooks/use-marcas";
import { useModelos } from "@/hooks/use-modelos";
import type { EquipmentCreate } from "@/lib/api";

interface CreateEquipmentFormProps {
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

export function CreateEquipmentForm({
  onSuccess,
  trigger,
}: CreateEquipmentFormProps) {
  const [open, setOpen] = useState(false);
  // Usa o hook de mutação do React Query
  const createEquipmentMutation = useCreateEquipment();
  // Buscar usuários reais do backend
  const { data: usuarios = [] } = useUsuarios();
  const { data: marcas = [] } = useMarcas(true);
  const { data: modelos = [] } = useModelos(undefined, true);

  const [formData, setFormData] = useState({
    type: "",
    name: "",
    marca_id: "",
    modelo_id: "",
    codigo_patrimonio: "",
    serialNumber: "",
    ip: "",
    mac: "",
    user: "", // manter campo para compatibilidade com UI, mas valor exibido virá do id selecionado
    userId: "",
    location: "",
    purchaseDate: "",
    status: "ATIVO" as const, // Alterado para o valor do enum do backend
    notes: "",
    manutencao_preventiva_dias: "",
    proxima_manutencao: "",
  });

  const modelosFiltrados = modelos.filter((modelo) =>
    formData.marca_id ? modelo.marca_id === parseInt(formData.marca_id) : false
  );

  useEffect(() => {
    if (formData.marca_id) {
      setFormData((prev) => ({ ...prev, modelo_id: "" }));
    }
  }, [formData.marca_id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert("Nome do equipamento é obrigatório");
      return;
    }

    if (!formData.type) {
      alert("Tipo do equipamento é obrigatório");
      return;
    }

    const payload: EquipmentCreate = {
      nome: formData.name,
      descricao: formData.notes || undefined,
      tipo: formData.type,
      marca_id: formData.marca_id ? parseInt(formData.marca_id) : undefined,
      modelo_id: formData.modelo_id ? parseInt(formData.modelo_id) : undefined,
      numero_serie: formData.serialNumber || undefined,
      ip: formData.ip || undefined,
      mac: formData.mac || undefined,
      status: formData.status,
      localizacao: formData.location || undefined,
      departamento_id: 1,
      usuario_responsavel_id: formData.userId
        ? parseInt(formData.userId)
        : undefined,
      data_aquisicao: formData.purchaseDate || undefined,
      valor_aquisicao: "0.00",
      garantia_ate: undefined,
      observacoes: formData.notes || undefined,
      intervalo_manutencao_dias: formData.manutencao_preventiva_dias
        ? parseInt(formData.manutencao_preventiva_dias)
        : undefined,
      proxima_manutencao: formData.proxima_manutencao || undefined,
    };

    // Chama o hook de mutação
    createEquipmentMutation.mutate(payload, {
      onSuccess: () => {
        setFormData({
          type: "",
          name: "",
          marca_id: "",
          modelo_id: "",
          codigo_patrimonio: "",
          serialNumber: "",
          ip: "",
          mac: "",
          user: "",
          userId: "",
          location: "",
          purchaseDate: "",
          status: "ATIVO",
          notes: "",
          manutencao_preventiva_dias: "",
          proxima_manutencao: "",
        });
        setOpen(false);
        onSuccess?.();
      },
      onError: (error) => {
        console.error("Erro ao criar equipamento:", error);
      },
    });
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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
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
                  <SelectItem value="DESKTOP">Computador (Desktop)</SelectItem>
                  <SelectItem value="NOTEBOOK">Notebook</SelectItem>
                  <SelectItem value="MINI_PC">Mini PC</SelectItem>
                  <SelectItem value="IMPRESSORA">Impressora</SelectItem>
                  <SelectItem value="MONITOR">Monitor</SelectItem>
                  <SelectItem value="PROJETOR">Projetor</SelectItem>
                  <SelectItem value="TELEFONE">Telefone</SelectItem>
                  <SelectItem value="ESTABILIZADOR">Estabilizador</SelectItem>
                  <SelectItem value="NOBREAK">Nobreak</SelectItem>
                  <SelectItem value="SWITCH">Switch</SelectItem>
                  <SelectItem value="MODEM">Modem</SelectItem>
                  <SelectItem value="ACCESS_POINT">Acces Point</SelectItem>
                  <SelectItem value="ROUTER">Roteador</SelectItem>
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
              type="text"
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
              type="text"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="user">Usuário</Label>
              <Select
                value={formData.userId}
                onValueChange={(value) => {
                  if (value === "none") {
                    setFormData((prev) => ({
                      ...prev,
                      user: "",
                      userId: "",
                    }));
                    return;
                  }
                  const selectedUser = usuarios.find(
                    (u) => u.id.toString() === value
                  );
                  setFormData((prev) => ({
                    ...prev,
                    user: selectedUser?.nome || "",
                    userId: value,
                  }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um usuário" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sem responsável</SelectItem>
                  {usuarios.map((user) => (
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
