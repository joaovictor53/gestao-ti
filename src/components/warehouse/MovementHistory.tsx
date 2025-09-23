import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TrendingUp, TrendingDown, Clock, User } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Movimentacao {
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

interface MovementHistoryProps {
  movimentacoes: Movimentacao[];
  loading?: boolean;
  showMaterial?: boolean;
  title?: string;
  maxHeight?: string;
}

export function MovementHistory({
  movimentacoes,
  loading = false,
  showMaterial = false,
  title = 'Histórico de Movimentações',
  maxHeight = '400px'
}: MovementHistoryProps) {
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy HH:mm', { locale: ptBR });
    } catch {
      return dateString;
    }
  };

  const getMovementIcon = (tipo: 'entrada' | 'saida') => {
    return tipo === 'entrada' ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-600" />
    );
  };

  const getMovementBadge = (tipo: 'entrada' | 'saida') => {
    return (
      <Badge 
        variant={tipo === 'entrada' ? 'default' : 'secondary'}
        className={tipo === 'entrada' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-red-100 text-red-800 hover:bg-red-200'}
      >
        {tipo === 'entrada' ? 'Entrada' : 'Saída'}
      </Badge>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (movimentacoes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Nenhuma movimentação encontrada</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          {title}
          <Badge variant="outline" className="ml-auto">
            {movimentacoes.length} {movimentacoes.length === 1 ? 'registro' : 'registros'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea style={{ maxHeight }}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Tipo</TableHead>
                {showMaterial && <TableHead>Material</TableHead>}
                <TableHead>Quantidade</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Data/Hora</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movimentacoes.map((movimentacao) => (
                <TableRow key={movimentacao.id} className="hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getMovementIcon(movimentacao.tipo_movimentacao)}
                      {getMovementBadge(movimentacao.tipo_movimentacao)}
                    </div>
                  </TableCell>
                  {showMaterial && (
                    <TableCell>
                      <div className="font-medium">
                        {movimentacao.material_nome || 'N/A'}
                      </div>
                    </TableCell>
                  )}
                  <TableCell>
                    <div className="font-medium">
                      {movimentacao.quantidade.toFixed(2)}
                      <span className="text-sm text-muted-foreground ml-1">
                        {movimentacao.unidade_medida || ''}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[200px]">
                      <div className="font-medium">{movimentacao.motivo}</div>
                      {movimentacao.observacoes && (
                        <div className="text-sm text-muted-foreground mt-1 truncate" title={movimentacao.observacoes}>
                          {movimentacao.observacoes}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {formatDate(movimentacao.data_movimentacao)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <User className="h-3 w-3" />
                      {movimentacao.usuario_nome || 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell>
                    {movimentacao.observacoes && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full" title="Possui observações" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

// Componente simplificado para exibir movimentações recentes
export function RecentMovements({ movimentacoes, loading }: { movimentacoes: Movimentacao[], loading?: boolean }) {
  const recentMovements = movimentacoes.slice(0, 5);
  
  return (
    <MovementHistory
      movimentacoes={recentMovements}
      loading={loading}
      showMaterial={true}
      title="Movimentações Recentes"
      maxHeight="300px"
    />
  );
}

// Componente para estatísticas de movimentações
export function MovementStats({ movimentacoes }: { movimentacoes: Movimentacao[] }) {
  const entradas = movimentacoes.filter(m => m.tipo_movimentacao === 'entrada');
  const saidas = movimentacoes.filter(m => m.tipo_movimentacao === 'saida');
  
  const totalEntradas = entradas.reduce((sum, m) => sum + m.quantidade, 0);
  const totalSaidas = saidas.reduce((sum, m) => sum + m.quantidade, 0);
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total de Entradas</p>
              <p className="text-2xl font-bold text-green-600">{entradas.length}</p>
              <p className="text-sm text-muted-foreground">Quantidade: {totalEntradas.toFixed(2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5 text-red-600" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total de Saídas</p>
              <p className="text-2xl font-bold text-red-600">{saidas.length}</p>
              <p className="text-sm text-muted-foreground">Quantidade: {totalSaidas.toFixed(2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Saldo Líquido</p>
              <p className={`text-2xl font-bold ${
                totalEntradas - totalSaidas >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {(totalEntradas - totalSaidas).toFixed(2)}
              </p>
              <p className="text-sm text-muted-foreground">Entradas - Saídas</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}