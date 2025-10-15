import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { useEffect, useState, useRef } from "react";
import { reportsService } from "@/services/reportsService";
import { PDFService } from "@/services/pdfService";
import { toast } from "sonner";

interface InventoryTypeData {
  tipo: string;
  quantidade: number;
  color: string;
}

const COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // violet
  "#06b6d4", // cyan
  "#84cc16", // lime
  "#f97316", // orange
];

export function InventoryByTypeChart() {
  const [data, setData] = useState<InventoryTypeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await reportsService.getEquipmentsByStatus();
        
        // Formatar dados para o gráfico
        const formattedData = response.map((item, index) => ({
          tipo: item.status,
          quantidade: item.count,
          color: COLORS[index % COLORS.length]
        }));
        
        setData(formattedData);
        setError(null);
      } catch (err) {
        console.error('Erro ao carregar dados de equipamentos por tipo:', err);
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

      const filename = PDFService.generateFilename("equipamentos-por-status");
      
      await PDFService.exportToPDF({
        element: chartRef.current,
        filename,
        title: "Equipamentos por Status",
        subtitle: "Distribuição do inventário por status",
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
          <CardTitle>Equipamentos por Status</CardTitle>
          <CardDescription>Distribuição do inventário por status</CardDescription>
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
          <CardTitle>Equipamentos por Status</CardTitle>
          <CardDescription>Distribuição do inventário por status</CardDescription>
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
            <CardTitle>Equipamentos por Status</CardTitle>
            <CardDescription>Distribuição do inventário por status</CardDescription>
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
              label={({ tipo, quantidade }) => `${tipo}: ${quantidade}`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="quantidade"
              stroke="#ffffff"
              strokeWidth={2}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value, name) => [value, 'Quantidade']}
              labelFormatter={(label) => `Status: ${label}`}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
