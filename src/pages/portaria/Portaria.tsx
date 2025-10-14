import { useState, useMemo } from "react";
import { format, differenceInMinutes } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LogIn,
  LogOut,
  Users,
  Eye,
  Trash2,
  Search,
  Filter,
  Loader2,
  Clock,
  Building2,
  FileText,
} from "lucide-react";
import {
  useVisitasAtivas,
  useHistoricoVisitas,
  useCheckOut,
  Visita,
} from "@/hooks/use-portaria";
import { CheckInModal } from "./_components/CheckInModal";
import { VisitaDetailsModal } from "./_components/VisitaDetailsModal";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/hooks/use-confirm";

export default function Portaria() {
  const { toast } = useToast();
  const { confirm, ConfirmComponent } = useConfirm();
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedVisita, setSelectedVisita] = useState<Visita | null>(null);

  const { data: visitasAtivas, isLoading: loadingAtivas } = useVisitasAtivas();
  const { data: historicoVisitas, isLoading: loadingHistorico } =
    useHistoricoVisitas();
  const checkOutMutation = useCheckOut();

  // Estatísticas
  const stats = useMemo(() => {
    const ativas = visitasAtivas || [];
    const historico = historicoVisitas || [];
    const todasVisitas = [...ativas, ...historico];

    // Pessoas atualmente dentro (sem data de saída)
    const pessoasDentro = ativas.length;

    // Entradas registradas hoje
    const entradasHoje = todasVisitas.filter(
      (v) =>
        format(new Date(v.data_hora_entrada), "yyyy-MM-dd") ===
        format(new Date(), "yyyy-MM-dd")
    ).length;

    // Visitantes atualmente dentro (tipo VISITANTE e sem saída)
    const visitantesDentro = ativas.filter(
      (v) => v.pessoa.tipo === "VISITANTE"
    ).length;

    return { pessoasDentro, entradasHoje, visitantesDentro };
  }, [visitasAtivas, historicoVisitas]);

  const handleViewDetails = (visita: Visita) => {
    setSelectedVisita(visita);
    setDetailsModalOpen(true);
  };

  const handleCheckOut = async (visitaId: number, nomePessoa: string) => {
    const confirmed = await confirm({
      title: "Confirmar Saída",
      description: `Deseja registrar a saída de ${nomePessoa}?`,
      confirmText: "Registrar Saída",
      cancelText: "Cancelar",
    });

    if (!confirmed) return;

    try {
      await checkOutMutation.mutateAsync(visitaId);

      toast({
        title: "Saída registrada!",
        description: `Saída de ${nomePessoa} registrada com sucesso.`,
      });
    } catch (error: unknown) {
      toast({
        title: "Erro ao registrar saída",
        description:
          error instanceof Error
            ? error.message || "Ocorreu um erro ao registrar a saída."
            : "Ocorreu um erro ao registrar a saída.",
        variant: "destructive" as const,
      });
    }
  };

  const formatDuracao = (entrada: string, saida: string | null) => {
    if (!saida) return "-";

    const entradaDate = new Date(entrada);
    const saidaDate = new Date(saida);
    const minutos = differenceInMinutes(saidaDate, entradaDate);

    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;

    if (horas > 0) {
      return `${horas}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getTipoBadge = (tipo: string) => {
    switch (tipo) {
      case "VISITANTE":
        return <Badge variant="secondary">Visitante</Badge>;
      case "PRESTADOR_SERVICO":
        return <Badge variant="default">Prestador de Serviço</Badge>;
      case "FUNCIONARIO":
        return <Badge className="bg-blue-100 text-blue-800">Funcionário</Badge>;
      case "TERCEIRO":
        return <Badge variant="outline">Terceiro</Badge>;
      default:
        return <Badge>{tipo}</Badge>;
    }
  };

  const isLoading = loadingAtivas || loadingHistorico;

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Controle de Portaria
          </h1>
          <p className="text-muted-foreground">
            Gerencie entradas e saídas de visitantes
          </p>
        </div>
        <Button onClick={() => setCheckInModalOpen(true)} size="lg">
          <LogIn className="mr-2 h-5 w-5" />
          Registrar Entrada
        </Button>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Pessoas Dentro
                </p>
                <p className="text-sm text-muted-foreground">No momento</p>
              </div>
              <Users className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="mt-3">
              <div className="text-3xl font-bold">{stats.pessoasDentro}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Entradas Hoje
                </p>
                <p className="text-sm text-muted-foreground">
                  Registros de hoje
                </p>
              </div>
              <LogIn className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="mt-3">
              <div className="text-3xl font-bold">{stats.entradasHoje}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Visitantes
                </p>
                <p className="text-sm text-muted-foreground">
                  Visitantes dentro
                </p>
              </div>
              <Users className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="mt-3">
              <div className="text-3xl font-bold">{stats.visitantesDentro}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="ativos" className="space-y-4">
        <TabsList>
          <TabsTrigger value="ativos">
            <Users className="mr-2 h-4 w-4" />
            Visitantes Atuais
            {visitasAtivas && visitasAtivas.length > 0 && (
              <Badge className="ml-2 bg-green-600">
                {visitasAtivas.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="historico">
            <Clock className="mr-2 h-4 w-4" />
            Histórico
          </TabsTrigger>
        </TabsList>

        {/* Aba de Visitantes Atuais */}
        <TabsContent value="ativos" className="space-y-4">
          {loadingAtivas ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : visitasAtivas && visitasAtivas.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visitasAtivas.map((visita) => (
                <Card key={visita.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">
                          {visita.pessoa.nome}
                        </CardTitle>
                        {getTipoBadge(visita.pessoa.tipo)}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {visita.pessoa.empresa && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Building2 className="mr-2 h-4 w-4" />
                        <span className="font-medium">Empresa:</span>
                        <span className="ml-1">{visita.pessoa.empresa}</span>
                      </div>
                    )}

                    {visita.motivo && (
                      <div className="flex items-start text-sm text-muted-foreground">
                        <FileText className="mr-2 h-4 w-4 mt-0.5" />
                        <span className="line-clamp-2">
                          <span className="font-medium">Motivo:</span>{" "}
                          {visita.motivo}
                        </span>
                      </div>
                    )}

                    {visita.pessoa.departamento && (
                      <div className="flex items-start text-sm text-muted-foreground">
                        <Building2 className="mr-2 h-4 w-4 mt-0.5" />
                        <span className="line-clamp-2">
                          <span className="font-medium">Departamento:</span>{" "}
                          {visita.pessoa.departamento.nome}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="mr-2 h-4 w-4" />
                      <span className="font-medium">Entrada:</span>
                      <span className="ml-1">
                        {format(new Date(visita.data_hora_entrada), "HH:mm", {
                          locale: ptBR,
                        })}
                      </span>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        onClick={() => handleViewDetails(visita)}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        Ver Detalhes
                      </Button>
                      <Button
                        onClick={() =>
                          handleCheckOut(visita.id, visita.pessoa.nome)
                        }
                        variant="default"
                        size="sm"
                        className="flex-1"
                        disabled={checkOutMutation.isPending}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Registrar Saída
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Users className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">
                  Nenhum visitante no momento
                </p>
                <p className="text-sm text-muted-foreground">
                  Clique em "Registrar Entrada" para adicionar um visitante
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Aba de Histórico */}
        <TabsContent value="historico">
          {loadingHistorico ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : historicoVisitas && historicoVisitas.length > 0 ? (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Documento</TableHead>
                      <TableHead>Motivo</TableHead>
                      <TableHead>Entrada</TableHead>
                      <TableHead>Saída</TableHead>
                      <TableHead>Duração</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {historicoVisitas.map((visita) => (
                      <TableRow key={visita.id}>
                        <TableCell className="font-mono text-sm">
                          GATE{String(visita.id).padStart(3, "0")}
                        </TableCell>
                        <TableCell className="font-medium">
                          {visita.pessoa.nome}
                        </TableCell>
                        <TableCell>
                          {getTipoBadge(visita.pessoa.tipo)}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {visita.pessoa.documento || "-"}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {visita.motivo || "-"}
                        </TableCell>
                        <TableCell>
                          {format(
                            new Date(visita.data_hora_entrada),
                            "dd/MM, HH:mm",
                            { locale: ptBR }
                          )}
                        </TableCell>
                        <TableCell>
                          {visita.data_hora_saida
                            ? format(
                                new Date(visita.data_hora_saida),
                                "dd/MM, HH:mm",
                                { locale: ptBR }
                              )
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {formatDuracao(
                            visita.data_hora_entrada,
                            visita.data_hora_saida
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleViewDetails(visita)}
                            title="Visualizar detalhes"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Clock className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">
                  Nenhum histórico disponível
                </p>
                <p className="text-sm text-muted-foreground">
                  O histórico de visitas aparecerá aqui
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Modal de Check-in */}
      <CheckInModal
        open={checkInModalOpen}
        onOpenChange={setCheckInModalOpen}
      />

      {/* Modal de Detalhes */}
      <VisitaDetailsModal
        visita={selectedVisita}
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
      />

      {/* Modal de Confirmação */}
      <ConfirmComponent />
    </div>
  );
}
