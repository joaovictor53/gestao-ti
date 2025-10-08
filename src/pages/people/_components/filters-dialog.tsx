import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface Departamento { id: number; nome: string }

interface FiltersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  departamentos: Departamento[];
  filterTipo?: string;
  setFilterTipo: (tipo?: string) => void;
  filterDepartamentoId?: number;
  setFilterDepartamentoId: (id?: number) => void;
  filterAcesso: "todos" | "com" | "sem";
  setFilterAcesso: (v: "todos" | "com" | "sem") => void;
}

export function FiltersDialog({
  open,
  onOpenChange,
  departamentos,
  filterTipo,
  setFilterTipo,
  filterDepartamentoId,
  setFilterDepartamentoId,
  filterAcesso,
  setFilterAcesso,
}: FiltersDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Filtros</DialogTitle>
          <DialogDescription>Refine a lista de pessoas.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="filter-tipo">Tipo</Label>
            <Select
              value={filterTipo || "TODOS"}
              onValueChange={(value: string) =>
                setFilterTipo(value === "TODOS" ? undefined : value)
              }
            >
              <SelectTrigger id="filter-tipo">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TODOS">Todos</SelectItem>
                <SelectItem value="COLABORADOR">Colaborador</SelectItem>
                <SelectItem value="VISITANTE">Visitante</SelectItem>
                <SelectItem value="PRESTADOR_SERVICO">Prestador de Serviço</SelectItem>
                <SelectItem value="TERCEIRO">Terceiro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="filter-departamento">Departamento</Label>
            <Select
              value={(filterDepartamentoId ?? 0).toString()}
              onValueChange={(value: string) => {
                const id = parseInt(value, 10);
                setFilterDepartamentoId(id === 0 ? undefined : id);
              }}
            >
              <SelectTrigger id="filter-departamento">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Todos</SelectItem>
                {departamentos.map((dept) => (
                  <SelectItem key={dept.id} value={String(dept.id)}>
                    {dept.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="filter-acesso">Acesso</Label>
            <Select
              value={filterAcesso}
              onValueChange={(value: "todos" | "com" | "sem") => setFilterAcesso(value)}
            >
              <SelectTrigger id="filter-acesso">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="com">Com acesso</SelectItem>
                <SelectItem value="sem">Sem acesso</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setFilterTipo(undefined);
              setFilterDepartamentoId(undefined);
              setFilterAcesso("todos");
              onOpenChange(false);
            }}
          >
            Limpar
          </Button>
          <Button onClick={() => onOpenChange(false)}>Aplicar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}