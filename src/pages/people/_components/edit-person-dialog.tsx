import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Departamento { id: number; nome: string }

interface PessoaEditForm {
  id: number;
  nome: string | null;
  email: string | null;
  tipo: string;
  departamentoId?: number;
  departamento_id?: number;
  empresaId?: number;
  tem_acesso: boolean;
  telefone?: string | null;
  documento?: string | null;
  tipo_servico?: string | null;
}

interface EditPersonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formData: PessoaEditForm | null;
  setFormData: (data: PessoaEditForm | null) => void;
  departamentos: Departamento[];
  formatPhone: (v: string) => string;
  onUpdate: () => void;
  loading?: boolean;
}

export function EditPersonDialog({ open, onOpenChange, formData, setFormData, departamentos, formatPhone, onUpdate, loading }: EditPersonDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => {
      onOpenChange(o);
      if (!o) setFormData(null);
    }}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Editar Pessoa</DialogTitle>
          <DialogDescription>Atualize os dados da pessoa selecionada.</DialogDescription>
        </DialogHeader>
        {formData && (
          <>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" value={formData.nome || ""} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" value={formData.email || ""} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tipo">Tipo</Label>
                <Select value={formData.tipo} onValueChange={(value: string) => setFormData({ ...formData, tipo: value })}>
                  <SelectTrigger id="tipo">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="COLABORADOR">Colaborador</SelectItem>
                    <SelectItem value="VISITANTE">Visitante</SelectItem>
                    <SelectItem value="PRESTADOR_SERVICO">Prestador de Serviço</SelectItem>
                    <SelectItem value="TERCEIRO">Terceiro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="departamentoId">Departamento</Label>
                <Select
                  value={(formData.departamentoId ?? formData.departamento_id ?? 0).toString()}
                  onValueChange={(value: string) => {
                    const id = parseInt(value, 10);
                    const depVal = id === 0 ? undefined : id;
                    setFormData({ ...formData, departamentoId: depVal, departamento_id: depVal });
                  }}
                >
                  <SelectTrigger id="departamentoId">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Selecione</SelectItem>
                    {departamentos.map((d) => (
                      <SelectItem key={d.id} value={String(d.id)}>
                        {d.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="telefone">Telefone</Label>
                <Input
                  id="telefone"
                  value={formData.telefone || ""}
                  onChange={(e) => setFormData({ ...formData, telefone: formatPhone(e.target.value) })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="documento">Documento</Label>
                <Input id="documento" value={formData.documento || ""} onChange={(e) => setFormData({ ...formData, documento: e.target.value })} />
              </div>
              {formData.tipo === "PRESTADOR_SERVICO" && (
                <div className="grid gap-2">
                  <Label htmlFor="tipo_servico">Tipo de Serviço</Label>
                  <Input id="tipo_servico" value={formData.tipo_servico || ""} onChange={(e) => setFormData({ ...formData, tipo_servico: e.target.value })} />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
              <Button onClick={onUpdate} disabled={loading}>Salvar</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}