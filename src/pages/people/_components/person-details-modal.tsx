import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { Mail, Building, Phone, IdCard, Building2, Drill } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeletePersonDialog } from "./delete-person-dialog";

interface Departamento {
  id: number;
  nome: string;
}
interface Empresa {
  id: number;
  nome: string;
}

export interface PessoaDetalhe {
  id: number;
  nome: string | null;
  email: string | null;
  tipo: string;
  telefone?: string | null;
  documento?: string | null;
  tipo_servico?: string | null;
  departamento?: Departamento | null;
  empresa?: Empresa | null;
  tem_acesso: boolean;
  usuario?: any;
}

interface PersonDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pessoa: PessoaDetalhe | null;
  getTipoLabel: (tipo: string) => string;
  getTipoBadgeVariant: (
    tipo: string
  ) => "default" | "secondary" | "outline" | "destructive";
  onUpdate?: (pessoa: PessoaDetalhe) => void;
  onDelete?: (id: number) => void;
  onEdit?: (pessoa: PessoaDetalhe) => void;
}

export function PersonDetailsModal({
  open,
  onOpenChange,
  pessoa,
  getTipoLabel,
  getTipoBadgeVariant,
  onUpdate,
  onDelete,
}: PersonDetailsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center gap-2">
              {pessoa?.nome || "Detalhes da Pessoa"}
              <Badge variant={getTipoBadgeVariant(pessoa?.tipo || "")}>
                {getTipoLabel(pessoa?.tipo || "")}
              </Badge>
              {pessoa?.usuario ? (
                <Badge variant="default">Com acesso</Badge>
              ) : (
                <Badge variant="secondary">Sem acesso</Badge>
              )}
            </div>
          </DialogTitle>
          <DialogDescription>ID: {pessoa?.id ?? "—"}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tipo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    E-mail
                  </h4>
                  <p className="text-gray-700">{pessoa?.email || "—"}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    Telefone
                  </h4>
                  <p className="text-gray-700">{pessoa?.telefone || "—"}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <IdCard className="h-4 w-4" />
                    Documento
                  </h4>
                  <p className="text-gray-700">{pessoa?.documento || "—"}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Building className="h-4 w-4" />
                    Departamento
                  </h4>
                  <p className="text-gray-700">
                    {pessoa?.departamento?.nome || "—"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Building2 className="h-4 w-4" />
                    Empresa
                  </h4>
                  <p className="text-gray-700">
                    {pessoa?.empresa?.nome || "—"}
                  </p>
                </div>
              </div>
              {pessoa?.tipo === "PRESTADOR_SERVICO" && (
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Drill className="h-4 w-4" />
                    Tipo de Serviço
                  </h4>
                  <p className="text-gray-700">{pessoa?.tipo_servico || "—"}</p>
                </div>
              )}
            </CardContent>
          </Card>
          {/* Ações no final do card */}
          <div className="flex justify-end gap-2 ">
            {pessoa && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit?.(pessoa!)}
                >
                  Editar
                </Button>
                <DeletePersonDialog
                  user={pessoa}
                  onSuccess={() => {
                    if (onDelete && pessoa?.id) onDelete(pessoa.id);
                  }}
                />
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
