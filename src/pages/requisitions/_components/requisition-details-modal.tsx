import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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
} from '@/components/ui/alert-dialog';
import { 
  CheckCircle, 
  XCircle, 
  Package, 
  User, 
  Calendar, 
  FileText,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { almoxarifadoService, type Requisicao } from '@/services/almoxarifadoService';

interface RequisitionDetailsModalProps {
  requisition: Requisicao;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showActions?: boolean;
}

export const RequisitionDetailsModal: React.FC<RequisitionDetailsModalProps> = ({
  requisition,
  open,
  onOpenChange,
  showActions = false
}) => {
  const { toast } = useToast();
  const { user, hasPermission } = useAuth();
  const [loading, setLoading] = useState(false);
  const [observacoesRejeicao, setObservacoesRejeicao] = useState('');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDENTE':
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <Clock className="h-3 w-3 mr-1" />
            Pendente
          </Badge>
        );
      case 'APROVADA':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Aprovada
          </Badge>
        );
      case 'REJEITADA':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Rejeitada
          </Badge>
        );
      case 'ATENDIDA':
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <Package className="h-3 w-3 mr-1" />
            Atendida
          </Badge>
        );
      case 'CONCLUIDA':
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <Package className="h-3 w-3 mr-1" />
            Concluída
          </Badge>
        );
      case 'CANCELADA':
        return (
          <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
            <XCircle className="h-3 w-3 mr-1" />
            Cancelada
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleApprove = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      await almoxarifadoService.approveRequisicao(requisition.id, user.id);
      toast({
        title: 'Sucesso',
        description: 'Requisição aprovada com sucesso',
      });
      try { window.dispatchEvent(new Event('requisicoes:atualizar')); } catch {}
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Erro',
        description: `Erro ao aprovar requisição${error instanceof Error ? `: ${error.message}` : ''}`,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      await almoxarifadoService.rejectRequisicao(
        requisition.id,
        user.id,
        observacoesRejeicao.trim() || undefined
      );
      toast({
        title: 'Sucesso',
        description: 'Requisição rejeitada',
      });
      try { window.dispatchEvent(new Event('requisicoes:atualizar')); } catch {}
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Erro',
        description: `Erro ao rejeitar requisição${error instanceof Error ? `: ${error.message}` : ''}`,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFulfill = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      await almoxarifadoService.fulfillRequisicao(requisition.id, user.id);
      toast({
        title: 'Sucesso',
        description: 'Requisição atendida com sucesso',
      });
      try { window.dispatchEvent(new Event('requisicoes:atualizar')); } catch {}
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Erro',
        description: `Erro ao atender requisição${error instanceof Error ? `: ${error.message}` : ''}`,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      await almoxarifadoService.cancelRequisicao(requisition.id, user.id);
      toast({
        title: 'Sucesso',
        description: 'Requisição cancelada',
      });
      try { window.dispatchEvent(new Event('requisicoes:atualizar')); } catch {}
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Erro',
        description: `Erro ao cancelar requisição${error instanceof Error ? `: ${error.message}` : ''}`,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const canApprove = showActions && requisition.status === 'PENDENTE' && hasPermission('requisicoes.aprovar');
  const canReject = showActions && requisition.status === 'PENDENTE' && hasPermission('requisicoes.rejeitar');
  const canFulfill = showActions && requisition.status === 'APROVADA' && hasPermission('requisicoes.atender');
  const canCancel = requisition.status === 'PENDENTE' && (requisition.solicitante_id === user?.id || hasPermission('requisicoes.cancelar'));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Requisição #{requisition.id}</DialogTitle>
            {getStatusBadge(requisition.status)}
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Informações Gerais */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">Solicitante</Label>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>{requisition.solicitante?.nome || 'N/A'}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">Data de Criação</Label>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>
                  {format(new Date(requisition.criadoEm), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                </span>
              </div>
            </div>
          </div>

          {/* Observações */}
          {requisition.justificativa && (
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">Justificativa</Label>
              <div className="flex items-start gap-2 p-3 bg-muted rounded-lg">
                <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                <span className="text-sm">{requisition.justificativa}</span>
              </div>
            </div>
          )}

          {/* Itens da Requisição */}
          <div className="space-y-4">
            <Label className="text-sm font-medium text-muted-foreground">
              Itens Solicitados ({requisition.itens?.length || 0})
            </Label>
            
            <div className="space-y-3">
              {requisition.itens?.map((item, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium">{item.material?.nome || 'Material não encontrado'}</div>
                      <div className="text-sm text-muted-foreground">
                        {item.material?.codigo_interno} • {item.material?.unidade_medida}
                      </div>
                      {item.material && item.quantidade_solicitada > item.material.quantidade_atual && (
                        <div className="flex items-center gap-1 text-red-600 text-sm mt-1">
                          <AlertTriangle className="h-4 w-4" />
                          Estoque insuficiente (disponível: {item.material.quantidade_atual})
                        </div>
                      )}
                    </div>
                    
                    <div className="text-right">
                      <div className="font-medium">Qtd: {item.quantidade_solicitada}</div>
                      {item.material && (
                        <div className="text-sm text-muted-foreground">
                          Estoque: {item.material.quantidade_atual}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )) || (
                <div className="text-center py-4 text-muted-foreground">
                  Nenhum item encontrado
                </div>
              )}
            </div>
          </div>

          {/* Histórico de Ações */}
          {(requisition.aprovadoEm || requisition.rejeitadoEm || requisition.atendidoEm) && (
            <div className="space-y-4">
              <Label className="text-sm font-medium text-muted-foreground">Histórico</Label>
              <div className="space-y-2">
                {requisition.aprovadoEm && (
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>
                      Aprovada em {format(new Date(requisition.aprovadoEm), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                      {requisition.aprovadoPor && ` por ${requisition.aprovadoPor.nome}`}
                    </span>
                  </div>
                )}
                
                {requisition.rejeitadoEm && (
                  <div className="flex items-center gap-2 text-sm">
                    <XCircle className="h-4 w-4 text-red-600" />
                    <span>
                      Rejeitada em {format(new Date(requisition.rejeitadoEm), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                      {requisition.rejeitadoPor && ` por ${requisition.rejeitadoPor.nome}`}
                    </span>
                  </div>
                )}
                
                {requisition.atendidoEm && (
                  <div className="flex items-center gap-2 text-sm">
                    <Package className="h-4 w-4 text-blue-600" />
                    <span>
                      Atendida em {format(new Date(requisition.atendidoEm), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                      {requisition.atendidoPor && ` por ${requisition.atendidoPor.nome}`}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-between">
          <div className="flex gap-2">
            {canCancel && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" disabled={loading}>
                    Cancelar Requisição
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancelar Requisição</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja cancelar esta requisição? Esta ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Não</AlertDialogCancel>
                    <AlertDialogAction onClick={handleCancel}>
                      Sim, cancelar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>

          <div className="flex gap-2">
            {canReject && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" disabled={loading}>
                    <XCircle className="h-4 w-4 mr-2" />
                    Rejeitar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Rejeitar Requisição</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja rejeitar esta requisição?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-2">
                    <Label htmlFor="observacoes-rejeicao">Motivo da rejeição (opcional)</Label>
                    <Textarea
                      id="observacoes-rejeicao"
                      placeholder="Descreva o motivo da rejeição..."
                      value={observacoesRejeicao}
                      onChange={(e) => setObservacoesRejeicao(e.target.value)}
                    />
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleReject}>
                      Rejeitar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {canApprove && (
              <Button onClick={handleApprove} disabled={loading}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Aprovar
              </Button>
            )}

            {canFulfill && (
              <Button onClick={handleFulfill} disabled={loading}>
                <Package className="h-4 w-4 mr-2" />
                Atender
              </Button>
            )}

            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Fechar
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};