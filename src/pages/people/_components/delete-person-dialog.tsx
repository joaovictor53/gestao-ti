import { useState } from "react";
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
import { useDeletePessoa } from "@/hooks/use-people";
import { Trash, Trash2 } from "lucide-react";
interface DeletePersonDialogProps {
  user: { id: number; nome: string | null };
  onSuccess?: (id: number) => void;
}

export function DeletePersonDialog({
  user,
  onSuccess,
}: DeletePersonDialogProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { mutateAsync, isPending } = useDeletePessoa();

  const handleConfirm = async () => {
    setError(null);
    try {
      await mutateAsync(user.id);
      setOpen(false);
      if (onSuccess) onSuccess(user.id);
    } catch (e: any) {
      const message = e?.message || "Falha ao excluir. Tente novamente.";
      setError(message);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm">
          <Trash2 className="h-4 w-4" />
          Excluir
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir pessoa</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir{" "}
            <span className="font-semibold">
              {user?.nome ?? `ID ${user?.id}`}
            </span>
            ?<br />
            Esta ação não pode ser desfeita.
            {error && (
              <div className="mt-2 text-sm text-destructive">{error}</div>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            className="bg-red-600 hover:bg-red-700"
          >
            Excluir Usuário
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
