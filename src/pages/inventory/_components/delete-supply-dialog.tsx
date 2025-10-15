"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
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
} from "@/components/ui/alert-dialog"
import { Trash2 } from "lucide-react"
import type { Supply } from "@/lib/data"
import { useSupplyActions } from "@/actions/supply-actions"
import { useToast } from "@/hooks/use-toast"

interface DeleteSupplyDialogProps {
  supply: Supply
  onSuccess?: () => void
  trigger?: React.ReactNode
}

export function DeleteSupplyDialog({ supply, onSuccess, trigger }: DeleteSupplyDialogProps) {
  const { deleteSupply } = useSupplyActions()
  const { toast } = useToast()

  const handleDelete = async () => {
    try {
      await deleteSupply(supply.id)
      toast({
        title: 'Suprimento excluído',
        description: `"${supply.name}" (ID ${supply.id}) foi excluído com sucesso.`,
      })
      onSuccess?.()
    } catch (error: any) {
      toast({
        title: 'Erro ao excluir suprimento',
        description: error?.message || 'Não foi possível excluir o suprimento. Tente novamente.',
        variant: 'destructive',
      })
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {trigger || (
          <Button variant="destructive">
            <Trash2 className="h-4 w-4 mr-2" />
            Excluir
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir o suprimento "{supply.name}" ({supply.id})? Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
            Excluir Suprimento
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
