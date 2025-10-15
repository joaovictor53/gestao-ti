"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Monitor,
  Edit,
  Trash2,
  AlertTriangle,
  Clock,
  Wrench,
} from "lucide-react";
import type { Equipment } from "@/lib/api"; // Usar o tipo da api.ts
import { EquipmentDetailsModal } from "./equipment-details-modal";
import { EditEquipmentForm } from "./edit-equipment-form";
import { DeleteEquipmentDialog } from "./delete-equipment-dialog";
import { CreateMaintenanceModal } from "@/pages/inventory/_components/create-maintenance-modal";

interface EquipmentListProps {
  equipment: Equipment[];
  onRefresh?: () => void;
}

export function EquipmentList({ equipment, onRefresh }: EquipmentListProps) {
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(
    null
  );
  const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ATIVO":
        return "bg-green-100 text-green-800 hover:bg-green-200";
      case "INATIVO":
        return "bg-gray-100 text-gray-800 hover:bg-gray-200";
      case "MANUTENCAO":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
      case "DESCARTADO":
        return "bg-red-100 text-red-800 hover:bg-red-200";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "ATIVO":
        return "Ativo";
      case "INATIVO":
        return "Inativo";
      case "MANUTENCAO":
        return "Em Manutenção";
      case "DESCARTADO":
        return "Descartado";
      default:
        return status;
    }
  };

  const handleMaintenanceClick = (equipment: Equipment) => {
    setSelectedEquipment(equipment);
    setMaintenanceModalOpen(true);
  };

  return (
    <div className="space-y-4">
      {equipment.map((item) => (
        <div
          key={item.id}
          className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Monitor className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-blue-600 font-medium">#{item.id}</span>
                  {item.patrimonio && (
                    <Badge variant="outline" className="text-xs">
                      {item.patrimonio}
                    </Badge>
                  )}
                  <Badge
                    variant="secondary"
                    className="bg-gray-100 text-gray-700"
                  >
                    {item.tipo}
                  </Badge>
                </div>
                <h3 className="font-medium text-foreground mb-1">
                  {item.nome}
                </h3>
                <div className="text-sm text-muted-foreground space-y-1">
                  {/* --- CORREÇÃO AQUI --- */}
                  {item.modelo && (
                    <p>
                      Marca/Modelo: {item.modelo.marca?.nome} {item.modelo.nome}
                    </p>
                  )}
                  <p>Localização: {item.localizacao || "Não informado"}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getStatusColor(item.status)}>
                {getStatusLabel(item.status)}
              </Badge>
              <div className="flex items-center gap-1 ml-2">
                <EquipmentDetailsModal equipment={item as any} />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleMaintenanceClick(item)}
                  title="Adicionar Manutenção"
                  className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                >
                  <Wrench className="h-4 w-4" />
                </Button>
                <EditEquipmentForm
                  equipment={item as any}
                  onSuccess={onRefresh}
                  trigger={
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  }
                />
                <DeleteEquipmentDialog
                  equipment={item as any}
                  onSuccess={onRefresh}
                  trigger={
                    <Button variant="ghost" size="sm">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  }
                />
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Modal de Manutenção */}
      {selectedEquipment && (
        <CreateMaintenanceModal
          equipment={selectedEquipment}
          open={maintenanceModalOpen}
          onOpenChange={(open) => {
            setMaintenanceModalOpen(open);
            if (!open) {
              setSelectedEquipment(null);
            }
            if (onRefresh) {
              onRefresh();
            }
          }}
        />
      )}
    </div>
  );
}
