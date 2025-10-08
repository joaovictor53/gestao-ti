import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ShoppingCart, DollarSign, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  almoxarifadoService,
  type RequisicaoComprasCreate,
} from "@/services/almoxarifadoService";
import { API_BASE_URL } from "@/config/api";

interface Departamento {
  id: number;
  nome: string;
}

interface CreatePurchaseRequisitionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const CreatePurchaseRequisitionForm: React.FC<
  CreatePurchaseRequisitionFormProps
> = ({ open, onOpenChange, onSuccess }) => {
  const { toast } = useToast();
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);

  // Campos do formulário
  const [departamentoId, setDepartamentoId] = useState<number | null>(null);
  const [justificativa, setJustificativa] = useState("");
  const [descricaoMateriais, setDescricaoMateriais] = useState("");
  const [justificativaCompra, setJustificativaCompra] = useState("");
  const [valorEstimado, setValorEstimado] = useState("");
  const [urgencia, setUrgencia] = useState<
    "BAIXA" | "NORMAL" | "ALTA" | "URGENTE"
  >("NORMAL");

  useEffect(() => {
    if (open) {
      fetchDepartamentos();
      resetForm();
    }
  }, [open]);

  const fetchDepartamentos = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/departamentos`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDepartamentos(data);
      } else {
        console.error(
          "Erro ao buscar departamentos:",
          response.status,
          response.statusText
        );
      }
    } catch (error) {
      console.error("Erro ao buscar departamentos:", error);
    }
  };

  const resetForm = () => {
    setDepartamentoId(null);
    setJustificativa("");
    setDescricaoMateriais("");
    setJustificativaCompra("");
    setValorEstimado("");
    setUrgencia("NORMAL");
  };

  const handleSubmit = async () => {
    if (!departamentoId) {
      toast({
        title: "Erro",
        description: "Selecione um departamento",
        variant: "destructive",
      });
      return;
    }

    if (descricaoMateriais.trim().length < 10) {
      toast({
        title: "Erro",
        description:
          "A descrição dos materiais/serviços deve ter pelo menos 10 caracteres",
        variant: "destructive",
      });
      return;
    }

    if (justificativaCompra.trim().length < 10) {
      toast({
        title: "Erro",
        description:
          "A justificativa da compra deve ter pelo menos 10 caracteres",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const requisicaoData: RequisicaoComprasCreate = {
        departamento_id: departamentoId,
        justificativa: justificativa.trim() || undefined,
        descricao_materiais: descricaoMateriais.trim(),
        justificativa_compra: justificativaCompra.trim(),
        valor_estimado: valorEstimado.trim() || undefined,
        urgencia,
      };

      await almoxarifadoService.criarRequisicaoCompras(requisicaoData);

      toast({
        title: "Sucesso",
        description: "Requisição de compras criada com sucesso!",
        variant: "success",
      });

      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      console.error("Erro ao criar requisição de compras:", error);
      toast({
        title: "Erro",
        description:
          error instanceof Error
            ? error.message
            : "Erro ao criar requisição de compras",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getUrgenciaColor = (urgencia: string) => {
    switch (urgencia) {
      case "BAIXA":
        return "text-green-600";
      case "NORMAL":
        return "text-blue-600";
      case "ALTA":
        return "text-orange-600";
      case "URGENTE":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Nova Requisição de Compras
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Departamento */}
          <div className="space-y-2">
            <Label htmlFor="departamento">Departamento *</Label>
            <Select
              value={departamentoId?.toString() || ""}
              onValueChange={(value) => setDepartamentoId(parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o departamento" />
              </SelectTrigger>
              <SelectContent>
                {departamentos.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id.toString()}>
                    {dept.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Descrição dos Materiais/Serviços */}
          <div className="space-y-2">
            <Label htmlFor="descricao_materiais">
              Descrição dos Materiais/Serviços *
            </Label>
            <Textarea
              id="descricao_materiais"
              placeholder="Descreva detalhadamente os materiais ou serviços que precisam ser adquiridos..."
              value={descricaoMateriais}
              onChange={(e) => setDescricaoMateriais(e.target.value)}
              rows={4}
              className="resize-none"
            />
            <p
              className={`${
                descricaoMateriais.trim().length < 10
                  ? "text-red-600"
                  : "text-muted-foreground"
              } text-xs`}
            >
              Mínimo 10 caracteres • Atual: {descricaoMateriais.trim().length}
            </p>
          </div>

          {/* Justificativa da Compra */}
          <div className="space-y-2">
            <Label htmlFor="justificativa_compra">
              Justificativa da Compra *
            </Label>
            <Textarea
              id="justificativa_compra"
              placeholder="Explique por que esta compra é necessária, como será utilizada, benefícios esperados..."
              value={justificativaCompra}
              onChange={(e) => setJustificativaCompra(e.target.value)}
              rows={3}
              className="resize-none"
            />
            <p
              className={`${
                justificativaCompra.trim().length < 10
                  ? "text-red-600"
                  : "text-muted-foreground"
              } text-xs`}
            >
              Mínimo 10 caracteres • Atual: {justificativaCompra.trim().length}
            </p>
            <div className="space-y-2">
              <Label htmlFor="justificativa_compra">
                Fazer Upload de Arquivo
              </Label>
              <Input
                id="upload_arquivo"
                type="file"
                accept=".pdf,.docx,.xlsx"
                className="w-full cursor-pointer"
              />
            </div>
          </div>

          {/* Valor Estimado e Urgência */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="valor_estimado">Valor Estimado</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="valor_estimado"
                  placeholder="R$ 0,00"
                  value={valorEstimado}
                  onChange={(e) => setValorEstimado(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="urgencia">Nível de Urgência</Label>
              <Select
                value={urgencia}
                onValueChange={(
                  value: "BAIXA" | "NORMAL" | "ALTA" | "URGENTE"
                ) => setUrgencia(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BAIXA">
                    <span className="text-green-600">Baixa</span>
                  </SelectItem>
                  <SelectItem value="NORMAL">
                    <span className="text-blue-600">Normal</span>
                  </SelectItem>
                  <SelectItem value="ALTA">
                    <span className="text-orange-600">Alta</span>
                  </SelectItem>
                  <SelectItem value="URGENTE">
                    <span className="text-red-600 flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4" />
                      Urgente
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Observações Gerais */}
          <div className="space-y-2">
            <Label htmlFor="justificativa">Observações Gerais (opcional)</Label>
            <Textarea
              id="justificativa"
              placeholder="Adicione observações adicionais sobre a requisição..."
              value={justificativa}
              onChange={(e) => setJustificativa(e.target.value)}
              rows={2}
              className="resize-none"
            />
          </div>

          {/* Informações sobre urgência */}
          {urgencia === "URGENTE" && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-red-800">
                    Requisição Urgente
                  </h4>
                  <p className="text-sm text-red-700 mt-1">
                    Esta requisição será marcada como urgente e terá prioridade
                    na análise. Certifique-se de que a justificativa está bem
                    detalhada.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              loading ||
              !departamentoId ||
              descricaoMateriais.trim().length < 10 ||
              justificativaCompra.trim().length < 10
            }
          >
            {loading ? "Criando..." : "Criar Requisição"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
