import React, { createContext, useContext, useState, useEffect } from "react";
import { AuthUser, login as apiLogin, getCurrentUser } from "../lib/api";

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasPermission: (permission: string) => boolean;
  canAccessDashboard: () => boolean;
  canAccessInventory: () => boolean;
  canAccessUsers: () => boolean;
  canAccessWarehouse: () => boolean;
  canAccessPeople: () => boolean;
  canAccessTickets: () => boolean;
  canAccessDepartments: () => boolean;
  canAccessNotifications: () => boolean;
  canAccessRoles: () => boolean;
  canAccessPermissions: () => boolean;
  canAccessRequisitions: () => boolean;
  canCreateMaterialRequisition: () => boolean;
  canCreatePurchaseRequisition: () => boolean;
  canViewMaterialRequisitions: () => boolean;
  canViewPurchaseRequisitions: () => boolean;
  canManageRequisitions: () => boolean;
  getWarehouseAccess: () => {
    canView: boolean;
    canEdit: boolean;
    canCreate: boolean;
    canDelete: boolean;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("auth_token");
      if (token) {
        try {
          const userData = await getCurrentUser(token);
          setUser(userData);
        } catch (error) {
          console.error("Erro ao verificar autenticação:", error);
          localStorage.removeItem("auth_token");
          localStorage.removeItem("user_data");
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await apiLogin({ email, senha: password });
      localStorage.setItem("auth_token", response.access_token);
      localStorage.setItem("user_data", JSON.stringify(response.user));
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user_data");
    setUser(null);
  };

  // Função principal para verificar permissões
  const hasPermission = (permission: string): boolean => {
    if (!user) {
      return false;
    }

    // Permissão básica: o dashboard deve aparecer para qualquer usuário autenticado
    if (permission === "sistema.dashboard") {
      return true;
    }

    // 1) Agregar permissões efetivas vindas de diferentes fontes (RBAC e funções)
    const effectivePerms = new Set<string>();

    // a) Lista agregada em user.permissoes (string[] ou objetos com { nome })
    if (user.permissoes && Array.isArray(user.permissoes)) {
      for (const p of user.permissoes as any[]) {
        if (typeof p === "string") effectivePerms.add(p);
        else if (p?.nome) effectivePerms.add(p.nome);
      }
    }

    // b) Permissões aninhadas dentro de cada função do usuário (funcoes[i].permissoes)
    if (user.funcoes && Array.isArray(user.funcoes)) {
      for (const funcao of user.funcoes) {
        if (Array.isArray(funcao.permissoes)) {
          for (const p of funcao.permissoes as any[]) {
            if (typeof p === "string") effectivePerms.add(p);
            else if (p?.nome) effectivePerms.add(p.nome);
          }
        }
      }
    }

    // c) Permissões básicas sempre presentes para usuário autenticado
    effectivePerms.add("usuario");
    effectivePerms.add("sistema.dashboard");

    if (effectivePerms.has(permission)) {
      return true;
    }

    // 2) Fallback de compatibilidade legado:
    // Se não encontrou a permissão no sistema RBAC, verificar permissões legadas
    return hasLegacyPermission(user.tipo, permission);
  };

  // Função de compatibilidade para sistema antigo
  const hasLegacyPermission = (tipo: string | undefined, permission: string): boolean => {
    if (!tipo) return false;

    const legacyPermissions: Record<string, string[]> = {
      admin: [
        "usuario", // Permissão básica de usuário
        "admin", // Permissão de administrador
        // Acesso geral
        "sistema.dashboard",
        // Usuários
        "usuarios.visualizar", "usuarios.criar", "usuarios.editar", "usuarios.excluir",
        // Chamados
        "chamados.visualizar_todos", "chamados.criar", "chamados.editar_todos", 
        "chamados.gerenciar_status", "chamados.atribuir",
        // Departamentos
        "departamentos.visualizar", "departamentos.criar", "departamentos.editar", "departamentos.excluir",
        // Pessoas
        "pessoas.visualizar", "pessoas.criar", "pessoas.editar", "pessoas.excluir",
        // Notificações
        "notificacoes.visualizar", "notificacoes.criar", "notificacoes.editar", "notificacoes.excluir",
        // Almoxarifado
        "almoxarifado.visualizar", "almoxarifado.criar", "almoxarifado.editar", "almoxarifado.excluir",
        // Inventário
        "inventario.visualizar", "inventario.criar", "inventario.editar", "inventario.excluir",
        // RBAC
        "permissoes.visualizar", "permissoes.criar", "permissoes.editar", "permissoes.excluir",
        "funcoes.visualizar", "funcoes.criar", "funcoes.editar", "funcoes.excluir",
        // Sistema
        "sistema.configurar",
      ],
      tecnico: [
        "usuario",
        "tecnico",
        "sistema.dashboard",
        "chamados.visualizar_todos", "chamados.criar", "chamados.editar_todos",
        "chamados.gerenciar_status", "chamados.atribuir",
        "inventario.visualizar", "inventario.criar", "inventario.editar",
        "notificacoes.visualizar",
      ],
      rh: [
        "usuario",
        "sistema.dashboard",
        "pessoas.visualizar", "pessoas.criar", "pessoas.editar", "pessoas.excluir",
        "usuarios.visualizar", "usuarios.criar", "usuarios.editar",
        "notificacoes.visualizar",
        // Requisições
        "requisicoes.visualizar", "requisicoes.aprovar", "requisicoes.rejeitar",
      ],
      almoxarifado: [
        "usuario",
        "sistema.dashboard",
        "almoxarifado.visualizar", "almoxarifado.criar", "almoxarifado.editar", "almoxarifado.excluir",
        "notificacoes.visualizar",
      ],
      servicos_gerais: [
        "usuario",
        "sistema.dashboard",
        "almoxarifado.visualizar", "almoxarifado.criar", "almoxarifado.editar",
        "notificacoes.visualizar",
      ],
      usuario: [
        "usuario",
        "sistema.dashboard",
        "chamados.visualizar_proprios", "chamados.criar",
        "notificacoes.visualizar",
      ],
    };

    return legacyPermissions[tipo]?.includes(permission) || false;
  };

  // Funções de acesso específicas
  const canAccessDashboard = (): boolean => {
    return hasPermission("sistema.dashboard") || !!user; // Dashboard básico para todos os usuários autenticados
  };

  const canAccessInventory = (): boolean => {
    return hasPermission("inventario.visualizar");
  };

  const canAccessUsers = (): boolean => {
    return hasPermission("usuarios.visualizar");
  };

  const canAccessWarehouse = (): boolean => {
    return hasPermission("almoxarifado.visualizar");
  };

  const canAccessPeople = (): boolean => {
    return hasPermission("pessoas.visualizar");
  };

  const canAccessTickets = (): boolean => {
    return hasPermission("chamados.visualizar_todos") || hasPermission("chamados.visualizar_proprios");
  };

  const canAccessDepartments = (): boolean => {
    return hasPermission("departamentos.visualizar");
  };

  const canAccessNotifications = (): boolean => {
    return hasPermission("notificacoes.visualizar");
  };

  const canAccessRoles = (): boolean => {
    return hasPermission("funcoes.visualizar");
  };

  const canAccessPermissions = (): boolean => {
    return hasPermission("permissoes.visualizar");
  };

  const canAccessRequisitions = (): boolean => {
    return hasPermission("requisicoes.visualizar") || hasPermission("requisicoes_compras.visualizar");
  };

  const canCreateMaterialRequisition = (): boolean => {
    return hasPermission("requisicoes.criar");
  };

  const canCreatePurchaseRequisition = (): boolean => {
    return hasPermission("requisicoes_compras.criar");
  };

  const canViewMaterialRequisitions = (): boolean => {
    return hasPermission("requisicoes.visualizar");
  };

  const canViewPurchaseRequisitions = (): boolean => {
    return hasPermission("requisicoes_compras.visualizar");
  };

  const canManageRequisitions = (): boolean => {
    return hasPermission("requisicoes.gerenciar") || 
           hasPermission("requisicoes_compras.gerenciar") ||
           hasPermission("requisicoes.aprovar") ||
           hasPermission("requisicoes.rejeitar") ||
           hasPermission("requisicoes.atender");
  };

  const getWarehouseAccess = () => {
    return {
      canView: hasPermission("almoxarifado.visualizar"),
      canEdit: hasPermission("almoxarifado.editar"),
      canCreate: hasPermission("almoxarifado.criar"),
      canDelete: hasPermission("almoxarifado.excluir"),
    };
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    isLoading,
    isAuthenticated: !!user,
    hasPermission,
    canAccessDashboard,
    canAccessInventory,
    canAccessUsers,
    canAccessWarehouse,
    canAccessPeople,
    canAccessTickets,
    canAccessDepartments,
    canAccessNotifications,
    canAccessRoles,
    canAccessPermissions,
    canAccessRequisitions,
    canCreateMaterialRequisition,
    canCreatePurchaseRequisition,
    canViewMaterialRequisitions,
    canViewPurchaseRequisitions,
    canManageRequisitions,
    getWarehouseAccess,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};