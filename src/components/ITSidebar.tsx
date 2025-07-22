import { useState } from "react"
import { 
  LayoutDashboard, 
  Ticket, 
  Monitor, 
  Users, 
  Settings, 
  BookOpen,
  BarChart3,
  HelpCircle
} from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"
import itLogo from "@/assets/it-logo.png"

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
} from "@/components/ui/sidebar"

const mainItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Tickets", url: "/tickets", icon: Ticket },
  { title: "Inventário", url: "/inventory", icon: Monitor },
  { title: "Usuários", url: "/users", icon: Users },
]

const managementItems = [
  { title: "Relatórios", url: "/reports", icon: BarChart3 },
  { title: "Base de Conhecimento", url: "/knowledge", icon: BookOpen },
  { title: "Configurações", url: "/settings", icon: Settings },
]

const supportItems = [
  { title: "Ajuda", url: "/help", icon: HelpCircle },
]

export function ITSidebar() {
  const { state } = useSidebar()
  const location = useLocation()
  const currentPath = location.pathname
  const collapsed = state === "collapsed"

  const isActive = (path: string) => currentPath === path
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-primary text-primary-foreground font-medium" : "hover:bg-accent"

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
  )

  return (
    <Sidebar
      className={`${collapsed ? "w-14" : "w-64"} border-r bg-card`}
      collapsible="icon"
    >
      <SidebarContent className="bg-card">
        {/* Logo/Brand */}
        <div className="p-4 border-b">
          {collapsed ? (
            <div className="w-8 h-8 rounded overflow-hidden">
              <img src={itLogo} alt="IT Dashboard" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded overflow-hidden">
                <img src={itLogo} alt="IT Dashboard" className="w-full h-full object-cover" />
              </div>
              <span className="font-semibold text-lg">IT Dashboard</span>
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

        {/* Management */}
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel>Gerenciamento</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuItems(managementItems)}
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Support */}
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel>Suporte</SidebarGroupLabel>}
          <SidebarGroupContent>
            {renderMenuItems(supportItems)}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}