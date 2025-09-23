"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, Edit, Trash2, AlertTriangle } from "lucide-react";
import type { Supply } from "@/lib/data";
import { SupplyDetailsModal } from "./supply-details-modal";
import { EditSupplyForm } from "./edit-supply-form";
import { DeleteSupplyDialog } from "./delete-supply-dialog";
import { StockUpdateDialog } from "./stock-update-dialog";

interface SuppliesListProps {
  supplies: Supply[]
  onRefresh?: () => void
}

export function SuppliesList({ supplies, onRefresh }: SuppliesListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Disponível":
        return "bg-green-100 text-green-800 hover:bg-green-100";
      case "Baixo Estoque":
        return "bg-orange-100 text-orange-800 hover:bg-orange-100";
      case "Esgotado":
        return "bg-red-100 text-red-800 hover:bg-red-100";
      case "Descontinuado":
        return "bg-gray-100 text-gray-800 hover:bg-gray-100";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Toner":
        return "bg-purple-100 text-purple-800";
      case "Cartucho":
        return "bg-blue-100 text-blue-800";
      case "Papel":
        return "bg-green-100 text-green-800";
      case "Cabo":
        return "bg-yellow-100 text-yellow-800";
      case "Acessório":
        return "bg-pink-100 text-pink-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-4">
      {supplies.map((supply) => (
        <div
          key={supply.id}
          className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-green-50 rounded-lg">
                <Package className="h-6 w-6 text-green-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-green-600 font-medium">
                    {supply.id}
                  </span>
                  <Badge className={getCategoryColor(supply.category)}>
                    {supply.category}
                  </Badge>
                  {supply.currentStock <= supply.minStock && (
                    <div className="flex items-center gap-1 text-orange-600">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-xs font-medium">Baixo Estoque</span>
                    </div>
                  )}
                </div>
                <h3 className="font-medium text-foreground mb-1">
                  {supply.name}
                </h3>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>
                    Estoque:{" "}
                    <span className="font-medium">{supply.currentStock}</span> /{" "}
                    {supply.maxStock} unidades
                  </p>
                  <p>Localização: {supply.location}</p>
                  <p>Preço: R$ {supply.unitPrice.toFixed(2)} por unidade</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right mr-2">
                <p className="text-sm font-medium text-foreground">
                  R$ {(supply.currentStock * supply.unitPrice).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">Valor total</p>
              </div>
              <Badge className={getStatusColor(supply.status)}>
                {supply.status}
              </Badge>
              <div className="flex items-center gap-1 ml-2">
                <SupplyDetailsModal supply={supply} />
                <StockUpdateDialog
                  supply={supply}
                  trigger={
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      <Package className="h-4 w-4" />
                    </Button>
                  }
                />
                <EditSupplyForm
                  supply={supply}
                  onSuccess={onRefresh}
                  trigger={
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  }
                />
                <DeleteSupplyDialog
                  supply={supply}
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
