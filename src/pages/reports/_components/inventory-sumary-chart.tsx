import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useEffect, useState, useRef } from "react";
import { reportsService } from "@/services/reportsService";
import { PDFService } from "@/services/pdfService";
import { toast } from "sonner";

interface InventorySummaryData {
  tipo: string;
  quantidade: number;
}

export function InventorySummaryChart() {
  const [data, setData] = useState<InventorySummaryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await reportsService.getLowStockSupplies();
        
        // Formatar dados para o gráfico (usando dados de suprimentos com estoque baixo)
        const formattedData = response.map(item => ({
          tipo: item.name,
          quantidade: item.current_stock
        }));
        
        setData(formattedData);
        setError(null);
      } catch (err) {
        console.error('Erro ao carregar dados de resumo de inventário:', err);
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

      const filename = PDFService.generateFilename("suprimentos-estoque-baixo");
      
      await PDFService.exportToPDF({
        element: chartRef.current,
        filename,
        title: "Suprimentos com Estoque Baixo",
        subtitle: "Itens que precisam de reposição",
        orientation: "portrait"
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
          <CardTitle>Suprimentos com Estoque Baixo</CardTitle>
          <CardDescription>Itens que precisam de reposição</CardDescription>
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
          <CardTitle>Suprimentos com Estoque Baixo</CardTitle>
          <CardDescription>Itens que precisam de reposição</CardDescription>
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
            <CardTitle>Suprimentos com Estoque Baixo</CardTitle>
            <CardDescription>Itens que precisam de reposição</CardDescription>
          </div>
          <Button size="sm" variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart 
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis 
              dataKey="tipo" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={(value) => [value, 'Estoque Atual']}
            />
            <Bar 
              dataKey="quantidade" 
              fill="#ef4444" 
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
