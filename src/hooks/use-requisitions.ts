import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { almoxarifadoService, type Requisicao, type RequisicaoCreate } from '@/services/almoxarifadoService';

export const useRequisitions = () => {
  const [requisitions, setRequisitions] = useState<Requisicao[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadRequisitions = async (filter?: {
    status?: string;
    userId?: number;
  }) => {
    setLoading(true);
    setError(null);
    
    try {
      // Ajuste: o serviço espera (status?: string, departamento_id?: number)
      const data = await almoxarifadoService.getRequisicoes(filter?.status);
      setRequisitions(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar requisições';
      setError(errorMessage);
      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const createRequisition = async (data: RequisicaoCreate) => {
    setLoading(true);
    setError(null);
    
    try {
      const newRequisition = await almoxarifadoService.createRequisicao(data);
      setRequisitions(prev => [newRequisition, ...prev]);
      toast({
        title: 'Sucesso',
        description: 'Requisição criada com sucesso',
      });
      return newRequisition;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar requisição';
      setError(errorMessage);
      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const approveRequisition = async (id: number, userId: number) => {
    setLoading(true);
    setError(null);
    
    try {
      await almoxarifadoService.approveRequisicao(id, userId);
      await loadRequisitions(); // Recarregar lista
      toast({
        title: 'Sucesso',
        description: 'Requisição aprovada com sucesso',
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao aprovar requisição';
      setError(errorMessage);
      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const rejectRequisition = async (id: number, userId: number, observacoes?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      await almoxarifadoService.rejectRequisicao(id, userId, observacoes);
      await loadRequisitions(); // Recarregar lista
      toast({
        title: 'Sucesso',
        description: 'Requisição rejeitada',
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao rejeitar requisição';
      setError(errorMessage);
      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fulfillRequisition = async (id: number, userId: number) => {
    setLoading(true);
    setError(null);
    
    try {
      await almoxarifadoService.fulfillRequisicao(id, userId);
      await loadRequisitions(); // Recarregar lista
      toast({
        title: 'Sucesso',
        description: 'Requisição atendida com sucesso',
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atender requisição';
      setError(errorMessage);
      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const cancelRequisition = async (id: number, userId: number) => {
    setLoading(true);
    setError(null);
    
    try {
      await almoxarifadoService.cancelRequisicao(id, userId);
      await loadRequisitions(); // Recarregar lista
      toast({
        title: 'Sucesso',
        description: 'Requisição cancelada',
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao cancelar requisição';
      setError(errorMessage);
      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Carregar requisições na inicialização
  useEffect(() => {
    loadRequisitions();
  }, []);

  return {
    requisitions,
    loading,
    error,
    loadRequisitions,
    createRequisition,
    approveRequisition,
    rejectRequisition,
    fulfillRequisition,
    cancelRequisition,
  };
};