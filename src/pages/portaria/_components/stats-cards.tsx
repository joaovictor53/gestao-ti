import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface StatsCardsProps {
  totalVisitantes: number;
  visitantesNoPredio: number;
}

export function StatsCards({
  totalVisitantes,
  visitantesNoPredio,
}: StatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader>
          <CardTitle>Total de Visitantes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalVisitantes}</div>
          <CardDescription>Total de visitantes</CardDescription>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Visitantes no Prédio</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{visitantesNoPredio}</div>
          <CardDescription>Visitantes no Prédio</CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}
