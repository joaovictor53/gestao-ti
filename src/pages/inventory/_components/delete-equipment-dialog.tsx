"use client";

import type React from "react";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";
import type { Equipment } from "@/lib/api";
import { useDeleteEquipment } from "@/hooks/use-equipments"; // Importação do hook correto

interface DeleteEquipmentDialogProps {
  equipment: Equipment;
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

export function DeleteEquipmentDialog({
  equipment,
  onSuccess,
  trigger,
}: DeleteEquipmentDialogProps) {
  // Use o hook useDeleteEquipment para gerenciar a mutação
  const deleteMutation = useDeleteEquipment();

  const handleDelete = () => {
    // A função mutateAsync retorna uma Promise que podemos aguardar
    deleteMutation.mutate(equipment.id, {
      onSuccess: () => {
        // Ação de sucesso é chamada apenas após a requisição ser concluída
        onSuccess?.();
      },
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {trigger || (
          <Button variant="destructive" disabled={deleteMutation.isPending}>
            <Trash2 className="h-4 w-4 mr-2" />
            Excluir
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir o equipamento "{equipment.nome}" (
            {equipment.id})? Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            className="bg-red-600 hover:bg-red-700"
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Excluindo..." : "Excluir Equipamento"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
