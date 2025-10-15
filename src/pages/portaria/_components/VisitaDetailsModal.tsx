import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Visita } from "@/hooks/use-portaria";

interface VisitaDetailsModalProps {
  visita: Visita | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function VisitaDetailsModal({
  visita,
  open,
  onOpenChange,
}: VisitaDetailsModalProps) {
  if (!visita) return null;

  const getTipoBadge = (tipo: string) => {
    switch (tipo) {
      case "VISITANTE":
        return <Badge variant="secondary">Visitante</Badge>;
      case "PRESTADOR_SERVICO":
        return <Badge variant="default">Prestador de Serviço</Badge>;
      case "FUNCIONARIO":
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
            Funcionário
          </Badge>
        );
      case "TERCEIRO":
        return <Badge variant="outline">Terceiro</Badge>;
      default:
        return <Badge>{tipo}</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detalhes do Registro</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Informações completas do registro de entrada/saída
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Informações Básicas */}
          <div>
            <h3 className="text-sm font-semibold mb-3">Informações Básicas</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">ID:</p>
                <p className="font-mono font-medium">
                  GATE{String(visita.id).padStart(3, "0")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Tipo de Pessoa:
                </p>
                <div>{getTipoBadge(visita.pessoa.tipo)}</div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Nome:</p>
                <p className="font-medium">{visita.pessoa.nome}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Documento:</p>
                <p className="font-mono font-medium">
                  {visita.pessoa.documento || "-"}
                </p>
              </div>
              {visita.pessoa.empresa && (
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground mb-1">Empresa:</p>
                  <p className="font-medium">{visita.pessoa.empresa}</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Detalhes da Visita */}
          <div>
            <h3 className="text-sm font-semibold mb-3">Detalhes da Visita</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Motivo:</p>
                <p className="font-medium">{visita.motivo || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Departamento:
                </p>
                <p className="font-medium">
                  {visita.pessoa.departamento?.nome || "-"}
                </p>
              </div>
              {visita.observacoes && (
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground mb-1">
                    Observações:
                  </p>
                  <p className="font-medium">{visita.observacoes}</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Horários */}
          <div>
            <h3 className="text-sm font-semibold mb-3">Horários</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Entrada:</p>
                <p className="font-medium">
                  {format(
                    new Date(visita.data_hora_entrada),
                    "dd/MM/yyyy, HH:mm",
                    { locale: ptBR }
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Saída:</p>
                <p className="font-medium">
                  {visita.data_hora_saida
                    ? format(
                        new Date(visita.data_hora_saida),
                        "dd/MM/yyyy, HH:mm",
                        { locale: ptBR }
                      )
                    : "Ainda dentro"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground mb-1">Status:</p>
                <div>
                  {!visita.data_hora_saida ? (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                      Dentro
                    </Badge>
                  ) : (
                    <Badge variant="outline">Saiu</Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
