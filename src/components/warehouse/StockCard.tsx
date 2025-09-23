import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Package, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

interface Material {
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

interface StockCardProps {
  material: Material;
  onEdit?: (material: Material) => void;
  onAddStock?: (material: Material) => void;
  onRemoveStock?: (material: Material) => void;
  showActions?: boolean;
}

export function StockCard({ 
  material, 
  onEdit, 
  onAddStock, 
  onRemoveStock, 
  showActions = true 
}: StockCardProps) {
  const isLowStock = material.quantidade_atual <= material.quantidade_minima;
  const stockPercentage = material.quantidade_minima > 0 
    ? (material.quantidade_atual / material.quantidade_minima) * 100 
    : 100;

  const getStockStatus = () => {
    if (material.quantidade_atual === 0) return { label: 'Sem Estoque', variant: 'destructive' as const };
    if (isLowStock) return { label: 'Estoque Baixo', variant: 'secondary' as const };
    return { label: 'Em Estoque', variant: 'default' as const };
  };

  const stockStatus = getStockStatus();

  return (
    <Card className={`transition-all hover:shadow-md ${
      isLowStock ? 'border-orange-200 bg-orange-50/50' : ''
    } ${
      material.quantidade_atual === 0 ? 'border-red-200 bg-red-50/50' : ''
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">{material.nome}</CardTitle>
          </div>
          <Badge variant={stockStatus.variant}>
            {stockStatus.label}
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>Categoria: {material.categoria}</span>
          {material.localizacao && (
            <span>Local: {material.localizacao}</span>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Informações de Estoque */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm font-medium">Quantidade Atual</p>
            <p className="text-2xl font-bold flex items-center gap-1">
              {material.quantidade_atual}
              <span className="text-sm font-normal text-muted-foreground">
                {material.unidade_medida}
              </span>
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">Estoque Mínimo</p>
            <p className="text-lg font-semibold flex items-center gap-1">
              {material.quantidade_minima}
              <span className="text-sm font-normal text-muted-foreground">
                {material.unidade_medida}
              </span>
            </p>
          </div>
        </div>

        {/* Barra de Progresso do Estoque */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Nível do Estoque</span>
            <span>{Math.round(stockPercentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all ${
                stockPercentage <= 50 ? 'bg-red-500' :
                stockPercentage <= 100 ? 'bg-orange-500' : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(stockPercentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Informações Adicionais */}
        <div className="grid grid-cols-1 gap-2 text-sm">
          {material.preco_unitario && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Preço Unitário:</span>
              <span className="font-medium">
                R$ {material.preco_unitario.toFixed(2)}
              </span>
            </div>
          )}
          {material.data_ultima_movimentacao && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Última Movimentação:</span>
              <span className="font-medium">
                {new Date(material.data_ultima_movimentacao).toLocaleDateString('pt-BR')}
              </span>
            </div>
          )}
        </div>

        {/* Alertas */}
        {isLowStock && (
          <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <span className="text-sm text-orange-800">
              {material.quantidade_atual === 0 
                ? 'Material em falta! Necessário reposição urgente.'
                : 'Estoque baixo! Considere fazer reposição.'
              }
            </span>
          </div>
        )}

        {/* Ações */}
        {showActions && (
          <div className="flex gap-2 pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => onEdit?.(material)}
              className="flex-1"
            >
              Editar
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => onAddStock?.(material)}
              className="flex items-center gap-1"
            >
              <TrendingUp className="h-4 w-4" />
              Entrada
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => onRemoveStock?.(material)}
              className="flex items-center gap-1"
            >
              <TrendingDown className="h-4 w-4" />
              Saída
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}