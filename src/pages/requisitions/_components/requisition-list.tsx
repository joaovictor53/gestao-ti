import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
        <div className="space-y-3">
          {filteredRequisitions.map((requisition) => (
            <Card
              key={requisition.id}
              className="hover:shadow-md transition-shadow"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-medium text-blue-600">
                        #{requisition.id}
                      </span>
                      {getStatusBadge(requisition.status)}
                      <span className="text-sm text-muted-foreground">
                        {requisition.itens?.length || 0}{" "}
                        {requisition.itens?.length === 1 ? "item" : "itens"}
                      </span>
                    </div>

                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>
                          Solicitante: {requisition.solicitante?.nome || "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>
                          Criada em:{" "}
                          {format(
                            new Date(requisition.criadoEm),
                            "dd/MM/yyyy HH:mm",
                            { locale: ptBR }
                          )}
                        </span>
                      </div>
                      {requisition.justificativa && (
                        <div className="flex items-start gap-2">
                          <FileText className="h-4 w-4 mt-0.5" />
                          <span className="line-clamp-2">
                            {requisition.justificativa}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewDetails(requisition)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Detalhes
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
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
