import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Edit, Trash2 } from "lucide-react";

interface Departamento { id: number; nome: string }
interface Empresa { id: number; nome: string }

export interface Pessoa {
  id: number;
  nome: string | null;
  email: string | null;
  tipo: string;
  departamento?: Departamento | null;
  empresa?: Empresa | null;
  tem_acesso: boolean;
  usuario?: any;
}

interface PeopleTableProps {
  pessoas: Pessoa[];
  onView: (p: Pessoa) => void;
  onEdit: (p: Pessoa) => void;
  onDelete: (id: number) => void;
  getTipoLabel: (tipo: string) => string;
  getTipoBadgeVariant: (tipo: string) => "default" | "secondary" | "outline" | "destructive" | "success" | "warning";
}

export function PeopleTable({ pessoas, onView, onEdit, onDelete, getTipoLabel, getTipoBadgeVariant }: PeopleTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>Departamento</TableHead>
            <TableHead>Empresa</TableHead>
            <TableHead>Acesso</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pessoas.map((pessoa) => (
            <TableRow key={pessoa.id}>
              <TableCell className="font-medium">{pessoa.nome || "—"}</TableCell>
              <TableCell>
                <Badge variant={getTipoBadgeVariant(pessoa.tipo)}>
                  {getTipoLabel(pessoa.tipo)}
                </Badge>
              </TableCell>
              <TableCell>{pessoa.email || "—"}</TableCell>
              <TableCell>{pessoa.departamento?.nome || "—"}</TableCell>
              <TableCell>{pessoa.empresa?.nome || "—"}</TableCell>
              <TableCell>
                {pessoa.usuario ? (
                  <Badge variant="default">Com acesso</Badge>
                ) : (
                  <Badge variant="secondary">Sem acesso</Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onView(pessoa)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onEdit(pessoa)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(pessoa.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}