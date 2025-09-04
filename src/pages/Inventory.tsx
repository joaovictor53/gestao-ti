import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Filter, Search, Monitor, Smartphone, Printer, Server, Eye, Edit, Trash2, Package, Mouse, Keyboard, HardDrive } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useState } from "react"

const equipment = [
  {
    id: "EQ001",
    name: "Desktop Dell OptiPlex 7090",
    type: "Computador",
    user: "João Silva",
    location: "Setor Fiscal",
    status: "Ativo",
    lastUpdate: "2024-01-15",
    icon: Monitor,
    specs: {
      processor: "Intel Core i7-11700",
      memory: "16GB DDR4",
      storage: "512GB SSD",
      os: "Windows 11 Pro"
    },
    warranty: "2025-01-15",
    serialNumber: "DL001234567"
  },
  {
    id: "EQ002", 
    name: "iPhone 13 Pro",
    type: "Celular",
    user: "Maria Santos",
    location: "Gerência",
    status: "Ativo",
    lastUpdate: "2024-01-14",
    icon: Smartphone,
    specs: {
      model: "iPhone 13 Pro 128GB",
      color: "Azul Sierra",
      imei: "356789012345678"
    },
    warranty: "2024-09-15",
    serialNumber: "IP001234567"
  },
  {
    id: "EQ003",
    name: "Impressora HP LaserJet Pro",
    type: "Impressora",
    user: "Compartilhado",
    location: "Administração",
    status: "Manutenção",
    lastUpdate: "2024-01-13",
    icon: Printer,
    specs: {
      model: "HP LaserJet Pro MFP M428fdw",
      connectivity: "Wi-Fi, Ethernet, USB",
      printing: "Mono, Duplex"
    },
    warranty: "2024-12-20",
    serialNumber: "HP001234567"
  },
  {
    id: "EQ004",
    name: "Servidor Dell PowerEdge R740",
    type: "Servidor",
    user: "Infraestrutura",
    location: "Data Center",
    status: "Ativo",
    lastUpdate: "2024-01-12",
    icon: Server,
    specs: {
      processor: "2x Intel Xeon Silver 4214R",
      memory: "64GB DDR4",
      storage: "4x 2TB SAS HDD",
      os: "Windows Server 2022"
    },
    warranty: "2027-03-15",
    serialNumber: "SV001234567"
  }
]

const supplies = [
  {
    id: "SP001",
    name: "Toner HP CE285A",
    type: "Toner",
    category: "Suprimento",
    stock: 15,
    minStock: 5,
    location: "Almoxarifado",
    status: "Disponível",
    lastUpdate: "2024-01-15",
    icon: Package,
    compatibility: ["HP LaserJet Pro P1102", "HP LaserJet Pro M1212nf", "HP LaserJet Pro M1217nfw"],
    supplier: "HP Inc.",
    unitPrice: "R$ 89,90"
  },
  {
    id: "SP002",
    name: "Mouse Logitech MX Master 3",
    type: "Mouse",
    category: "Periférico",
    stock: 8,
    minStock: 3,
    location: "Almoxarifado",
    status: "Disponível",
    lastUpdate: "2024-01-14",
    icon: Mouse,
    compatibility: ["Windows", "macOS", "Linux"],
    supplier: "Logitech",
    unitPrice: "R$ 459,00"
  },
  {
    id: "SP003",
    name: "Teclado Mecânico Corsair K95",
    type: "Teclado",
    category: "Periférico",
    stock: 2,
    minStock: 2,
    location: "Almoxarifado",
    status: "Estoque Baixo",
    lastUpdate: "2024-01-13",
    icon: Keyboard,
    compatibility: ["Windows", "macOS"],
    supplier: "Corsair",
    unitPrice: "R$ 899,00"
  },
  {
    id: "SP004",
    name: "HD Externo Seagate 2TB",
    type: "Armazenamento",
    category: "Armazenamento",
    stock: 0,
    minStock: 2,
    location: "Almoxarifado",
    status: "Sem Estoque",
    lastUpdate: "2024-01-12",
    icon: HardDrive,
    compatibility: ["USB 3.0", "Windows", "macOS", "Linux"],
    supplier: "Seagate",
    unitPrice: "R$ 299,00"
  }
]

const stats = [
  { label: "Total de Equipamentos", value: "156", color: "text-primary" },
  { label: "Ativos", value: "142", color: "text-success" },
  { label: "Em Manutenção", value: "8", color: "text-warning" },
  { label: "Inativos", value: "6", color: "text-muted-foreground" }
]

const supplyStats = [
  { label: "Total de Suprimentos", value: "245", color: "text-primary" },
  { label: "Disponível", value: "198", color: "text-success" },
  { label: "Estoque Baixo", value: "32", color: "text-warning" },
  { label: "Sem Estoque", value: "15", color: "text-destructive" }
]

const Inventory = () => {
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ativo":
        return "bg-success text-success-foreground"
      case "Manutenção":
        return "bg-warning text-warning-foreground"
      case "Inativo":
        return "bg-muted text-muted-foreground"
      case "Disponível":
        return "bg-success text-success-foreground"
      case "Estoque Baixo":
        return "bg-warning text-warning-foreground"
      case "Sem Estoque":
        return "bg-destructive text-destructive-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStockColor = (stock: number, minStock: number) => {
    if (stock === 0) return "text-destructive"
    if (stock <= minStock) return "text-warning"
    return "text-success"
  }

  const handleViewItem = (item: any) => {
    setSelectedItem(item)
    setIsViewModalOpen(true)
  }

  const renderEquipmentCard = (item: any) => (
    <div key={item.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-accent rounded-lg">
            <item.icon className="h-5 w-5 text-primary" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="font-medium text-primary">{item.id}</span>
              <Badge variant="outline">{item.type}</Badge>
            </div>
            <h3 className="font-medium">{item.name}</h3>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>Usuário: {item.user}</p>
              <p>Local: {item.location}</p>
              <p>Última atualização: {item.lastUpdate}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getStatusColor(item.status)}>
            {item.status}
          </Badge>
          <div className="flex gap-1">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleViewItem(item)}
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )

  const renderSupplyCard = (item: any) => (
    <div key={item.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-accent rounded-lg">
            <item.icon className="h-5 w-5 text-primary" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="font-medium text-primary">{item.id}</span>
              <Badge variant="outline">{item.category}</Badge>
            </div>
            <h3 className="font-medium">{item.name}</h3>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>Fornecedor: {item.supplier}</p>
              <p>Local: {item.location}</p>
              <p className={getStockColor(item.stock, item.minStock)}>
                Estoque: {item.stock} / Mín: {item.minStock}
              </p>
              <p>Preço: {item.unitPrice}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getStatusColor(item.status)}>
            {item.status}
          </Badge>
          <div className="flex gap-1">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleViewItem(item)}
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventário</h1>
          <p className="text-muted-foreground">
            Gerenciar equipamentos e suprimentos de TI
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Adicionar Item
        </Button>
      </div>

      <Tabs defaultValue="equipment" className="space-y-4">
        <TabsList>
          <TabsTrigger value="equipment">Equipamentos</TabsTrigger>
          <TabsTrigger value="supplies">Suprimentos</TabsTrigger>
        </TabsList>

        <TabsContent value="equipment" className="space-y-4">
          {/* Equipment Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className={`text-sm ${stat.color}`}>{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Equipamentos</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Buscar equipamentos..." 
                      className="pl-10 w-64"
                    />
                  </div>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filtros
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {equipment.map(renderEquipmentCard)}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="supplies" className="space-y-4">
          {/* Supply Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {supplyStats.map((stat, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className={`text-sm ${stat.color}`}>{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Suprimentos</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Buscar suprimentos..." 
                      className="pl-10 w-64"
                    />
                  </div>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filtros
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {supplies.map(renderSupplyCard)}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedItem?.name || "Detalhes do Item"}
            </DialogTitle>
          </DialogHeader>
          
          {selectedItem && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-accent rounded-lg">
                  <selectedItem.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-primary">{selectedItem.id}</span>
                    <Badge variant="outline">
                      {selectedItem.type || selectedItem.category}
                    </Badge>
                    <Badge className={getStatusColor(selectedItem.status)}>
                      {selectedItem.status}
                    </Badge>
                  </div>
                  <h3 className="text-xl font-semibold">{selectedItem.name}</h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">Informações Gerais</h4>
                  <div className="space-y-2 text-sm">
                    {selectedItem.user && (
                      <p><span className="font-medium">Usuário:</span> {selectedItem.user}</p>
                    )}
                    {selectedItem.supplier && (
                      <p><span className="font-medium">Fornecedor:</span> {selectedItem.supplier}</p>
                    )}
                    <p><span className="font-medium">Local:</span> {selectedItem.location}</p>
                    <p><span className="font-medium">Última atualização:</span> {selectedItem.lastUpdate}</p>
                    {selectedItem.warranty && (
                      <p><span className="font-medium">Garantia:</span> {selectedItem.warranty}</p>
                    )}
                    {selectedItem.serialNumber && (
                      <p><span className="font-medium">Número de Série:</span> {selectedItem.serialNumber}</p>
                    )}
                    {selectedItem.stock !== undefined && (
                      <p><span className="font-medium">Estoque:</span> {selectedItem.stock}</p>
                    )}
                    {selectedItem.unitPrice && (
                      <p><span className="font-medium">Preço Unitário:</span> {selectedItem.unitPrice}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  {selectedItem.specs && (
                    <>
                      <h4 className="font-semibold">Especificações</h4>
                      <div className="space-y-2 text-sm">
                        {Object.entries(selectedItem.specs).map(([key, value]) => (
                          <p key={key}>
                            <span className="font-medium capitalize">{key}:</span> {value as string}
                          </p>
                        ))}
                      </div>
                    </>
                  )}

                  {selectedItem.compatibility && (
                    <>
                      <h4 className="font-semibold">Compatibilidade</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedItem.compatibility.map((item: string, index: number) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
                  Fechar
                </Button>
                <Button variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  Editar
                </Button>
                <Button variant="outline" className="text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Excluir
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Inventory