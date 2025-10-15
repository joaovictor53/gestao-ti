import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { useCreateAviso } from "@/hooks/use-avisos";
import { AvisoCreate } from "@/lib/api";

interface CreateNoticeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateNotice: () => void; // Não mais necessário, mantido para compatibilidade
}

export function CreateNoticeModal({
  open,
  onOpenChange,
}: CreateNoticeModalProps) {
  const [titulo, setTitulo] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [prioridade, setPrioridade] = useState<"BAIXA" | "MEDIA" | "ALTA" | "URGENTE">("MEDIA");
  const [fixado, setFixado] = useState(false);

  const createAvisoMutation = useCreateAviso();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!titulo.trim() || !conteudo.trim()) {
      return;
    }

    const avisoData: AvisoCreate = {
      titulo: titulo.trim(),
      conteudo: conteudo.trim(),
      prioridade,
      fixado,
      ativo: true,
    };

    try {
      await createAvisoMutation.mutateAsync(avisoData);
      
      // Reset form
      setTitulo("");
      setConteudo("");
      setPrioridade("MEDIA");
      setFixado(false);
      onOpenChange(false);
    } catch (error) {
      // O erro já é tratado pelo hook
      console.error("Erro ao criar aviso:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Criar Novo Aviso</DialogTitle>
          <DialogDescription>
            Adicione um novo aviso ao quadro de avisos
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="titulo">Título *</Label>
            <Input
              id="titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Digite o título do aviso"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="conteudo">Conteúdo *</Label>
            <Textarea
              id="conteudo"
              value={conteudo}
              onChange={(e) => setConteudo(e.target.value)}
              placeholder="Digite o conteúdo do aviso"
              rows={5}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="prioridade">Prioridade</Label>
            <Select
              value={prioridade}
              onValueChange={(value) =>
                setPrioridade(value as "BAIXA" | "MEDIA" | "ALTA" | "URGENTE")
              }
            >
              <SelectTrigger id="prioridade">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BAIXA">Baixa</SelectItem>
                <SelectItem value="MEDIA">Média</SelectItem>
                <SelectItem value="ALTA">Alta</SelectItem>
                <SelectItem value="URGENTE">Urgente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="fixado">Fixar aviso</Label>
              <p className="text-sm text-muted-foreground">
                Avisos fixados aparecem no topo
              </p>
            </div>
            <Switch id="fixado" checked={fixado} onCheckedChange={setFixado} />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createAvisoMutation.isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={createAvisoMutation.isPending}>
              {createAvisoMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Criar Aviso
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
