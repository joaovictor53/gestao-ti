export { StockCard } from './StockCard';
export { MovementDialog } from './MovementDialog';
export { MovementHistory, RecentMovements, MovementStats } from './MovementHistory';

// Types
export interface Material {
  id: number;
  nome: string;
  categoria: string;
  unidade_medida: string;
  quantidade_atual: number;
  quantidade_minima: number;
  preco_unitario?: number;
  localizacao?: string;
  data_ultima_movimentacao?: string;
}

export interface Movimentacao {
  id: number;
  tipo_movimentacao: 'entrada' | 'saida';
  quantidade: number;
  motivo: string;
  observacoes?: string;
  data_movimentacao: string;
  usuario_nome?: string;
  material_nome?: string;
  unidade_medida?: string;
}

export interface MovementData {
  material_id: number;
  tipo_movimentacao: 'entrada' | 'saida';
  quantidade: number;
  motivo: string;
  observacoes?: string;
}