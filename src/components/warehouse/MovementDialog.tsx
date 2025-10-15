import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Material {
  id: number;
  nome: string;
  categoria: string;
  unidade_medida: string;
  quantidade_atual: number;
  quantidade_minima: number;
}

interface MovementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  material: Material | null;
  type: 'entrada' | 'saida';
  onSubmit: (data: MovementData) => Promise<void>;
}

interface MovementData {
  material_id: number;
  tipo_movimentacao: 'entrada' | 'saida';
  quantidade: number;
  motivo: string;
  observacoes?: string;
}

const motivosEntrada = [
  'Compra',
  'Doação',
  'Transferência',
  'Devolução',
  'Ajuste de Inventário',
  'Outros'
];

const motivosSaida = [
  'Consumo',
  'Transferência',
  'Descarte',
  'Perda',
  'Ajuste de Inventário',
  'Outros'
];

export function MovementDialog({
  open,
  onOpenChange,
  material,
  type,
  onSubmit
}: MovementDialogProps) {
  const [quantidade, setQuantidade] = useState('');
  const [motivo, setMotivo] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const motivos = type === 'entrada' ? motivosEntrada : motivosSaida;
  const icon = type === 'entrada' ? TrendingUp : TrendingDown;
  const IconComponent = icon;
  const title = type === 'entrada' ? 'Entrada de Material' : 'Saída de Material';
  const description = type === 'entrada' 
    ? 'Registrar entrada de material no estoque'
    : 'Registrar saída de material do estoque';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!material || !quantidade || !motivo) {
      toast({
        title: 'Erro',
        description: 'Preencha todos os campos obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    const quantidadeNum = parseFloat(quantidade);
    if (isNaN(quantidadeNum) || quantidadeNum <= 0) {
      toast({
        title: 'Erro',
        description: 'Quantidade deve ser um número positivo.',
        variant: 'destructive',
      });
      return;
    }

    if (type === 'saida' && quantidadeNum > material.quantidade_atual) {
      toast({
        title: 'Erro',
        description: 'Quantidade de saída não pode ser maior que o estoque atual.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        material_id: material.id,
        tipo_movimentacao: type,
        quantidade: quantidadeNum,
        motivo,
        observacoes: observacoes || undefined,
      });
      
      // Reset form
      setQuantidade('');
      setMotivo('');
      setObservacoes('');
      onOpenChange(false);
      
      toast({
        title: 'Sucesso',
        description: `${type === 'entrada' ? 'Entrada' : 'Saída'} registrada com sucesso.`,
      });
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Erro ao registrar movimentação. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isSubmitting) {
      onOpenChange(newOpen);
      if (!newOpen) {
        // Reset form when closing
        setQuantidade('');
        setMotivo('');
        setObservacoes('');
      }
    }
  };

  const novaQuantidade = material ? (
    type === 'entrada' 
      ? material.quantidade_atual + (parseFloat(quantidade) || 0)
      : material.quantidade_atual - (parseFloat(quantidade) || 0)
  ) : 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconComponent className={`h-5 w-5 ${
              type === 'entrada' ? 'text-green-600' : 'text-red-600'
            }`} />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {material && (
          <div className="space-y-4">
            {/* Informações do Material */}
            <div className="p-4 bg-muted/50 rounded-lg space-y-2">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{material.nome}</span>
                <Badge variant="outline">{material.categoria}</Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                Estoque atual: <span className="font-medium">
                  {material.quantidade_atual} {material.unidade_medida}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Quantidade */}
              <div className="space-y-2">
                <Label htmlFor="quantidade">Quantidade *</Label>
                <div className="flex gap-2">
                  <Input
                    id="quantidade"
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={type === 'saida' ? material.quantidade_atual : undefined}
                    value={quantidade}
                    onChange={(e) => setQuantidade(e.target.value)}
                    placeholder="0.00"
                    required
                  />
                  <div className="flex items-center px-3 bg-muted rounded-md text-sm text-muted-foreground">
                    {material.unidade_medida}
                  </div>
                </div>
                {quantidade && (
                  <div className="text-sm text-muted-foreground">
                    Novo estoque: <span className={`font-medium ${
                      novaQuantidade < 0 ? 'text-red-600' :
                      novaQuantidade <= material.quantidade_minima ? 'text-orange-600' :
                      'text-green-600'
                    }`}>
                      {novaQuantidade.toFixed(2)} {material.unidade_medida}
                    </span>
                  </div>
                )}
              </div>

              {/* Motivo */}
              <div className="space-y-2">
                <Label htmlFor="motivo">Motivo *</Label>
                <Select value={motivo} onValueChange={setMotivo} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o motivo" />
                  </SelectTrigger>
                  <SelectContent>
                    {motivos.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Observações */}
              <div className="space-y-2">
                <Label htmlFor="observacoes">Observações</Label>
                <Textarea
                  id="observacoes"
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Informações adicionais sobre a movimentação..."
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={type === 'entrada' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
                >
                  {isSubmitting ? 'Registrando...' : `Registrar ${type === 'entrada' ? 'Entrada' : 'Saída'}`}
                </Button>
              </DialogFooter>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}