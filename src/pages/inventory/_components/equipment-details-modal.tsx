"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Eye,
  User,
  Calendar,
  MapPin,
  Hash,
  Package,
  Wrench,
  History,
  Link,
} from "lucide-react";
import type { Equipment } from "@/lib/api";
import { EditEquipmentForm } from "./edit-equipment-form";
import { DeleteEquipmentDialog } from "./delete-equipment-dialog";
import { useEquipmentMaintenances } from "@/hooks/use-equipment-maintenance";
import { EquipmentMaintenanceHistoryModal } from "./equipment-maintenance-history-modal";

interface EquipmentDetailsModalProps {
  equipment: Equipment;
  onUpdate?: () => void;
}

export function EquipmentDetailsModal({
  equipment,
  onUpdate,
}: EquipmentDetailsModalProps) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case "ATIVO":
        return "bg-green-100 text-green-800 hover:bg-green-100";
      case "MANUTENCAO":
        return "bg-orange-100 text-orange-800 hover:bg-orange-100";
      case "INATIVO":
        return "bg-gray-100 text-gray-800 hover:bg-gray-100";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100";
    }
  };

  // Evitar tela em branco caso o objeto não tenha sido carregado corretamente
  if (!equipment) {
    return null;
  }

  const { data: maintenances = [], isLoading } = useEquipmentMaintenances(
    (equipment as any)?.id
  );
  const lastMaintenance = [...maintenances].sort((a, b) => {
    const da = new Date(a.data_inicio).getTime();
    const db = new Date(b.data_inicio).getTime();
    return db - da;
  })[0];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Eye className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {equipment?.nome ?? "Equipamento"}
            <Badge className={getStatusColor(equipment?.status ?? "")}>
              {equipment?.status ?? "Sem status"}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5" />
                <span>ID:</span>
                {equipment?.id ?? "-"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-1">Tipo</h4>
                  <p className="text-gray-700">
                    {(equipment as any)?.tipo ?? "Não informado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Marca</h4>
                  <p className="text-gray-700">
                    {(equipment as any)?.marca ??
                      (equipment as any)?.modelo?.marca?.nome ??
                      "Não informado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Modelo</h4>
                  <p className="text-gray-700">
                    {typeof (equipment as any)?.modelo === "string"
                      ? (equipment as any)?.modelo
                      : (equipment as any)?.modelo?.nome ?? "Não informado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Hash className="h-4 w-4" />
                    Número de Série
                  </h4>
                  <p className="text-gray-700">
                    {(equipment as any)?.numero_serie ?? "Não informado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Link className="h-4 w-4" />
                    Endereço IP
                  </h4>
                  <p className="text-gray-700">
                    {(equipment as any)?.ip ?? "Não informado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Hash className="h-4 w-4" />
                    Endereço MAC
                  </h4>
                  <p className="text-gray-700">
                    {(equipment as any)?.mac ?? "Não informado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <User className="h-4 w-4" />
                    Usuário Responsável
                  </h4>
                  <p className="text-gray-700">
                    {(equipment as any)?.usuario_responsavel?.nome ??
                      "Não atribuído"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    Localização
                  </h4>
                  <p className="text-gray-700">
                    {(equipment as any)?.localizacao ?? "Não informado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Data de Aquisição
                  </h4>
                  <p className="text-gray-700">
                    {(equipment as any)?.data_aquisicao ?? "Não informado"}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Última Atualização</h4>
                  <p className="text-gray-700">
                    {(equipment as any)?.atualizadoEm ?? "Não informado"}
                  </p>
                </div>
              </div>

              {(equipment as any)?.observacoes && (
                <div className="mt-4">
                  <h4 className="font-medium mb-1">Observações</h4>
                  <p className="text-gray-700">
                    {(equipment as any)?.observacoes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Wrench className="h-5 w-5" />
                Última Manutenção
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-sm text-muted-foreground">Carregando...</p>
              ) : lastMaintenance ? (
                <div className="grid grid-cols-3 gap-4 items-start">
                  <div>
                    <h4 className="font-medium mb-1">Data</h4>
                    <p className="text-gray-700">
                      {new Date(lastMaintenance.data_inicio).toLocaleString(
                        "pt-BR"
                      )}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">Tipo de Serviço</h4>
                    <p className="text-gray-700">{lastMaintenance.tipo}</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">Responsável</h4>
                    <p className="text-gray-700">
                      {lastMaintenance.tecnico_responsavel?.nome ??
                        "Não informado"}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Nenhuma manutenção registrada.
                </p>
              )}

              <div className="mt-4 flex justify-end"></div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setHistoryOpen(true)}>
              <History className="h-4 w-4 text-blue-600" />
              Ver histórico completo
            </Button>
            <EditEquipmentForm equipment={equipment} onSuccess={onUpdate} />
            <DeleteEquipmentDialog equipment={equipment} onSuccess={onUpdate} />
          </div>
          <EquipmentMaintenanceHistoryModal
            equipmentId={(equipment as any)?.id}
            open={historyOpen}
            onOpenChange={setHistoryOpen}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
