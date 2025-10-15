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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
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
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Estados de filtros
  const [equipmentFilters, setEquipmentFilters] = useState<{
    tipo?: string;
    status?: string;
    localizacao?: string;
  }>({});

  const [supplyFilters, setSupplyFilters] = useState<{
    tipo?: string;
    localizacao?: string;
    lowStock?: boolean;
  }>({});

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
  const filteredEquipments = equipments
    .filter((equipment) =>
      equipment.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      equipment.tipo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (equipment.marca && equipment.marca.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (equipment.localizacao && equipment.localizacao.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .filter((equipment) => {
      // Aplicar filtros de equipamentos (ignorando seletor de "Todos/ Todas")
      const matchTipo = equipmentFilters.tipo && equipmentFilters.tipo !== '__ALL__'
        ? equipment.tipo.toLowerCase() === equipmentFilters.tipo.toLowerCase()
        : true;
      const matchStatus = equipmentFilters.status && equipmentFilters.status !== '__ALL__'
        ? equipment.status.toLowerCase() === equipmentFilters.status.toLowerCase()
        : true;
      const matchLocal = equipmentFilters.localizacao && equipmentFilters.localizacao !== '__ALL__'
        ? (equipment.localizacao || '').toLowerCase() === equipmentFilters.localizacao.toLowerCase()
        : true;
      return matchTipo && matchStatus && matchLocal;
    });

  // Filtragem de suprimentos usando os campos corretos da API
  const filteredSupplies = supplies
    .filter((supply) =>
      supply.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supply.tipo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supply.marca && supply.marca.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (supply.localizacao && supply.localizacao.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .filter((supply) => {
      const matchTipo = supplyFilters.tipo && supplyFilters.tipo !== '__ALL__'
        ? supply.tipo.toLowerCase() === supplyFilters.tipo.toLowerCase()
        : true;
      const matchLocal = supplyFilters.localizacao && supplyFilters.localizacao !== '__ALL__'
        ? (supply.localizacao || '').toLowerCase() === supplyFilters.localizacao.toLowerCase()
        : true;
      const matchLow = supplyFilters.lowStock ? supply.quantidade_atual <= supply.quantidade_minima : true;
      return matchTipo && matchLocal && matchLow;
    });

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
              <Button variant="outline" size="sm" onClick={() => setFiltersOpen(true)}>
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
              <Button variant="outline" size="sm" onClick={() => setFiltersOpen(true)}>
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

      {/* Modal de Filtros */}
      <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>Filtros de {activeTab === 'equipments' ? 'Equipamentos' : activeTab === 'supplies' ? 'Suprimentos' : 'Inventário'}</DialogTitle>
          </DialogHeader>

          {activeTab === 'equipments' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Tipo</Label>
                <Select
                  value={equipmentFilters.tipo || ''}
                  onValueChange={(v) => setEquipmentFilters((prev) => ({ ...prev, tipo: v === '__ALL__' ? '__ALL__' : v }))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ALL__">Todos</SelectItem>
                    {Array.from(new Set(
                      equipments.map((e) => e.tipo).filter(Boolean)
                    )).map((tipo) => (
                      <SelectItem key={String(tipo)} value={String(tipo)}>{String(tipo)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={equipmentFilters.status || ''}
                  onValueChange={(v) => setEquipmentFilters((prev) => ({ ...prev, status: v === '__ALL__' ? '__ALL__' : v }))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ALL__">Todos</SelectItem>
                    {Array.from(new Set(
                      equipments.map((e) => e.status).filter(Boolean)
                    )).map((status) => (
                      <SelectItem key={String(status)} value={String(status)}>{String(status)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label>Localização</Label>
                <Select
                  value={equipmentFilters.localizacao || ''}
                  onValueChange={(v) => setEquipmentFilters((prev) => ({ ...prev, localizacao: v === '__ALL__' ? '__ALL__' : v }))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ALL__">Todas</SelectItem>
                    {Array.from(new Set(equipments.map((e) => e.localizacao).filter(Boolean))).map((loc) => (
                      <SelectItem key={loc as string} value={loc as string}>{loc as string}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {activeTab === 'supplies' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Tipo</Label>
                <Select
                  value={supplyFilters.tipo || ''}
                  onValueChange={(v) => setSupplyFilters((prev) => ({ ...prev, tipo: v === '__ALL__' ? '__ALL__' : v }))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ALL__">Todos</SelectItem>
                    {Array.from(new Set(
                      supplies.map((s) => s.tipo).filter(Boolean)
                    )).map((tipo) => (
                      <SelectItem key={String(tipo)} value={String(tipo)}>{String(tipo)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Localização</Label>
                <Select
                  value={supplyFilters.localizacao || ''}
                  onValueChange={(v) => setSupplyFilters((prev) => ({ ...prev, localizacao: v === '__ALL__' ? '__ALL__' : v }))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__ALL__">Todas</SelectItem>
                    {Array.from(new Set(supplies.map((s) => s.localizacao).filter(Boolean))).map((loc) => (
                      <SelectItem key={loc as string} value={loc as string}>{loc as string}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3 md:col-span-2 mt-2">
                <Checkbox
                  id="low-stock"
                  checked={!!supplyFilters.lowStock}
                  onCheckedChange={(checked) => setSupplyFilters((prev) => ({ ...prev, lowStock: !!checked }))}
                />
                <Label htmlFor="low-stock">Mostrar apenas estoque baixo</Label>
              </div>
            </div>
          )}

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => {
              if (activeTab === 'equipments') setEquipmentFilters({});
              if (activeTab === 'supplies') setSupplyFilters({});
              setFiltersOpen(false);
            }}>Limpar</Button>
            <Button onClick={() => setFiltersOpen(false)}>Aplicar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
