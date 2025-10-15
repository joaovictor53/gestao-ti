import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { almoxarifadoService, type Requisicao, type RequisicaoCreate } from '@/services/almoxarifadoService';

export const useRequisitions = (filter: 'material' | 'compras' | 'pendentes' | 'aprovadas' | 'todas', userId?: number) => {
  const [data, setData] = useState<Requisicao[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadRequisitions = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let apiData: Requisicao[] = [];

      switch (filter) {
        case 'material':
          apiData = await almoxarifadoService.getRequisicoesMaterial();
          break;
        case 'compras':
          apiData = await almoxarifadoService.getRequisicoesCompras();
          break;
        case 'pendentes':
          apiData = await almoxarifadoService.getRequisicoes('PENDENTE');
          break;
        case 'aprovadas':
          apiData = await almoxarifadoService.getRequisicoes('APROVADA');
          break;
        case 'todas':
          apiData = await almoxarifadoService.getRequisicoes();
          break;
        default:
          apiData = await almoxarifadoService.getRequisicoes();
      }

      setData(apiData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar requisições';
      setError(errorMessage);
      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createRequisition = async (payload: RequisicaoCreate) => {
    setIsLoading(true);
    setError(null);

    try {
      const newRequisition = await almoxarifadoService.criarRequisicao(payload);
      // Atualiza lista atual e tenta recarregar (caso filtros excluam o item, o recarregamento vai manter consistente)
      setData((prev) => [newRequisition, ...prev]);
      await loadRequisitions();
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
      setIsLoading(false);
    }
  };

  const approveRequisition = async (id: number, userIdParam: number) => {
    setIsLoading(true);
    setError(null);

    try {
      await almoxarifadoService.approveRequisicao(id, userIdParam);
      await loadRequisitions();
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
      setIsLoading(false);
    }
  };

  const rejectRequisition = async (id: number, userIdParam: number, observacoes?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      await almoxarifadoService.rejectRequisicao(id, userIdParam, observacoes);
      await loadRequisitions();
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
      setIsLoading(false);
    }
  };

  const fulfillRequisition = async (id: number, userIdParam: number) => {
    setIsLoading(true);
    setError(null);

    try {
      await almoxarifadoService.fulfillRequisicao(id, userIdParam);
      await loadRequisitions();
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
      setIsLoading(false);
    }
  };

  const cancelRequisition = async (id: number, userIdParam: number) => {
    setIsLoading(true);
    setError(null);

    try {
      await almoxarifadoService.cancelRequisicao(id, userIdParam);
      await loadRequisitions();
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
      setIsLoading(false);
    }
  };

  // Carregar requisições quando filtro/usuário mudarem
  useEffect(() => {
    loadRequisitions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, userId]);

  // Recarregar quando um evento global de atualização for emitido (ex: após criar requisição)
  useEffect(() => {
    const handler = () => {
      loadRequisitions();
    };
    window.addEventListener('requisicoes:atualizar', handler);
    return () => window.removeEventListener('requisicoes:atualizar', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, userId]);

  return {
    data,
    isLoading,
    error,
    reload: loadRequisitions,
    createRequisition,
    approveRequisition,
    rejectRequisition,
    fulfillRequisition,
    cancelRequisition,
  };
};