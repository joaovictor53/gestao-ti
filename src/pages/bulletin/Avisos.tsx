import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Pin, Calendar, User, Eye, Loader2, Lock } from "lucide-react";
import { CreateNoticeModal } from "./_components/create-notice-modal";
import { NoticeDetailsModal } from "./_components/notice-details-modal";
import { useAvisos, useAvisosFixados, useAvisosRegulares } from "@/hooks/use-avisos";
import { Aviso } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

// Tipo para compatibilidade com componentes existentes
export interface Notice {
  id: number;
  titulo: string;
  conteudo: string;
  autor: string;
  criadoEm: string;
  prioridade: "alta" | "media" | "baixa" | "urgente";
  fixado: boolean;
  visualizacoes: number;
}

// Função para converter Aviso do backend para Notice do frontend
const avisoToNotice = (aviso: Aviso): Notice => ({
  id: aviso.id,
  titulo: aviso.titulo,
  conteudo: aviso.conteudo,
  autor: aviso.autor?.nome || "Usuário",
  criadoEm: aviso.criadoEm,
  prioridade: aviso.prioridade.toLowerCase() as Notice["prioridade"],
  fixado: aviso.fixado,
  visualizacoes: aviso.visualizacoes,
});

const Avisos = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);

  // Hooks de autenticação e permissões
  const { canViewNotices, canCreateNotices, getNoticesAccess } = useAuth();
  const noticesAccess = getNoticesAccess();

  // Verificar se o usuário pode visualizar avisos
  if (!canViewNotices()) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Acesso Restrito</h2>
          <p className="text-muted-foreground">
            Você não tem permissão para visualizar avisos.
          </p>
        </div>
      </div>
    );
  }

  // Hooks para buscar dados do backend
  const { data: avisos = [], isLoading, error } = useAvisos({ ativo: true });
  
  // Converter avisos para o formato Notice
  const notices = useMemo(() => 
    avisos.map(avisoToNotice), 
    [avisos]
  );

  const filteredNotices = notices.filter(
    (notice) =>
      notice.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notice.conteudo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pinnedNotices = filteredNotices.filter((n) => n.fixado);
  const regularNotices = filteredNotices.filter((n) => !n.fixado);

  const getPriorityColor = (prioridade: Notice["prioridade"]) => {
    switch (prioridade) {
      case "urgente":
        return "bg-red-100 text-red-800 hover:bg-red-200";
      case "alta":
        return "bg-destructive/10 text-destructive hover:bg-destructive/20";
      case "media":
        return "bg-warning/10 text-warning hover:bg-warning/20";
      case "baixa":
        return "bg-muted text-muted-foreground";
    }
  };

  const getPriorityLabel = (prioridade: Notice["prioridade"]) => {
    switch (prioridade) {
      case "urgente":
        return "Urgente";
      case "alta":
        return "Alta";
      case "media":
        return "Média";
      case "baixa":
        return "Baixa";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Tratamento de loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Carregando avisos...</span>
        </div>
      </div>
    );
  }

  // Tratamento de erro
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-destructive mb-2">Erro ao carregar avisos</p>
          <p className="text-muted-foreground text-sm">
            {error.message || "Tente novamente mais tarde"}
          </p>
        </div>
      </div>
    );
  }

  const NoticeCard = ({ notice }: { notice: Notice }) => (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => setSelectedNotice(notice)}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {notice.fixado && <Pin className="h-4 w-4 text-primary" />}
              <CardTitle className="text-lg">{notice.titulo}</CardTitle>
            </div>
            <CardDescription className="line-clamp-2">
              {notice.conteudo}
            </CardDescription>
          </div>
          <Badge className={getPriorityColor(notice.prioridade)}>
            {getPriorityLabel(notice.prioridade)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{notice.autor}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span>{formatDate(notice.criadoEm)}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            <span>{notice.visualizacoes}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Quadro de Avisos
          </h1>
          <p className="text-muted-foreground">
            Acompanhe comunicados e informações importantes
          </p>
        </div>
        {canCreateNotices() && (
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Aviso
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar avisos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Pinned Notices */}
      {pinnedNotices.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Pin className="h-5 w-5 text-primary" />
            Avisos Fixados
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {pinnedNotices.map((notice) => (
              <NoticeCard key={notice.id} notice={notice} />
            ))}
          </div>
        </div>
      )}

      {/* Regular Notices */}
      <div className="space-y-3">
        {pinnedNotices.length > 0 && (
          <h2 className="text-xl font-semibold">Avisos Recentes</h2>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          {regularNotices.map((notice) => (
            <NoticeCard key={notice.id} notice={notice} />
          ))}
        </div>
      </div>

      {filteredNotices.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Nenhum aviso encontrado</p>
        </div>
      )}

      <CreateNoticeModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onCreateNotice={() => {}} // Será implementado no modal usando o hook
      />

      <NoticeDetailsModal
        notice={selectedNotice}
        onClose={() => setSelectedNotice(null)}
      />
    </div>
  );
};

export default Avisos;
