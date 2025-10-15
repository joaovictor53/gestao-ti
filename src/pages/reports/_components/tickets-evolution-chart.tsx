import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useEffect, useState, useRef } from "react";
import { reportsService } from "@/services/reportsService";
import { PDFService } from "@/services/pdfService";
import { toast } from "sonner";

interface TicketEvolutionData {
  month: string;
  tickets: number;
}

export function TicketsEvolutionChart() {
  const [data, setData] = useState<TicketEvolutionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await reportsService.getTicketsEvolution();
        
        // Formatar dados para o gráfico
        const formattedData = response.map(item => ({
          month: formatMonth(item.month),
          tickets: item.tickets
        }));
        
        setData(formattedData);
        setError(null);
      } catch (err) {
        console.error('Erro ao carregar dados de evolução de chamados:', err);
        setError('Erro ao carregar dados');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatMonth = (monthStr: string): string => {
    const [year, month] = monthStr.split('-');
    const monthNames = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];
    return monthNames[parseInt(month) - 1] || monthStr;
  };

  const handleExport = async () => {
    try {
      if (!chartRef.current) {
        toast.error("Erro ao exportar: elemento não encontrado");
        return;
      }

      toast.info("Gerando PDF...");

      const filename = PDFService.generateFilename("evolucao-mensal-chamados");
      
      await PDFService.exportToPDF({
        element: chartRef.current,
        filename,
        title: "Evolução Mensal de Chamados",
        subtitle: "Relatório de evolução de chamados ao longo do tempo",
        orientation: "landscape"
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
          <CardTitle>Evolução Mensal</CardTitle>
          <CardDescription>Evolução de chamados ao longo do tempo</CardDescription>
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
          <CardTitle>Evolução Mensal</CardTitle>
          <CardDescription>Evolução de chamados ao longo do tempo</CardDescription>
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
            <CardTitle>Evolução Mensal</CardTitle>
            <CardDescription>Evolução de chamados ao longo do tempo</CardDescription>
          </div>
          <Button size="sm" variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="tickets"
              stroke="#3b82f6"
              strokeWidth={3}
              name="Chamados"
              dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "#3b82f6", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
