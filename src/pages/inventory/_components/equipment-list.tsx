"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Monitor, Edit, Trash2 } from "lucide-react";
import type { Equipment } from "@/lib/data";
import { EquipmentDetailsModal } from "./equipment-details-modal";
import { EditEquipmentForm } from "./edit-equipment-form";
import { DeleteEquipmentDialog } from "./delete-equipment-dialog";

interface EquipmentListProps {
  equipment: Equipment[]
  onRefresh?: () => void
}

export function EquipmentList({ equipment, onRefresh }: EquipmentListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ativo":
        return "bg-green-100 text-green-800 hover:bg-green-100";
      case "Manutenção":
        return "bg-orange-100 text-orange-800 hover:bg-orange-100";
      case "Inativo":
        return "bg-gray-100 text-gray-800 hover:bg-gray-100";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100";
    }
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
                  <span className="text-blue-600 font-medium">{item.id}</span>
                  <Badge
                    variant="secondary"
                    className="bg-gray-100 text-gray-700"
                  >
                    {item.type}
                  </Badge>
                </div>
                <h3 className="font-medium text-foreground mb-1">
                  {item.name}
                </h3>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>Usuário: {item.user}</p>
                  <p>Local: {item.location}</p>
                  <p>Última atualização: {item.lastUpdate}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getStatusColor(item.status)}>
                {item.status}
              </Badge>
              <div className="flex items-center gap-1 ml-2">
                <EquipmentDetailsModal equipment={item} />
                <EditEquipmentForm
                  equipment={item}
                  onSuccess={onRefresh}
                  trigger={
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  }
                />
                <DeleteEquipmentDialog
                  equipment={item}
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
    </div>
  );
}
