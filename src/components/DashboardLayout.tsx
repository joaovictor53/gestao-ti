import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ITSidebar } from "@/components/ITSidebar";
import { Search, User, LogOut, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NotificationBell } from "@/components/NotificationBell";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "./ThemeToggle"; // 1. Importe o novo componente

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = () => {
    logout();
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso.",
    });
    navigate("/login");
  };

  const getRoleColor = (funcoes: any[]) => {
    if (!funcoes || funcoes.length === 0) {
      return "bg-gray-100 text-gray-800 hover:bg-gray-200";
    }
    
    // Prioridade: Administrador > Técnico > RH > Almoxarifado > Usuário
    if (funcoes.some(f => f.nome === "Administrador")) {
      return "bg-red-100 text-red-800 hover:bg-red-200";
    }
    if (funcoes.some(f => f.nome === "Técnico")) {
      return "bg-blue-100 text-blue-800 hover:bg-blue-200";
    }
    if (funcoes.some(f => f.nome === "RH")) {
      return "bg-purple-100 text-purple-800 hover:bg-purple-200";
    }
    if (funcoes.some(f => f.nome === "Almoxarifado")) {
      return "bg-orange-100 text-orange-800 hover:bg-orange-200";
    }
    return "bg-green-100 text-green-800 hover:bg-green-200";
  };

  const getRoleLabel = (funcoes: any[]) => {
    if (!funcoes || funcoes.length === 0) {
      return "Usuário";
    }
    
    // Prioridade: Administrador > Técnico > RH > Almoxarifado > Usuário
    if (funcoes.some(f => f.nome === "Administrador")) {
      return "Administrador";
    }
    if (funcoes.some(f => f.nome === "Técnico")) {
      return "Técnico";
    }
    if (funcoes.some(f => f.nome === "RH")) {
      return "RH";
    }
    if (funcoes.some(f => f.nome === "Almoxarifado")) {
      return "Almoxarifado";
    }
    return "Usuário";
  };

  const getUserInitials = (nome: string) => {
    return nome
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <ITSidebar />

        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="h-16 border-b bg-card px-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar tickets, equipamentos..."
                  className="pl-10 w-96"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <NotificationBell />

              {/* User Info Dropdown */}
              {user && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="flex items-center gap-2 h-auto p-2"
                    >
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          {getUserInitials(user.nome)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="hidden md:flex flex-col items-start">
                        <span className="text-sm font-medium">{user.nome}</span>
                        <Badge
                          variant="secondary"
                          className={`text-xs ${getRoleColor(user.funcoes || [])}`}
                        >
                          {getRoleLabel(user.funcoes || [])}
                        </Badge>
                      </div>
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium">{user.nome}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.email}
                        </p>
                        {user.departamento && (
                          <p className="text-xs text-muted-foreground">
                            Departamento: {user.departamento.nome}
                          </p>
                        )}
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    {/* 2. Adicione o ThemeToggle aqui */}
                    <ThemeToggle />

                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="cursor-pointer text-red-600"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sair
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
