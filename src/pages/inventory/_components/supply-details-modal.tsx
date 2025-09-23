"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Eye, Package, DollarSign, MapPin, Calendar, Truck, AlertTriangle } from "lucide-react"
import type { Supply } from "@/lib/data"
import { EditSupplyForm } from "./edit-supply-form"
import { DeleteSupplyDialog } from "./delete-supply-dialog"
import { StockUpdateDialog } from "./stock-update-dialog"

interface SupplyDetailsModalProps {
  supply: Supply
  onUpdate?: () => void
}

export function SupplyDetailsModal({ supply, onUpdate }: SupplyDetailsModalProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Disponível":
        return "bg-green-100 text-green-800 hover:bg-green-100"
      case "Baixo Estoque":
        return "bg-orange-100 text-orange-800 hover:bg-orange-100"
      case "Esgotado":
        return "bg-red-100 text-red-800 hover:bg-red-100"
      case "Descontinuado":
        return "bg-gray-100 text-gray-800 hover:bg-gray-100"
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100"
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Toner":
        return "bg-purple-100 text-purple-800"
      case "Cartucho":
        return "bg-blue-100 text-blue-800"
      case "Papel":
        return "bg-green-100 text-green-800"
      case "Cabo":
        return "bg-yellow-100 text-yellow-800"
      case "Acessório":
        return "bg-pink-100 text-pink-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStockPercentage = () => {
    return Math.round((supply.currentStock / supply.maxStock) * 100)
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Eye className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {supply.name}
            <Badge className={getStatusColor(supply.status)}>{supply.status}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">Estoque Atual</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">{supply.currentStock}</p>
                <p className="text-xs text-gray-500">de {supply.maxStock} máximo</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">Valor Total</span>
                </div>
                <p className="text-2xl font-bold text-green-600">
                  R$ {(supply.currentStock * supply.unitPrice).toFixed(2)}
                </p>
                <p className="text-xs text-gray-500">R$ {supply.unitPrice.toFixed(2)} por unidade</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-medium">Nível do Estoque</span>
                </div>
                <p className="text-2xl font-bold text-orange-600">{getStockPercentage()}%</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className={`h-2 rounded-full ${
                      getStockPercentage() > 50
                        ? "bg-green-500"
                        : getStockPercentage() > 20
                          ? "bg-orange-500"
                          : "bg-red-500"
                    }`}
                    style={{ width: `${Math.min(getStockPercentage(), 100)}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5" />
                Informações do Suprimento
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-1">ID</h4>
                  <p className="text-gray-700">{supply.id}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Categoria</h4>
                  <Badge className={getCategoryColor(supply.category)}>{supply.category}</Badge>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Marca</h4>
                  <p className="text-gray-700">{supply.brand}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Modelo</h4>
                  <p className="text-gray-700">{supply.model}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Estoque Mínimo</h4>
                  <p className="text-gray-700">{supply.minStock} unidades</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Estoque Máximo</h4>
                  <p className="text-gray-700">{supply.maxStock} unidades</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Truck className="h-4 w-4" />
                    Fornecedor
                  </h4>
                  <p className="text-gray-700">{supply.supplier}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    Localização
                  </h4>
                  <p className="text-gray-700">{supply.location}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Último Reabastecimento
                  </h4>
                  <p className="text-gray-700">{supply.lastRestocked}</p>
                </div>
                {supply.expirationDate && (
                  <div>
                    <h4 className="font-medium mb-1">Data de Validade</h4>
                    <p className="text-gray-700">{supply.expirationDate}</p>
                  </div>
                )}
              </div>

              <div className="mt-4">
                <h4 className="font-medium mb-2">Compatibilidade</h4>
                <div className="flex flex-wrap gap-2">
                  {supply.compatibility.map((item, index) => (
                    <Badge key={index} variant="secondary" className="bg-blue-50 text-blue-700">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>

              {supply.notes && (
                <div className="mt-4">
                  <h4 className="font-medium mb-1">Observações</h4>
                  <p className="text-gray-700">{supply.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <StockUpdateDialog supply={supply} onSuccess={onUpdate} />
            <EditSupplyForm supply={supply} onSuccess={onUpdate} />
            <DeleteSupplyDialog supply={supply} onSuccess={onUpdate} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
