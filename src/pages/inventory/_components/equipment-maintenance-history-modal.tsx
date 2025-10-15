"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEquipmentMaintenances } from "@/hooks/use-equipment-maintenance";
import { useUsuarios } from "@/hooks/use-usuarios";
import { Usuario } from "@/lib/api";
import { DollarSign, History } from "lucide-react";

interface EquipmentMaintenanceHistoryModalProps {
  equipmentId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EquipmentMaintenanceHistoryModal({
  equipmentId,
  open,
  onOpenChange,
}: EquipmentMaintenanceHistoryModalProps) {
  const { data: maintenances = [], isLoading } =
    useEquipmentMaintenances(equipmentId);
  const { data: usuarios = [] } = useUsuarios();

  const getTecnicoNome = (id?: number, fallback?: Usuario) => {
    if (fallback?.nome) return fallback.nome;
    if (!id) return undefined;
    const usuario = usuarios.find((u: Usuario) => u.id === id);
    return usuario?.nome;
  };

  const ordered = [...maintenances].sort((a, b) => {
    const da = new Date(a.data_inicio).getTime();
    const db = new Date(b.data_inicio).getTime();
    return db - da;
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-blue-600" />
              Histórico de Manutenções
            </div>
          </DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Carregando...</p>
        ) : (
          <>
            <ScrollArea className="max-h-[420px] pr-4">
              <div className="space-y-3">
                {ordered.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Nenhuma manutenção registrada.
                  </p>
                ) : (
                  ordered.map((m) => (
                    <div
                      key={m.id}
                      className="border rounded-md p-3 flex flex-col gap-1"
                    >
                      <div className="flex justify-between gap-2">
                        <span className="text-sm text-muted-foreground font-medium">
                          Data:
                          {new Date(m.data_inicio).toLocaleString("pt-BR")}
                        </span>
                        <span className="text-sm font-medium">{m.tipo}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-sm text-muted-foreground font-medium">
                          Técnico:
                        </span>{" "}
                        {getTecnicoNome(
                          m.tecnico_responsavel_id,
                          m.tecnico_responsavel
                        ) ?? "Não informado"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
            <div className="border-t pt-4 mt-4">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-gray-400" />
                  <span className="font-medium">Total de manutenções:</span>
                  <span className="text-gray-600">{maintenances.length}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-gray-400" />
                  <span className="font-medium">Custo total:</span>
                  <span className="text-green-600 font-semibold">R$ {}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
