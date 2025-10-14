import { useState } from "react";
import {
  LayoutDashboard,
  Ticket,
  Monitor,
  Users,
  Settings,
  BookOpen,
  PackageSearch,
  Boxes,
  HelpCircle,
  Package,
  Droplets,
  ChevronDown,
  Contact,
  ClipboardList,
  Bell,
  BarChart3,
  Shield,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

import itLogo from "@/assets/it-logo.png";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

const allItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
    permission: "sistema.dashboard" as const,
  },
  {
    title: "Requisições",
    url: "/requisitions",
    icon: ClipboardList,
    permission: "requisicoes.visualizar" as const,
  },
  {
    title: "Inventário TI",
    url: "/inventory",
    icon: Monitor,
    permission: "inventario.visualizar" as const,
  },
  {
    title: "Usuários",
    url: "/users",
    icon: Users,
    permission: "usuarios.visualizar" as const,
  },
  {
    title: "Relatórios",
    url: "/reports",
    icon: BarChart3,
    permission: "relatorios.visualizar" as const,
  },
];

const managementItems = [
  {
    title: "Pessoas",
    url: "/people",
    icon: Contact,
    permission: "pessoas.visualizar" as const,
  },
  {
    title: "Portaria",
    url: "/portaria",
    icon: Shield,
    permission: "portaria.visualizar" as const,
  },
  {
    title: "Base de Conhecimento",
    url: "/knowledge",
    icon: BookOpen,
    permission: "sistema.dashboard" as const, // Disponível para todos os usuários autenticados
  },
  {
    title: "Configurações",
    url: "/settings",
    icon: Settings,
    permission: "sistema.configurar" as const,
  },
];

// Ajuste: alinhar URLs com as rotas existentes em App.tsx
const almoxarifadoItems = [
  {
    title: "Material de Expediente",
    url: "/warehouse/material-expediente",
    icon: Package,
    permission: "almoxarifado.visualizar" as const,
  },
  {
    title: "Material de Limpeza",
    url: "/warehouse/material-limpeza",
    icon: Droplets,
    permission: "almoxarifado.visualizar" as const,
  },
  // Itens abaixo podem ser reativados quando as rotas corresponderem
  // {
  //   title: "Estoque",
  //   url: "/warehouse/stock",
  //   icon: Boxes,
  //   permission: "almoxarifado.visualizar" as const,
  // },
  // {
  //   title: "Relatórios",
  //   url: "/warehouse/reports",
  //   icon: PackageSearch,
  //   permission: "almoxarifado.visualizar" as const,
  // },
];

const supportItems = [
  {
    title: "Tickets",
    url: "/tickets",
    icon: Ticket,
    permission: "chamados.visualizar_proprios" as const,
  },
  {
    title: "Ajuda",
    url: "/help",
    icon: HelpCircle,
    permission: "sistema.dashboard" as const, // Disponível para todos os usuários autenticados
  },
  {
    title: "Avisos",
    url: "/bulletin",
    icon: Bell,
    permission: "sistema.dashboard" as const, // Disponível para todos os usuários autenticados
  },
];

export function ITSidebar() {
  const {
    hasPermission,
    canAccessWarehouse,
    canAccessDashboard,
    canAccessTickets,
  } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;
  const { state } = useSidebar();
  const [isAlmoxarifadoOpen, setIsAlmoxarifadoOpen] = useState(false);

  // Determinar se o sidebar está colapsado
  const collapsed = state === "collapsed";

  // Filtrar itens principais baseado nas permissões do usuário
  const filterMainItems = () => {
    return allItems.filter((item) => {
      // Verificação especial para o Dashboard - apenas administradores
      if (item.title === "Dashboard") {
        return canAccessDashboard();
      }

      if (item.permission) {
        return hasPermission(item.permission);
      }
      return true;
    });
  };

  // Filtrar itens de gerenciamento
  const filterManagementItems = () => {
    return managementItems.filter((item) => {
      // Base de Conhecimento acessível a todos os usuários autenticados
      if (item.title === "Base de Conhecimento") {
        return true;
      }
      return hasPermission(item.permission);
    });
  };

  // Filtrar itens do almoxarifado baseado nas permissões do usuário
  const filterAlmoxarifadoItems = () => {
    if (!canAccessWarehouse()) return [];
    return almoxarifadoItems.filter((item) => {
      return hasPermission(item.permission);
    });
  };

  // Suporte disponível para usuários autenticados com acesso a tickets
  const filterSupportItems = () => {
    return supportItems.filter((item) => {
      if (item.title === "Tickets") {
        return canAccessTickets();
      }
      // Ajuda acessível a todos os usuários autenticados
      if (item.title === "Ajuda") {
        return true;
      }
      return hasPermission(item.permission);
    });
  };

  const mainItems = filterMainItems();
  const filteredManagementItems = filterManagementItems();
  const filteredSupportItems = filterSupportItems();
  const filteredAlmoxarifadoItems = filterAlmoxarifadoItems();

  const isActive = (path: string) => currentPath === path;
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
      : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";

  const renderMenuItems = (items: typeof mainItems) => (
    <SidebarMenu>
      {items.map((item) => (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton asChild>
            <NavLink to={item.url} end className={getNavCls}>
              <item.icon className="h-4 w-4" />
              {!collapsed && <span>{item.title}</span>}
            </NavLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );

  return (
    <Sidebar
      className={`${collapsed ? "w-16" : "w-64"} border-r`}
      collapsible="icon"
    >
      <SidebarContent>
        {/* Logo/Brand */}
        <div className="h-16 flex items-center p-4 border-b border-sidebar-border">
          {collapsed ? (
            <div className="w-8 h-8 rounded overflow-hidden">
              <img
                src="src/assets/logo.png"
                alt="IT Dashboard"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded overflow-hidden">
                <img
                  src="src/assets/logo.png"
                  alt="IT Dashboard"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-semibold text-lg text-sidebar-foreground">
                TI Dashboard
              </span>
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel>Principal</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuItems(mainItems)}
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Almoxarifado */}
        {filteredAlmoxarifadoItems.length > 0 && (
          <SidebarGroup>
            {!collapsed && <SidebarGroupLabel>Almoxarifado</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    onClick={() => setIsAlmoxarifadoOpen(!isAlmoxarifadoOpen)}
                    className="w-full justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <PackageSearch className="h-4 w-4" />
                      {!collapsed && <span>Almoxarifado</span>}
                    </div>
                    {!collapsed && (
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          isAlmoxarifadoOpen ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {isAlmoxarifadoOpen && !collapsed && (
                  <div className="ml-4 space-y-1">
                    {filteredAlmoxarifadoItems.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild size="sm">
                          <NavLink to={item.url} className={getNavCls}>
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </NavLink>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </div>
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Management */}
        {filteredManagementItems.length > 0 && (
          <SidebarGroup>
            {!collapsed && <SidebarGroupLabel>Gerenciamento</SidebarGroupLabel>}
            <SidebarGroupContent>
              {renderMenuItems(filteredManagementItems)}
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Support */}
        {filteredSupportItems.length > 0 && (
          <SidebarGroup>
            {!collapsed && <SidebarGroupLabel>Suporte</SidebarGroupLabel>}
            <SidebarGroupContent>
              {renderMenuItems(filteredSupportItems)}
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}

export default ITSidebar;
