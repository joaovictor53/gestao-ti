"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Monitor,
  Package,
  Search,
  Filter,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity,
  Loader2,
  Settings,
} from "lucide-react";

// Importar componentes
import { EquipmentList } from "./_components/equipment-list";
import { SuppliesList } from "./_components/supplies-list";
import { CreateEquipmentForm } from "./_components/create-equipment-form";
import { CreateSupplyForm } from "./_components/create-supply-form";
import { BrandsList } from "./_components/brands-list";
import { ModelsList } from "./_components/models-list";

// Importar os novos hooks e tipos
import { useEquipments } from "@/hooks/use-equipments";
import { useSupplies } from "@/hooks/use-supplies";
import type { Equipment, Supply } from "@/lib/api"; // Usar tipos diretos da API
import type { Supply as LegacySupply } from "@/lib/data"; // Tipo legado usado pelos componentes

// Função para converter tipos da API para o formato legado
const adaptSupplyToLegacy = (supply: Supply): LegacySupply => ({
  id: supply.id,
  name: supply.nome,
  type: supply.tipo,
  category: supply.tipo, // Usando tipo como categoria
  currentStock: supply.quantidade_atual,
  minStock: supply.quantidade_minima,
  maxStock: supply.quantidade_minima * 3, // Estimativa baseada no mínimo
  location: supply.localizacao || "",
  status: supply.ativo ? (supply.quantidade_atual <= supply.quantidade_minima ? "Baixo Estoque" : "Disponível") : "Descontinuado",
  lastUpdate: supply.atualizadoEm || supply.criadoEm,
  compatibility: supply.compatibilidade || [],
  supplier: supply.fornecedor || "",
  unitPrice: parseFloat(supply.valor_unitario || "0"),
  brand: supply.marca || "",
  model: supply.modelo || "",
  lastRestocked: supply.atualizadoEm || supply.criadoEm,
  expirationDate: undefined, // Não disponível na API
  notes: supply.observacoes || "",
});

export default function InventoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("equipments");
  const [selectedBrandId, setSelectedBrandId] = useState<number | undefined>();

  // Usar os novos hooks do React Query
  const {
    data: equipments = [],
    isLoading: isLoadingEquipments,
    error: errorEquipments,
  } = useEquipments();
  
  const {
    data: supplies = [],
    isLoading: isLoadingSupplies,
    error: errorSupplies,
    refetch: refetchSupplies,
  } = useSupplies();

  // Filtragem agora acontece diretamente nos dados do useQuery
  const filteredEquipments = equipments.filter(
    (equipment) =>
      equipment.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      equipment.tipo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (equipment.marca &&
        equipment.marca.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (equipment.localizacao &&
        equipment.localizacao.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Filtragem de suprimentos usando os campos corretos da API
  const filteredSupplies = supplies.filter((supply) =>
    supply.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supply.tipo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (supply.marca && supply.marca.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (supply.localizacao && supply.localizacao.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Converter suprimentos para o formato legado
  const adaptedSupplies = filteredSupplies.map(adaptSupplyToLegacy);

  if (isLoadingEquipments || isLoadingSupplies) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventário</h1>
          <p className="text-muted-foreground">
            Gerencie equipamentos e suprimentos de TI
          </p>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="equipments" className="flex items-center gap-2">
            <Monitor className="h-4 w-4" />
            Equipamentos
          </TabsTrigger>
          <TabsTrigger value="supplies" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Suprimentos
          </TabsTrigger>
          <TabsTrigger value="management" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Marcas & Modelos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="equipments" className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Buscar equipamentos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filtros
              </Button>
              <CreateEquipmentForm />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Equipamentos</CardTitle>
              <CardDescription>
                Lista de todos os equipamentos cadastrados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EquipmentList
                equipment={filteredEquipments as any} // Cast para o tipo esperado pelo componente legado
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="supplies" className="space-y-6">
          {/* A LÓGICA DE SUPRIMENTOS CONTINUA AQUI COMO ESTAVA ANTES */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Buscar suprimentos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filtros
              </Button>
              <CreateSupplyForm />
            </div>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Suprimentos</CardTitle>
              <CardDescription>
                Lista de todos os suprimentos cadastrados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SuppliesList 
                supplies={adaptedSupplies} 
                onRefresh={() => refetchSupplies()}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="management" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BrandsList
              onBrandSelect={setSelectedBrandId}
              selectedBrandId={selectedBrandId}
            />
            <ModelsList selectedBrandId={selectedBrandId} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
