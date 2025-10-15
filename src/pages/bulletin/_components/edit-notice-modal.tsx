import { useState, useEffect } from "react";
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
import { useUpdateAviso } from "@/hooks/use-avisos";
import { AvisoUpdate } from "@/lib/api";
import { Notice } from "../Avisos";

interface EditNoticeModalProps {
  notice: Notice | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditNoticeModal({
  notice,
  open,
  onOpenChange,
}: EditNoticeModalProps) {
  const [titulo, setTitulo] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [prioridade, setPrioridade] = useState<"BAIXA" | "MEDIA" | "ALTA" | "URGENTE">("MEDIA");
  const [fixado, setFixado] = useState(false);

  const updateAvisoMutation = useUpdateAviso();

  // Preencher o formulário quando o aviso for carregado
  useEffect(() => {
    if (notice) {
      setTitulo(notice.titulo);
      setConteudo(notice.conteudo);
      setPrioridade(notice.prioridade.toUpperCase() as "BAIXA" | "MEDIA" | "ALTA" | "URGENTE");
      setFixado(notice.fixado);
    }
  }, [notice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!notice || !titulo.trim() || !conteudo.trim()) {
      return;
    }

    const avisoData: AvisoUpdate = {
      titulo: titulo.trim(),
      conteudo: conteudo.trim(),
      prioridade,
      fixado,
      ativo: true,
    };

    try {
      await updateAvisoMutation.mutateAsync({
        id: notice.id,
        data: avisoData,
      });
      
      onOpenChange(false);
    } catch (error) {
      console.error("Erro ao atualizar aviso:", error);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset form quando fechar
    if (notice) {
      setTitulo(notice.titulo);
      setConteudo(notice.conteudo);
      setPrioridade(notice.prioridade.toUpperCase() as "BAIXA" | "MEDIA" | "ALTA" | "URGENTE");
      setFixado(notice.fixado);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Editar Aviso</DialogTitle>
          <DialogDescription>
            Faça as alterações necessárias no aviso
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
              onClick={handleClose}
              disabled={updateAvisoMutation.isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={updateAvisoMutation.isPending}>
              {updateAvisoMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Salvar Alterações
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}