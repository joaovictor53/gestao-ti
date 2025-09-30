"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Eye, User, Calendar, MapPin, Hash, Package } from "lucide-react"
import type { Equipment } from "@/lib/api"
import { EditEquipmentForm } from "./edit-equipment-form"
import { DeleteEquipmentDialog } from "./delete-equipment-dialog"

interface EquipmentDetailsModalProps {
  equipment: Equipment
  onUpdate?: () => void
}

export function EquipmentDetailsModal({ equipment, onUpdate }: EquipmentDetailsModalProps) {
  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case "ATIVO":
        return "bg-green-100 text-green-800 hover:bg-green-100"
      case "MANUTENCAO":
        return "bg-orange-100 text-orange-800 hover:bg-orange-100"
      case "INATIVO":
        return "bg-gray-100 text-gray-800 hover:bg-gray-100"
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100"
    }
  }

  // Evitar tela em branco caso o objeto não tenha sido carregado corretamente
  if (!equipment) {
    return null
  }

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
            <Badge className={getStatusColor(equipment?.status ?? "")}>{equipment?.status ?? "Sem status"}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5" />
                {equipment?.id ?? "-"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-1">Tipo</h4>
                  <p className="text-gray-700">{(equipment as any)?.tipo ?? "Não informado"}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Marca</h4>
                  <p className="text-gray-700">{(equipment as any)?.marca ?? (equipment as any)?.modelo?.marca?.nome ?? "Não informado"}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Modelo</h4>
                  <p className="text-gray-700">{typeof (equipment as any)?.modelo === "string" ? (equipment as any)?.modelo : (equipment as any)?.modelo?.nome ?? "Não informado"}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Hash className="h-4 w-4" />
                    Número de Série
                  </h4>
                  <p className="text-gray-700">{(equipment as any)?.numero_serie ?? "Não informado"}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <User className="h-4 w-4" />
                    Usuário Responsável
                  </h4>
                  <p className="text-gray-700">{(equipment as any)?.usuario_responsavel?.nome ?? "Não atribuído"}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    Localização
                  </h4>
                  <p className="text-gray-700">{(equipment as any)?.localizacao ?? "Não informado"}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1 flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Data de Aquisição
                  </h4>
                  <p className="text-gray-700">{(equipment as any)?.data_aquisicao ?? "Não informado"}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Última Atualização</h4>
                  <p className="text-gray-700">{(equipment as any)?.atualizadoEm ?? "Não informado"}</p>
                </div>
              </div>

              {(equipment as any)?.observacoes && (
                <div className="mt-4">
                  <h4 className="font-medium mb-1">Observações</h4>
                  <p className="text-gray-700">{(equipment as any)?.observacoes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <EditEquipmentForm equipment={equipment} onSuccess={onUpdate} />
            <DeleteEquipmentDialog equipment={equipment} onSuccess={onUpdate} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
