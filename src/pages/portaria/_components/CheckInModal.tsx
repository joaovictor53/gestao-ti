import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCheckIn,
  useBuscarPessoa,
  CheckInData,
  Pessoa,
} from "@/hooks/use-portaria";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Search, CheckCircle } from "lucide-react";
import { useDepartamentos } from "@/hooks/use-departamentos";

interface CheckInModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CheckInModal({ open, onOpenChange }: CheckInModalProps) {
  const { toast } = useToast();
  const checkInMutation = useCheckIn();
  const buscarPessoaMutation = useBuscarPessoa();
  const { data: departamentos } = useDepartamentos();
  const [documento, setDocumento] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [tipo, setTipo] = useState("VISITANTE");
  const [empresa, setEmpresa] = useState("");
  const [departamento, setDepartamento] = useState(0);
  const [tipoServico, setTipoServico] = useState("");
  const [telefone, setTelefone] = useState("");
  const [motivo, setMotivo] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [pessoaEncontrada, setPessoaEncontrada] = useState(false);
  const [buscandoPessoa, setBuscandoPessoa] = useState(false);
  const [pessoaId, setPessoaId] = useState<number | null>(null);
  const [sugestoesPessoas, setSugestoesPessoas] = useState<Pessoa[]>([]);
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false);

  // Busca automática com debounce ao digitar documento
  useEffect(() => {
    // Resetar estado quando o modal fecha
    if (!open) {
      setDocumento("");
      setNome("");
      setEmail("");
      setTipo("VISITANTE");
      setEmpresa("");
      setDepartamento(0);
      setTipoServico("");
      setTelefone("");
      setMotivo("");
      setObservacoes("");
      setPessoaEncontrada(false);
      setPessoaId(null);
      return;
    }
  }, [open]);

  // Busca automática ao digitar documento
  useEffect(() => {
    // Não buscar se a pessoa já foi encontrada/selecionada
    if (pessoaEncontrada) {
      return;
    }

    // Só busca se tiver pelo menos 3 caracteres
    if (!documento || documento.length < 3) {
      setSugestoesPessoas([]);
      setMostrarSugestoes(false);
      return;
    }

    // Debounce de 500ms
    const timeoutId = setTimeout(async () => {
      setBuscandoPessoa(true);
      try {
        const pessoas = await buscarPessoaMutation.mutateAsync({ documento });

        if (pessoas && pessoas.length > 0) {
          setSugestoesPessoas(pessoas);
          setMostrarSugestoes(true);
        } else {
          setSugestoesPessoas([]);
          setMostrarSugestoes(false);
        }
      } catch (error) {
        console.error("Erro ao buscar pessoa:", error);
        setSugestoesPessoas([]);
        setMostrarSugestoes(false);
      } finally {
        setBuscandoPessoa(false);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documento, pessoaEncontrada]);

  // Função para selecionar uma pessoa da lista de sugestões
  const handleSelecionarPessoa = (pessoa: Pessoa) => {
    setPessoaId(pessoa.id);
    setDocumento(pessoa.documento || documento);
    setNome(pessoa.nome);
    setEmail(pessoa.email);
    setTipo(pessoa.tipo);
    setEmpresa(pessoa.empresa || "");
    setTipoServico(pessoa.tipo_servico || "");
    setTelefone(pessoa.telefone || "");
    setPessoaEncontrada(true);
    setMostrarSugestoes(false);
    setSugestoesPessoas([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome) {
      toast({
        title: "Erro",
        description: "Nome é obrigatório.",
        variant: "destructive",
      });
      return;
    }

    const data: CheckInData = {
      documento: documento || undefined,
      nome,
      email: email || undefined,
      tipo,
      empresa: empresa || undefined,
      tipo_servico: tipoServico || undefined,
      telefone: telefone || undefined,
      departamento_id: departamento > 0 ? departamento : undefined,
      motivo: motivo || undefined,
      observacoes: observacoes || undefined,
    };

    try {
      await checkInMutation.mutateAsync(data);

      toast({
        title: "Check-in realizado!",
        description: `Entrada de ${nome} registrada com sucesso.`,
      });

      // Limpar formulário e fechar modal
      handleClose();
    } catch (error) {
      toast({
        title: "Erro ao fazer check-in",
        description:
          error instanceof Error
            ? error.message
            : "Ocorreu um erro ao registrar a entrada.",
        variant: "destructive" as const,
      });
    }
  };

  const handleClose = () => {
    setDocumento("");
    setNome("");
    setEmail("");
    setTipo("VISITANTE");
    setEmpresa("");
    setTipoServico("");
    setTelefone("");
    setMotivo("");
    setObservacoes("");
    setPessoaEncontrada(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Registrar Entrada</DialogTitle>
          <DialogDescription>
            Busque uma pessoa pelo documento ou cadastre uma nova.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Documento com busca automática */}
          <div className="space-y-2">
            <Label htmlFor="documento">
              Documento (CPF, RG, etc.) <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="documento"
                value={documento}
                onChange={(e) => {
                  setDocumento(e.target.value);
                  // Limpar seleção anterior se começar a digitar novamente
                  if (pessoaEncontrada) {
                    setPessoaEncontrada(false);
                    setPessoaId(null);
                    setNome("");
                    setEmail("");
                    setTipo("VISITANTE");
                    setEmpresa("");
                    setTipoServico("");
                    setTelefone("");
                  }
                }}
                placeholder="Digite o documento (mínimo 3 caracteres)"
                className={
                  pessoaEncontrada
                    ? "border-green-500 pr-10"
                    : buscandoPessoa
                    ? "border-blue-500 pr-10"
                    : ""
                }
                disabled={pessoaEncontrada}
              />
              {buscandoPessoa && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                </div>
              )}
              {pessoaEncontrada && !buscandoPessoa && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
              )}

              {/* Lista de sugestões */}
              {mostrarSugestoes &&
                sugestoesPessoas.length > 0 &&
                !pessoaEncontrada && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                    <div className="p-2 text-xs text-gray-500 border-b">
                      {sugestoesPessoas.length} pessoa(s) encontrada(s)
                    </div>
                    {sugestoesPessoas.map((pessoa) => (
                      <button
                        key={pessoa.id}
                        type="button"
                        onClick={() => handleSelecionarPessoa(pessoa)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                      >
                        <div className="font-medium text-gray-900">
                          {pessoa.nome}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                          <span>{pessoa.documento || "Sem documento"}</span>
                          <span>•</span>
                          <span>{pessoa.tipo}</span>
                          {pessoa.empresa && (
                            <>
                              <span>•</span>
                              <span>{pessoa.empresa}</span>
                            </>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
            </div>

            {pessoaEncontrada && (
              <p className="text-sm text-green-600 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                Pessoa selecionada -
                <button
                  type="button"
                  onClick={() => {
                    setPessoaEncontrada(false);
                    setPessoaId(null);
                    setDocumento("");
                    setNome("");
                    setEmail("");
                    setTipo("VISITANTE");
                    setEmpresa("");
                    setTipoServico("");
                    setTelefone("");
                  }}
                  className="text-blue-600 hover:underline"
                >
                  Buscar outra pessoa
                </button>
              </p>
            )}
            {documento.length > 0 &&
              documento.length < 3 &&
              !pessoaEncontrada && (
                <p className="text-sm text-muted-foreground">
                  Digite pelo menos 3 caracteres para buscar automaticamente
                </p>
              )}
            {!buscandoPessoa &&
              mostrarSugestoes &&
              sugestoesPessoas.length === 0 &&
              documento.length >= 3 && (
                <p className="text-sm text-amber-600">
                  Nenhuma pessoa encontrada. Preencha os dados para cadastrar.
                </p>
              )}
          </div>

          {/* Nome */}
          <div className="space-y-2">
            <Label htmlFor="nome">
              Nome Completo <span className="text-red-500">*</span>
            </Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Nome completo"
              required
              disabled={pessoaEncontrada}
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@exemplo.com"
              disabled={pessoaEncontrada}
            />
          </div>

          {/* Tipo de Pessoa */}
          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo de Pessoa</Label>
            <Select
              value={tipo}
              onValueChange={setTipo}
              disabled={pessoaEncontrada}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="VISITANTE">Visitante</SelectItem>
                <SelectItem value="PRESTADOR_SERVICO">
                  Prestador de Serviço
                </SelectItem>
                <SelectItem value="TERCEIRO">Terceiro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Departamento */}
          <div className="space-y-2">
            <Label htmlFor="departamento">Departamento de Destino</Label>
            <Select
              value={departamento.toString()}
              onValueChange={(value) => setDepartamento(parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o Departamento de Destino" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Selecione o Departamento</SelectItem>
                {departamentos &&
                  departamentos.map((d) => (
                    <SelectItem key={d.id} value={String(d.id)}>
                      {d.nome}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {/* Empresa (visível se for prestador de serviço) */}
          {(tipo === "PRESTADOR_SERVICO" || tipo === "TERCEIRO") && (
            <div className="space-y-2">
              <Label htmlFor="empresa">Empresa</Label>
              <Input
                id="empresa"
                value={empresa}
                onChange={(e) => setEmpresa(e.target.value)}
                placeholder="Nome da empresa"
                disabled={pessoaEncontrada}
              />
            </div>
          )}

          {/* Tipo de Serviço (visível se for prestador de serviço) */}
          {tipo === "PRESTADOR_SERVICO" && (
            <div className="space-y-2">
              <Label htmlFor="tipoServico">Tipo de Serviço</Label>
              <Input
                id="tipoServico"
                value={tipoServico}
                onChange={(e) => setTipoServico(e.target.value)}
                placeholder="Ex: Manutenção, Limpeza, etc."
                disabled={pessoaEncontrada}
              />
            </div>
          )}

          {/* Telefone */}
          <div className="space-y-2">
            <Label htmlFor="telefone">Telefone</Label>
            <Input
              id="telefone"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="(00) 00000-0000"
              disabled={pessoaEncontrada}
            />
          </div>

          {/* Motivo da Visita */}
          <div className="space-y-2">
            <Label htmlFor="motivo">
              Motivo da Visita <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Descreva o motivo da visita"
              required
              rows={3}
            />
          </div>

          {/* Observações */}
          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Observações adicionais (opcional)"
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={checkInMutation.isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={checkInMutation.isPending}>
              {checkInMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registrando...
                </>
              ) : (
                "Registrar Entrada"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
