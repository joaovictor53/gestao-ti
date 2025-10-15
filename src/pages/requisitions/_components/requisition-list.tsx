import React, { useState } from "react";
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
import { Input } from "@/components/ui/input";
import {
  Search,
  Eye,
  CheckCircle,
  XCircle,
  Package,
  Clock,
  User,
  Calendar,
  FileText,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useRequisitions } from "@/hooks/use-requisitions";
import { RequisitionDetailsModal } from "./requisition-details-modal";
import type { Requisicao } from "@/services/almoxarifadoService";

interface RequisitionListProps {
  filter: "material" | "compras" | "pendentes" | "aprovadas" | "todas";
  userId?: number;
  showActions?: boolean;
}

export const RequisitionList: React.FC<RequisitionListProps> = ({
  filter,
  userId,
  showActions = false,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequisition, setSelectedRequisition] =
    useState<Requisicao | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const { data: requisitions = [], isLoading } = useRequisitions(
    filter,
    userId
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDENTE":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-50 text-yellow-700 border-yellow-200"
          >
            <Clock className="h-3 w-3 mr-1" />
            Pendente
          </Badge>
        );
      case "APROVADA":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            <CheckCircle className="h-3 w-3 mr-1" />
            Aprovada
          </Badge>
        );
      case "REJEITADA":
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200"
          >
            <XCircle className="h-3 w-3 mr-1" />
            Rejeitada
          </Badge>
        );
      case "ATENDIDA":
        return (
          <Badge
            variant="outline"
            className="bg-blue-50 text-blue-700 border-blue-200"
          >
            <Package className="h-3 w-3 mr-1" />
            Atendida
          </Badge>
        );
      case "CANCELADA":
        return (
          <Badge
            variant="outline"
            className="bg-gray-50 text-gray-700 border-gray-200"
          >
            <XCircle className="h-3 w-3 mr-1" />
            Cancelada
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredRequisitions = requisitions.filter(
    (req) =>
      req.justificativa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.solicitante?.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.id.toString().includes(searchTerm)
  );

  const handleViewDetails = (requisition: Requisicao) => {
    setSelectedRequisition(requisition);
    setShowDetailsModal(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="text-lg">Carregando requisições...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Buscar por ID, usuário ou observações..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Lista de Requisições */}
      {filteredRequisitions.length === 0 ? (
        <div className="text-center py-8">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground mb-2">
            Nenhuma requisição pendente encontrada
          </h3>
          <p className="text-sm text-muted-foreground">
            {searchTerm
              ? "Tente ajustar os filtros de busca."
              : "Não há requisições para exibir."}
          </p>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[60px]">ID</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Solicitante</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-center">Urgência</TableHead>
                <TableHead className="text-center">Itens</TableHead>
                <TableHead>Criado em</TableHead>
                <TableHead className="w-[120px] text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequisitions.map((requisition) => {
                const tipoLabel =
                  requisition.tipo === "COMPRAS" ? "Compras" : "Material";
                const descricao =
                  requisition.descricao_materiais ||
                  requisition.justificativa_compra ||
                  requisition.justificativa ||
                  "";
                const itensCount = requisition.itens?.length || 0;
                const criadoEmFmt = format(
                  new Date(requisition.criadoEm),
                  "dd/MM/yyyy HH:mm",
                  { locale: ptBR }
                );
                return (
                  <TableRow key={requisition.id} className="align-top">
                    <TableCell className="py-4 font-medium text-blue-600">
                      #{requisition.id}
                    </TableCell>
                    <TableCell className="py-4">{tipoLabel}</TableCell>
                    <TableCell className="py-4">
                      {requisition.departamento?.nome || "N/A"}
                    </TableCell>
                    <TableCell className="py-4">
                      {requisition.solicitante?.nome || "N/A"}
                    </TableCell>
                    <TableCell className="py-4">
                      {getStatusBadge(requisition.status)}
                    </TableCell>
                    <TableCell className="py-4 text-center">
                      {requisition.urgencia || "-"}
                    </TableCell>
                    <TableCell className="py-4 text-center">
                      {itensCount}
                    </TableCell>
                    <TableCell className="py-4">{criadoEmFmt}</TableCell>
                    <TableCell className="py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(requisition)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Modal de Detalhes */}
      {selectedRequisition && (
        <RequisitionDetailsModal
          requisition={selectedRequisition}
          open={showDetailsModal}
          onOpenChange={setShowDetailsModal}
          showActions={showActions}
        />
      )}
    </div>
  );
};
