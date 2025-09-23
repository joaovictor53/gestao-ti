import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle,
  Package,
  Users,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { RequisitionList } from './_components/requisition-list';
import { CreateRequisitionForm } from './_components/create-requisition-form';

const Requisitions: React.FC = () => {
  const { user, canAccessUsers } = useAuth();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('minhas');

  // Determinar se o usuário pode gerenciar requisições (admin ou técnico)
  const canManageRequisitions = canAccessUsers();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Requisições de Material</h1>
          <p className="text-muted-foreground">
            Gerencie solicitações de materiais do almoxarifado
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Requisição
        </Button>
      </div>

      {/* Estatísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Minhas Requisições</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              Total de requisições criadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              Aguardando aprovação
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aprovadas</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              Prontas para atendimento
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Atendidas</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              Materiais entregues
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs de Requisições */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="minhas">Minhas Requisições</TabsTrigger>
          {canManageRequisitions && (
            <>
              <TabsTrigger value="pendentes">Pendentes de Aprovação</TabsTrigger>
              <TabsTrigger value="aprovadas">Aprovadas</TabsTrigger>
              <TabsTrigger value="todas">Todas as Requisições</TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="minhas" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Minhas Requisições</CardTitle>
            </CardHeader>
            <CardContent>
              <RequisitionList 
                filter="user" 
                userId={user?.id} 
              />
            </CardContent>
          </Card>
        </TabsContent>

        {canManageRequisitions && (
          <>
            <TabsContent value="pendentes" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Requisições Pendentes de Aprovação</CardTitle>
                </CardHeader>
                <CardContent>
                  <RequisitionList 
                    filter="pending" 
                    showActions={true}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="aprovadas" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Requisições Aprovadas</CardTitle>
                </CardHeader>
                <CardContent>
                  <RequisitionList 
                    filter="approved" 
                    showActions={true}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="todas" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Todas as Requisições</CardTitle>
                </CardHeader>
                <CardContent>
                  <RequisitionList 
                    filter="all" 
                    showActions={true}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </>
        )}
      </Tabs>

      {/* Dialog de Criação */}
      <CreateRequisitionForm 
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />
    </div>
  );
};

export default Requisitions;