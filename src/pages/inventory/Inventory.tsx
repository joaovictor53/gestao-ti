"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Monitor, 
  Package, 
  Search, 
  Filter, 
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity
} from "lucide-react"

// Importar componentes
import { EquipmentList } from "./_components/equipment-list"
import { SuppliesList } from "./_components/supplies-list"
import { CreateEquipmentForm } from "./_components/create-equipment-form"
import { CreateSupplyForm } from "./_components/create-supply-form"

// Importar tipos e serviços
import type { Equipment, Supply } from "@/lib/data"
import { equipmentActions, type Equipment as EquipmentType, type EquipmentStats } from "@/actions/equipment-actions"
import { supplyActions, type SupplyStats } from "@/actions/supply-actions"
import { type Supply as SupplyType } from "@/services/inventoryService"

export default function InventoryPage() {
  // Estados para equipamentos
  const [equipments, setEquipments] = useState<Equipment[]>([])
  const [filteredEquipments, setFilteredEquipments] = useState<Equipment[]>([])
  // Estados para suprimentos
  const [supplies, setSupplies] = useState<Supply[]>([])
  const [filteredSupplies, setFilteredSupplies] = useState<Supply[]>([])
  // Estados para estatísticas
  const [equipmentStats, setEquipmentStats] = useState<EquipmentStats | null>(null)
  const [supplyStats, setSupplyStats] = useState<SupplyStats | null>(null)

  // Estados gerais
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("equipments")
  const [isLoading, setIsLoading] = useState(true)

  // Função para converter dados da API para o formato da UI
  const convertEquipmentData = (apiEquipment: EquipmentType): Equipment => ({
    id: apiEquipment.id,
    name: apiEquipment.nome,
    type: apiEquipment.tipo,
    brand: apiEquipment.marca,
    model: apiEquipment.modelo,
    serialNumber: apiEquipment.numero_serie,
    user: apiEquipment.usuario || "",
    userId: apiEquipment.usuario_id || "",
    location: apiEquipment.localizacao,
    purchaseDate: apiEquipment.data_aquisicao,
    status: apiEquipment.status,
    notes: apiEquipment.observacoes || "",
    lastUpdate: apiEquipment.updated_at
  })

  const convertSupplyData = (apiSupply: SupplyType): Supply => ({
    id: apiSupply.id.toString(),
    name: apiSupply.nome,
    type: apiSupply.tipo || "Consumível",
    category: apiSupply.tipo || "Geral", // Usar tipo como categoria
    brand: apiSupply.marca || "",
    model: apiSupply.modelo || "",
    currentStock: apiSupply.quantidade_atual,
    minStock: apiSupply.quantidade_minima,
    maxStock: 100, // Valor padrão já que não existe no backend
    unitPrice: apiSupply.valor_unitario ? parseFloat(apiSupply.valor_unitario) : 0,
    supplier: apiSupply.fornecedor || "",
    location: apiSupply.localizacao || "",
    expirationDate: "",
    status: apiSupply.quantidade_atual <= apiSupply.quantidade_minima ? "Baixo Estoque" : "Disponível",
    notes: apiSupply.observacoes || "",
    compatibility: apiSupply.compatibilidade || [],
    lastUpdate: apiSupply.atualizadoEm || apiSupply.criadoEm
  })

  // Função para carregar dados da API
  const loadData = async () => {
    try {
      setIsLoading(true)
      console.log('Iniciando carregamento dos dados do inventário...')
      
      // Carregar equipamentos e suas estatísticas
      console.log('Carregando equipamentos...')
      const [equipmentsData, equipmentStatsData] = await Promise.all([
        equipmentActions.getEquipments(),
        equipmentActions.getEquipmentStats()
      ])
      console.log('Equipamentos carregados:', equipmentsData.length, 'Stats:', equipmentStatsData)
      
      // Carregar suprimentos e suas estatísticas
      console.log('Carregando suprimentos...')
      const [suppliesData, supplyStatsData] = await Promise.all([
        supplyActions.getSupplies(),
        supplyActions.getSupplyStats()
      ])
      console.log('Suprimentos carregados:', suppliesData.length, 'Stats:', supplyStatsData)

      // Converter dados para o formato da UI
      console.log('Convertendo dados...')
      const convertedEquipments = equipmentsData.map(convertEquipmentData)
      const convertedSupplies = suppliesData.map(convertSupplyData)
      console.log('Dados convertidos - Equipamentos:', convertedEquipments.length, 'Suprimentos:', convertedSupplies.length)

      setEquipments(convertedEquipments)
      setFilteredEquipments(convertedEquipments)
      setSupplies(convertedSupplies)
      setFilteredSupplies(convertedSupplies)
      setEquipmentStats(equipmentStatsData)
      setSupplyStats(supplyStatsData)
      
      console.log('Dados carregados com sucesso!')
    } catch (error) {
      console.error('Erro ao carregar dados do inventory:', error)
      console.error('Stack trace:', error.stack)
      // Em caso de erro, manter arrays vazios
      setEquipments([])
      setFilteredEquipments([])
      setSupplies([])
      setFilteredSupplies([])
      setEquipmentStats(null)
      setSupplyStats(null)
    } finally {
      setIsLoading(false)
    }
  }

  // Carregar dados reais da API
  useEffect(() => {
    loadData()
  }, [])

  // Filtrar equipamentos
  useEffect(() => {
    const filtered = equipments.filter((equipment) =>
      equipment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      equipment.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      equipment.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      equipment.location?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredEquipments(filtered)
  }, [equipments, searchTerm])

  // Filtrar suprimentos
  useEffect(() => {
    const filtered = supplies.filter((supply) =>
      supply.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supply.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supply.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supply.location?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredSupplies(filtered)
  }, [supplies, searchTerm])

  // Estatísticas dos equipamentos (usar dados da API ou calcular como fallback)
  const equipmentStatsDisplay = equipmentStats ? {
    total: equipmentStats.total,
    active: equipmentStats.ativos,
    inactive: equipmentStats.inativos,
    maintenance: equipmentStats.manutencao,
    totalValue: equipmentStats.valor_total
  } : {
    total: equipments.length,
    active: equipments.filter((e) => e.status === 'Ativo').length,
    inactive: equipments.filter((e) => e.status === 'Inativo').length,
    maintenance: equipments.filter((e) => e.status === 'Manutenção').length,
    totalValue: 0
  }

  // Estatísticas dos suprimentos (usar dados da API ou calcular como fallback)
  const supplyStatsDisplay = supplyStats ? {
    total: supplyStats.total,
    lowStock: supplyStats.estoque_baixo,
    totalValue: supplyStats.valor_total,
    categories: supplyStats.categorias
  } : {
    total: supplies.length,
    lowStock: supplies.filter((s) => s.currentStock <= s.minStock).length,
    totalValue: supplies.reduce((sum, s) => sum + (s.currentStock * (s.unitPrice || 0)), 0),
    categories: 0
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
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

      {/* Alertas de estoque baixo */}
      {supplyStatsDisplay.lowStock > 0 && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>{supplyStatsDisplay.lowStock}</strong> suprimento(s) com estoque baixo necessitam reposição.
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="equipments" className="flex items-center gap-2">
            <Monitor className="h-4 w-4" />
            Equipamentos
          </TabsTrigger>
          <TabsTrigger value="supplies" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Suprimentos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="equipments" className="space-y-6">
          {/* Cards de estatísticas dos equipamentos */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total</CardTitle>
                <Monitor className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{equipmentStatsDisplay.total}</div>
                <p className="text-xs text-muted-foreground">equipamentos</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ativos</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{equipmentStatsDisplay.active}</div>
                <p className="text-xs text-muted-foreground">em operação</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Manutenção</CardTitle>
                <Activity className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{equipmentStatsDisplay.maintenance}</div>
                <p className="text-xs text-muted-foreground">em manutenção</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Inativos</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{equipmentStatsDisplay.inactive}</div>
                <p className="text-xs text-muted-foreground">fora de operação</p>
              </CardContent>
            </Card>
          </div>

          {/* Barra de busca e ações */}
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
              <CreateEquipmentForm onSuccess={loadData} />
            </div>
          </div>

          {/* Lista de equipamentos */}
          <Card>
            <CardHeader>
              <CardTitle>Equipamentos</CardTitle>
              <CardDescription>
                Lista de todos os equipamentos cadastrados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EquipmentList
                equipment={filteredEquipments}
                onRefresh={loadData}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="supplies" className="space-y-6">
          {/* Cards de estatísticas dos suprimentos */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{supplyStatsDisplay.total}</div>
                <p className="text-xs text-muted-foreground">suprimentos</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Estoque Baixo</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{supplyStatsDisplay.lowStock}</div>
                <p className="text-xs text-muted-foreground">necessitam reposição</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  R$ {supplyStatsDisplay.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-muted-foreground">em estoque</p>
              </CardContent>
            </Card>
          </div>

          {/* Barra de busca e ações */}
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
              <CreateSupplyForm onSuccess={loadData} />
            </div>
          </div>

          {/* Lista de suprimentos */}
          <Card>
            <CardHeader>
              <CardTitle>Suprimentos</CardTitle>
              <CardDescription>
                Lista de todos os suprimentos cadastrados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SuppliesList
                supplies={filteredSupplies}
                onRefresh={loadData}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
