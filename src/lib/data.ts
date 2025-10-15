// Tipos para compatibilidade com componentes existentes
export interface Equipment {
  id: string;
  name: string;
  type: string;
  user: string;
  location: string;
  status: string;
  lastUpdate: string;
  serialNumber?: string;
  warranty?: string;
  specs?: {
    marca?: string;
    modelo?: string;
    patrimonio?: string;
  };
}

export interface Supply {
  id: string;
  name: string;
  type: string;
  category: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  location: string;
  status: string;
  lastUpdate: string;
  compatibility: string[];
  supplier?: string;
  unitPrice: number;
  brand?: string;
  model?: string;
  lastRestocked?: string;
  expirationDate?: string;
  notes?: string;
}

// Tipos para formulários
export interface CreateEquipmentData {
  name: string;
  type: string;
  user: string;
  location: string;
  status: string;
  serialNumber?: string;
  warranty?: string;
  specs?: {
    marca?: string;
    modelo?: string;
    patrimonio?: string;
  };
}

export interface CreateSupplyData {
  name: string;
  type: string;
  category: string;
  stock: number;
  minStock: number;
  location: string;
  compatibility?: string[];
  supplier?: string;
  unitPrice?: string;
}

export interface UpdateStockData {
  quantity: number;
  reason: string;
  notes?: string;
}