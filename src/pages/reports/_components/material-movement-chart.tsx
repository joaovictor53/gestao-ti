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
  BarChart,
  Bar,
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

interface MaterialMovementData {
  mes: string;
  entradas: number;
  saidas: number;
}

export function MaterialMovementsChart() {
  const [data, setData] = useState<MaterialMovementData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await reportsService.getMaterialMovements();
        
        // Formatar dados para o gráfico
        const formattedData = response.map(item => ({
          mes: formatMonth(item.month),
          entradas: item.entries,
          saidas: item.exits
        }));
        
        setData(formattedData);
        setError(null);
      } catch (err) {
        console.error('Erro ao carregar dados de movimentação de materiais:', err);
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

      const filename = PDFService.generateFilename("movimentacao-materiais");
      
      await PDFService.exportToPDF({
        element: chartRef.current,
        filename,
        title: "Movimentação de Materiais",
        subtitle: "Entradas e saídas mensais",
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
          <CardTitle>Movimentação de Materiais</CardTitle>
          <CardDescription>Entradas e saídas mensais</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[350px]">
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
          <CardTitle>Movimentação de Materiais</CardTitle>
          <CardDescription>Entradas e saídas mensais</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[350px] text-muted-foreground">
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
            <CardTitle>Movimentação de Materiais</CardTitle>
            <CardDescription>Entradas e saídas mensais</CardDescription>
          </div>
          <Button size="sm" variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart 
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis 
              dataKey="mes" 
              tick={{ fontSize: 12 }}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Legend />
            <Bar
              dataKey="entradas"
              fill="#10b981"
              name="Entradas"
              radius={[2, 2, 0, 0]}
            />
            <Bar 
              dataKey="saidas" 
              fill="#f59e0b" 
              name="Saídas"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
