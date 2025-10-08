import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useCreateEquipmentMaintenance } from "@/hooks/use-equipment-maintenance";
import { useUsuarios } from "@/hooks/use-usuarios";
import { usePessoas } from "@/hooks/use-people";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { Loader2, ChevronsUpDown } from "lucide-react";
import type { Equipment } from "@/services/inventoryService";
import { Pessoa, Usuario } from "@/lib/api";

interface CreateMaintenanceModalProps {
  equipment: Equipment;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateMaintenanceModal({
  equipment,
  open,
  onOpenChange,
}: CreateMaintenanceModalProps) {
  const [formData, setFormData] = useState({
    tipo: "",
    descricao: "",
    data_inicio: "",
    data_fim: "",
    tecnico_responsavel_id: "",
    responsavel_pessoa_id: "",
    custo: "",
    observacoes: "",
  });

  const createMaintenance = useCreateEquipmentMaintenance();
  const { data: usuarios = [] } = useUsuarios();
  const { data: pessoas = [] } = usePessoas();
  const [responsavelPopoverOpen, setResponsavelPopoverOpen] = useState(false);
  const [selectedResponsavelNome, setSelectedResponsavelNome] =
    useState<string>("");

  // Organizar listas: apenas ativos, ordenados alfabeticamente
  const usuariosAtivos = (usuarios || []).filter(
    (u: Usuario) => u.ativo !== false
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.tipo || !formData.descricao || !formData.data_inicio) {
      return;
    }

    const maintenanceData = {
      tipo: formData.tipo,
      descricao: formData.descricao,
      data_inicio: new Date(formData.data_inicio).toISOString(),
      data_fim: formData.data_fim
        ? new Date(formData.data_fim).toISOString()
        : undefined,
      tecnico_responsavel_id: formData.tecnico_responsavel_id
        ? parseInt(formData.tecnico_responsavel_id)
        : undefined,
      responsavel_pessoa_id: formData.responsavel_pessoa_id
        ? parseInt(formData.responsavel_pessoa_id)
        : undefined,
      custo: formData.custo || undefined,
      observacoes: formData.observacoes || undefined,
    };

    try {
      await createMaintenance.mutateAsync({
        equipmentId: equipment.id,
        maintenance: maintenanceData,
      });

      // Reset form and close modal
      setFormData({
        tipo: "",
        descricao: "",
        data_inicio: "",
        data_fim: "",
        tecnico_responsavel_id: "",
        responsavel_pessoa_id: "",
        custo: "",
        observacoes: "",
      });
      setSelectedResponsavelNome("");
      onOpenChange(false);
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Nova Manutenção</DialogTitle>
          <DialogDescription>
            Registrar nova manutenção para o equipamento:{" "}
            <strong>{equipment.nome}</strong>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo de Manutenção *</Label>
              <Select
                value={formData.tipo}
                onValueChange={(value) => handleInputChange("tipo", value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  {/* Alinhar com o backend: PREVENTIVA, CORRETIVA, INSTALACAO */}
                  <SelectItem value="PREVENTIVA">Preventiva</SelectItem>
                  <SelectItem value="CORRETIVA">Corretiva</SelectItem>
                  <SelectItem value="INSTALACAO">Instalação</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="data_inicio">Data de Início *</Label>
              <Input
                id="data_inicio"
                type="datetime-local"
                value={formData.data_inicio}
                onChange={(e) =>
                  handleInputChange("data_inicio", e.target.value)
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="data_fim">Data de Fim</Label>
              <Input
                id="data_fim"
                type="datetime-local"
                value={formData.data_fim}
                onChange={(e) => handleInputChange("data_fim", e.target.value)}
              />
            </div>
          </div>

          {/* Responsável Principal (qualquer pessoa cadastrada) */}
          <div className="space-y-2">
            <Label>Responsável Principal</Label>
            <Popover
              open={responsavelPopoverOpen}
              onOpenChange={setResponsavelPopoverOpen}
            >
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={responsavelPopoverOpen}
                  className="w-full justify-between"
                >
                  {selectedResponsavelNome || "Selecione o responsável"}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-[var(--radix-popover-trigger-width)]">
                <Command>
                  <CommandInput placeholder="Buscar pessoas..." />
                  <CommandList>
                    <CommandEmpty>Nenhuma pessoa encontrada.</CommandEmpty>
                    <CommandGroup heading="Pessoas">
                      {pessoas
                        .sort((a: Pessoa, b: Pessoa) =>
                          a.nome.localeCompare(b.nome, "pt-BR", {
                            sensitivity: "base",
                          })
                        )
                        .map((p: Pessoa) => (
                          <CommandItem
                            key={p.id}
                            value={`${p.nome} ${p.email ?? ""}`}
                            onSelect={() => {
                              handleInputChange(
                                "responsavel_pessoa_id",
                                String(p.id)
                              );
                              setSelectedResponsavelNome(p.nome);
                              setResponsavelPopoverOpen(false);
                            }}
                          >
                            {p.nome}
                            {p.email ? (
                              <span className="ml-2 text-muted-foreground text-xs">
                                {p.email}
                              </span>
                            ) : null}
                          </CommandItem>
                        ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição *</Label>
            <Textarea
              id="descricao"
              placeholder="Descreva a manutenção a ser realizada..."
              value={formData.descricao}
              onChange={(e) => handleInputChange("descricao", e.target.value)}
              required
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="custo">Custo Estimado (R$)</Label>
              <Input
                id="custo"
                type="number"
                step="0.01"
                placeholder="0,00"
                value={formData.custo}
                onChange={(e) => handleInputChange("custo", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              placeholder="Observações adicionais..."
              value={formData.observacoes}
              onChange={(e) => handleInputChange("observacoes", e.target.value)}
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMaintenance.isPending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={
                createMaintenance.isPending ||
                !formData.tipo ||
                !formData.descricao ||
                !formData.data_inicio
              }
            >
              {createMaintenance.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Registrar Manutenção
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
