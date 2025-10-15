import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Calendar, User, Eye, Pin, Edit, Trash2 } from "lucide-react";
import { Notice } from "../Avisos";
import { useAuth } from "@/contexts/AuthContext";
import { useDeleteAviso } from "@/hooks/use-avisos";
import { useState } from "react";
import { EditNoticeModal } from "./edit-notice-modal";

interface NoticeDetailsModalProps {
  notice: Notice | null;
  onClose: () => void;
}

export function NoticeDetailsModal({
  notice,
  onClose,
}: NoticeDetailsModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { user, canEditNotices, canDeleteNotices, canManageAllNotices } = useAuth();
  const deleteAvisoMutation = useDeleteAviso();

  if (!notice) return null;

  // Verificar se o usuário pode editar este aviso
  const canEditThisNotice = canManageAllNotices() || 
    (canEditNotices() && user?.nome === notice.autor);

  // Verificar se o usuário pode excluir este aviso
  const canDeleteThisNotice = canManageAllNotices() || 
    (canDeleteNotices() && user?.nome === notice.autor);

  const handleDelete = async () => {
    if (!canDeleteThisNotice) return;
    
    setIsDeleting(true);
    try {
      await deleteAvisoMutation.mutateAsync(notice.id);
      onClose();
    } catch (error) {
      console.error("Erro ao excluir aviso:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getPriorityColor = (prioridade: Notice["prioridade"]) => {
    switch (prioridade) {
      case "urgente":
        return "bg-red-100 text-red-800";
      case "alta":
        return "bg-destructive/10 text-destructive";
      case "media":
        return "bg-warning/10 text-warning";
      case "baixa":
        return "bg-muted text-muted-foreground";
    }
  };

  const getPriorityLabel = (prioridade: Notice["prioridade"]) => {
    switch (prioridade) {
      case "urgente":
        return "Urgente";
      case "alta":
        return "Alta";
      case "media":
        return "Média";
      case "baixa":
        return "Baixa";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Dialog open={!!notice} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {notice.fixado && <Pin className="h-5 w-5 text-primary" />}
                <DialogTitle className="text-2xl">{notice.titulo}</DialogTitle>
              </div>
            </div>
            <Badge className={getPriorityColor(notice.prioridade)}>
              {getPriorityLabel(notice.prioridade)}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Metadata */}
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>{notice.autor}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(notice.criadoEm)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              <span>{notice.visualizacoes} visualizações</span>
            </div>
          </div>

          <Separator />

          {/* Content */}
          <div className="prose prose-sm max-w-none">
            <p className="text-foreground whitespace-pre-wrap">
              {notice.conteudo}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        {(canEditThisNotice || canDeleteThisNotice) && (
          <DialogFooter className="flex gap-2">
            {canEditThisNotice && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setIsEditModalOpen(true)}
              >
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </Button>
            )}
            {canDeleteThisNotice && (
              <Button 
                variant="destructive" 
                size="sm"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {isDeleting ? "Excluindo..." : "Excluir"}
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>

      {/* Modal de Edição */}
      <EditNoticeModal
        notice={notice}
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
      />
    </Dialog>
  );
}
