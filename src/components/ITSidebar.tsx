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
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import UserInfo from "@/components/UserInfo";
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
    permission: "usuario" as const,
  },
  {
    title: "Requisições",
    url: "/requisitions",
    icon: ClipboardList,
    permission: "usuario" as const,
  },
  {
    title: "Inventário TI",
    url: "/inventory",
    icon: Monitor,
    permission: "tecnico" as const,
  },
  {
    title: "Usuários",
    url: "/users",
    icon: Users,
    permission: "admin" as const,
  },
];

const managementItems = [
  {
    title: "Pessoas",
    url: "/people",
    icon: Contact,
    permission: "admin" as const,
  },
  {
    title: "Base de Conhecimento",
    url: "/knowledge",
    icon: BookOpen,
    permission: "usuario" as const,
  },
  {
    title: "Configurações",
    url: "/settings",
    icon: Settings,
    permission: "admin" as const,
  },
];

const almoxarifadoItems = [
  {
    title: "Material de Expediente",
    url: "/warehouse/material-expediente",
    icon: Package,
    permission: "rh" as const,
  },
  {
    title: "Material de Limpeza",
    url: "/warehouse/material-limpeza",
    icon: Droplets,
    permission: "servicos_gerais" as const,
  },
];

const supportItems = [
  {
    title: "Tickets",
    url: "/tickets",
    icon: Ticket,
    permission: "usuario" as const,
  },
  {
    title: "Ajuda",
    url: "/#",
    icon: HelpCircle,
    permission: "usuario" as const,
  },
];

export function ITSidebar() {
  const { state } = useSidebar();
  const {
    hasPermission,
    user,
    canAccessDashboard,
    canAccessInventory,
    canAccessUsers,
    canAccessWarehouse,
  } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";
  const [almoxarifadoExpanded, setAlmoxarifadoExpanded] = useState(false);

  // Filtrar itens principais baseado no controle de acesso específico
  const filterMainItems = () => {
    return allItems.filter((item) => {
      switch (item.title) {
        case "Dashboard":
          return canAccessDashboard();
        case "Inventário TI":
          return canAccessInventory();
        case "Usuários":
          return canAccessUsers();
        default:
          return hasPermission(item.permission);
      }
    });
  };

  // Filtrar itens de gerenciamento - apenas configurações e pessoas para admins
  const filterManagementItems = () => {
    return managementItems.filter((item) => {
      if (item.title === "Configurações" || item.title === "Pessoas") {
        return hasPermission("admin");
      }
      // Base de Conhecimento disponível para todos os usuários autenticados
      return true;
    });
  };

  // Filtrar itens do almoxarifado baseado nas permissões do usuário
  const filterAlmoxarifadoItems = () => {
    if (!canAccessWarehouse()) return [];
    return almoxarifadoItems.filter((item) => {
      // Material de Limpeza: acessível para RH e Serviços Gerais
      if (item.title === "Material de Limpeza") {
        return hasPermission("rh") || hasPermission("servicos_gerais");
      }
      // Outros itens seguem a permissão padrão
      return hasPermission(item.permission);
    });
  };

  // Suporte disponível para usuários autenticados com acesso a tickets
  const filterSupportItems = () => {
    return supportItems.filter((item) => {
      if (item.title === "Tickets") {
        // Tickets disponíveis para: admin, tecnico, usuario, rh, servicos_gerais
        return (
          hasPermission("usuario") ||
          hasPermission("rh") ||
          hasPermission("servicos_gerais")
        );
      }
      // Ajuda sempre disponível para todos os usuários autenticados
      return true;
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
                src={itLogo}
                alt="IT Dashboard"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded overflow-hidden">
                <img
                  src={itLogo}
                  alt="IT Dashboard"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-semibold text-lg text-sidebar-foreground">TI Dashboard</span>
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
                    onClick={() =>
                      setAlmoxarifadoExpanded(!almoxarifadoExpanded)
                    }
                    className="w-full justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <PackageSearch className="h-4 w-4" />
                      {!collapsed && <span>Almoxarifado</span>}
                    </div>
                    {!collapsed && (
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          almoxarifadoExpanded ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {almoxarifadoExpanded && !collapsed && (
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
