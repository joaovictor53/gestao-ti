import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wrench, Package, FileText, Users, Lock } from "lucide-react";
import { TicketsByStatusChart } from "./_components/tickets-by-status-chart";
import { TicketsEvolutionChart } from "./_components/tickets-evolution-chart";
import { TechnicianPerformanceChart } from "./_components/technician-performace-chart";
import { InventoryByTypeChart } from "./_components/inventory-by-type-chart";
import { InventorySummaryChart } from "./_components/inventory-sumary-chart";
import { MaterialMovementsChart } from "./_components/material-movement-chart";
import { DepartmentTicketsChart } from "./_components/department-tickets-chart";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Reports() {
  const { getReportsAccess } = useAuth();
  const reportsAccess = getReportsAccess();

  // Se o usuário não tem acesso a nenhum relatório
  if (!reportsAccess.canAccess) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Relatórios</h1>
            <p className="text-muted-foreground">
              Análises e métricas do sistema
            </p>
          </div>
        </div>

        <Card>
          <CardHeader className="text-center">
            <Lock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <CardTitle>Acesso Restrito</CardTitle>
            <CardDescription>
              Você não possui permissão para visualizar relatórios. Entre em contato com o administrador do sistema.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Determinar a primeira aba disponível
  const getDefaultTab = () => {
    if (reportsAccess.canViewTickets) return "tickets";
    if (reportsAccess.canViewInventory) return "inventory";
    if (reportsAccess.canViewWarehouse) return "warehouse";
    if (reportsAccess.canViewUsers) return "users";
    return "tickets";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Relatórios</h1>
          <p className="text-muted-foreground">
            Análises e métricas do sistema
          </p>
        </div>
      </div>

      <Tabs defaultValue={getDefaultTab()} className="space-y-6">
        <TabsList>
          {reportsAccess.canViewTickets && (
            <TabsTrigger value="tickets">
              <Wrench className="h-4 w-4 mr-2" />
              Chamados
            </TabsTrigger>
          )}
          {reportsAccess.canViewInventory && (
            <TabsTrigger value="inventory">
              <Package className="h-4 w-4 mr-2" />
              Inventário
            </TabsTrigger>
          )}
          {reportsAccess.canViewWarehouse && (
            <TabsTrigger value="warehouse">
              <FileText className="h-4 w-4 mr-2" />
              Almoxarifado
            </TabsTrigger>
          )}
          {reportsAccess.canViewUsers && (
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-2" />
              Usuários
            </TabsTrigger>
          )}
        </TabsList>

        {/* Relatórios de Chamados */}
        {reportsAccess.canViewTickets && (
          <TabsContent value="tickets" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <TicketsByStatusChart />
              <TicketsEvolutionChart />
              <TechnicianPerformanceChart />
            </div>
          </TabsContent>
        )}

        {/* Relatórios de Inventário */}
        {reportsAccess.canViewInventory && (
          <TabsContent value="inventory" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <InventoryByTypeChart />
              <InventorySummaryChart />
            </div>
          </TabsContent>
        )}

        {/* Relatórios de Almoxarifado */}
        {reportsAccess.canViewWarehouse && (
          <TabsContent value="warehouse" className="space-y-6">
            <MaterialMovementsChart />
          </TabsContent>
        )}

        {/* Relatórios de Usuários */}
        {reportsAccess.canViewUsers && (
          <TabsContent value="users" className="space-y-6">
            <DepartmentTicketsChart />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
