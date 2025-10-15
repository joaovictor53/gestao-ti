import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  FileText,
  Clock,
  CheckCircle,
  Package,
  ShoppingCart,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { RequisitionList } from "./_components/requisition-list";
import { CreateRequisitionForm } from "./_components/create-requisition-form";
import { CreatePurchaseRequisitionForm } from "./_components/create-purchase-requisition-form";

const Requisitions: React.FC = () => {
  const {
    user,
    canAccessWarehouse,
    canCreateMaterialRequisition,
    canCreatePurchaseRequisition,
    canViewMaterialRequisitions,
    canViewPurchaseRequisitions,
    canManageRequisitions,
  } = useAuth();
  const [showCreateMaterialDialog, setShowCreateMaterialDialog] =
    useState(false);
  const [showCreatePurchaseDialog, setShowCreatePurchaseDialog] =
    useState(false);
  const [activeTab, setActiveTab] = useState("material");

  // Usar as funções do contexto para verificar permissões
  const canCreateMaterial = canCreateMaterialRequisition();
  const canCreatePurchase = canCreatePurchaseRequisition();
  const canViewMaterial = canViewMaterialRequisitions();
  const canViewPurchase = canViewPurchaseRequisitions();
  const canManage = canManageRequisitions();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Requisições</h1>
          <p className="text-muted-foreground">
            Gerencie solicitações de materiais e compras
          </p>
        </div>
        <div className="flex gap-2">
          {canCreateMaterial && (
            <Button
              onClick={() => setShowCreateMaterialDialog(true)}
              variant="outline"
            >
              <Package className="h-4 w-4 mr-2" />
              Requisitar Material
            </Button>
          )}
          {canCreatePurchase && (
            <Button onClick={() => setShowCreatePurchaseDialog(true)}>
              <ShoppingCart className="h-4 w-4 mr-2" />
              Requisitar Compra
            </Button>
          )}
        </div>
      </div>

      {/* Tabs de Requisições */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          {canViewMaterial && (
            <TabsTrigger value="material">
              <Package className="h-4 w-4 mr-2" />
              Requisições de Material
            </TabsTrigger>
          )}
          {canViewPurchase && (
            <TabsTrigger value="compras">
              <ShoppingCart className="h-4 w-4 mr-2" />
              Requisições de Compras
            </TabsTrigger>
          )}
          {canManage && (
            <TabsTrigger value="gerenciar">
              <FileText className="h-4 w-4 mr-2" />
              Gerenciar Requisições
            </TabsTrigger>
          )}
        </TabsList>

        {canViewMaterial && (
          <TabsContent value="material">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Requisições de Material
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RequisitionList filter="material" />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {canViewPurchase && (
          <TabsContent value="compras">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Requisições de Compras
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RequisitionList filter="compras" />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {canManage && (
          <TabsContent value="gerenciar" className="space-y-4">
            <Tabs defaultValue="pendentes" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pendentes">
                  <Clock className="h-4 w-4 mr-2" />
                  Pendentes
                </TabsTrigger>
                <TabsTrigger value="aprovadas">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Aprovadas
                </TabsTrigger>
                <TabsTrigger value="todas">
                  <FileText className="h-4 w-4 mr-2" />
                  Todas
                </TabsTrigger>
              </TabsList>
              <TabsContent value="pendentes">
                <RequisitionList filter="pendentes" showActions={true} />
              </TabsContent>
              <TabsContent value="aprovadas">
                <RequisitionList filter="aprovadas" showActions={true} />
              </TabsContent>
              <TabsContent value="todas">
                <RequisitionList filter="todas" showActions={true} />
              </TabsContent>
            </Tabs>
          </TabsContent>
        )}
      </Tabs>

      {/* Diálogos de Criação */}
      <CreateRequisitionForm
        open={showCreateMaterialDialog}
        onOpenChange={setShowCreateMaterialDialog}
      />

      <CreatePurchaseRequisitionForm
        open={showCreatePurchaseDialog}
        onOpenChange={setShowCreatePurchaseDialog}
      />
    </div>
  );
};

export default Requisitions;
