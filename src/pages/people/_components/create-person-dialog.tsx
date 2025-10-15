import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Departamento { id: number; nome: string }

interface PessoaCreateForm {
  nome: string;
  email: string;
  tipo: string;
  departamentoId?: number;
  empresaId?: number;
  tem_acesso: boolean;
  telefone?: string;
  documento?: string;
  tipo_servico?: string;
}

interface CreatePersonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formData: PessoaCreateForm;
  setFormData: (data: PessoaCreateForm) => void;
  departamentos: Departamento[];
  formatPhone: (v: string) => string;
  onCreate: () => void;
  loading?: boolean;
}

export function CreatePersonDialog({ open, onOpenChange, formData, setFormData, departamentos, formatPhone, onCreate, loading }: CreatePersonDialogProps) {
  // Add default empty object if formData is null or undefined
  const safeFormData = formData || {
    nome: '',
    email: '',
    tipo: '',
    tem_acesso: false,
    telefone: '',
    documento: '',
    tipo_servico: ''
  };

  // Safe setter function that checks if formData is null
  const safeSetFormData = (newData: PessoaCreateForm) => {
    if (setFormData) {
      setFormData(newData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Nova Pessoa</DialogTitle>
          <DialogDescription>Preencha os dados para cadastrar uma nova pessoa.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="nome">Nome</Label>
            <Input id="nome" value={safeFormData.nome || ''} onChange={(e) => safeSetFormData({ ...safeFormData, nome: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" value={safeFormData.email || ''} onChange={(e) => safeSetFormData({ ...safeFormData, email: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tipo">Tipo</Label>
            <Select value={safeFormData.tipo || ''} onValueChange={(value: string) => safeSetFormData({ ...safeFormData, tipo: value })}>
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
              value={((safeFormData.departamentoId ?? 0).toString())}
              onValueChange={(value: string) => {
                const id = parseInt(value, 10);
                safeSetFormData({ ...safeFormData, departamentoId: id === 0 ? undefined : id });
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
              value={safeFormData.telefone || ""}
              onChange={(e) => safeSetFormData({ ...safeFormData, telefone: formatPhone(e.target.value) })}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="documento">Documento</Label>
            <Input id="documento" value={safeFormData.documento || ""} onChange={(e) => safeSetFormData({ ...safeFormData, documento: e.target.value })} />
          </div>
          {safeFormData.tipo === "PRESTADOR_SERVICO" && (
            <div className="grid gap-2">
              <Label htmlFor="tipo_servico">Tipo de Serviço</Label>
              <Input id="tipo_servico" value={safeFormData.tipo_servico || ""} onChange={(e) => safeSetFormData({ ...safeFormData, tipo_servico: e.target.value })} />
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={onCreate} disabled={loading}>Salvar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}