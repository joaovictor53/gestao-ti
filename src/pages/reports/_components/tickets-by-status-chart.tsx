import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useEffect, useState, useRef } from "react";
import { reportsService } from "@/services/reportsService";
import { PDFService } from "@/services/pdfService";
import { toast } from "sonner";

// Mapeamento de status do backend para frontend
const statusMap: Record<string, string> = {
  'ABERTO': 'Aberto',
  'EM_ANDAMENTO': 'Em Andamento',
  'RESOLVIDO': 'Resolvido',
  'FECHADO': 'Fechado'
};

// Cores para cada status
const statusColors: Record<string, string> = {
  'Aberto': '#ef4444', // red-500
  'Em Andamento': '#f59e0b', // amber-500
  'Resolvido': '#10b981', // emerald-500
  'Fechado': '#6b7280' // gray-500
};

interface TicketStatusData {
  name: string;
  value: number;
  color: string;
}

export function TicketsByStatusChart() {
  const [data, setData] = useState<TicketStatusData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await reportsService.getTicketsByStatus();
        
        const formattedData = response.map(item => ({
          name: statusMap[item.status] || item.status,
          value: item.total,
          color: statusColors[statusMap[item.status]] || '#6b7280'
        }));
        
        setData(formattedData);
        setError(null);
      } catch (err) {
        console.error('Erro ao carregar dados de chamados por status:', err);
        setError('Erro ao carregar dados');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleExport = async () => {
    try {
      if (!chartRef.current) {
        toast.error("Erro ao exportar: elemento não encontrado");
        return;
      }

      toast.info("Gerando PDF...");

      const filename = PDFService.generateFilename("chamados-por-status");
      
      await PDFService.exportToPDF({
        element: chartRef.current,
        filename,
        title: "Chamados por Status",
        subtitle: "Distribuição atual dos chamados por status"
      });

      toast.success("PDF exportado com sucesso!");
    } catch (error) {
      console.error("Erro ao exportar PDF:", error);
      toast.error("Erro ao exportar PDF");
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Chamados por Status</CardTitle>
          <CardDescription>Distribuição atual dos chamados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[300px]">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Chamados por Status</CardTitle>
          <CardDescription>Distribuição atual dos chamados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            {error}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card ref={chartRef}>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Chamados por Status</CardTitle>
            <CardDescription>Distribuição atual dos chamados</CardDescription>
          </div>
          <Button size="sm" variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) =>
                `${name} ${(percent * 100).toFixed(0)}%`
              }
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
