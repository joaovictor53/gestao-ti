import React, { createContext, useContext, useState, useEffect } from "react";
import {
  AuthUser,
  login as apiLogin,
  getCurrentUser,
  logout as apiLogout,
} from "../lib/api";

interface AuthContextType {
  user: AuthUser | null;
  login: (
    email: string,
    password: string,
    remember_me?: boolean
  ) => Promise<AuthUser>;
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
  canViewNotices: () => boolean;
  canCreateNotices: () => boolean;
  canEditNotices: () => boolean;
  canDeleteNotices: () => boolean;
  canManageAllNotices: () => boolean;
  getNoticesAccess: () => {
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canManageAll: boolean;
  };
  canAccessReports: () => boolean;
  canViewInventoryReports: () => boolean;
  canViewWarehouseReports: () => boolean;
  canViewTicketReports: () => boolean;
  canViewUserReports: () => boolean;
  canManageReports: () => boolean;
  getReportsAccess: () => {
    canAccess: boolean;
    canViewInventory: boolean;
    canViewWarehouse: boolean;
    canViewTickets: boolean;
    canViewUsers: boolean;
    canManage: boolean;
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
      // ✅ Verificar se há dados do usuário salvos (indicador de sessão)
      const savedUserData = localStorage.getItem("user_data");

      if (savedUserData) {
        try {
          // Tentar obter dados atualizados do servidor (token está no cookie)
          const userData = await getCurrentUser();
          setUser(userData);
        } catch (error) {
          console.error("Erro ao verificar autenticação:", error);
          // Limpar dados se a sessão expirou
          localStorage.removeItem("user_data");
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, senha: string, remember_me: boolean) => {
    try {
      const data = await apiLogin({ email, senha, remember_me });
      setUser(data.user);

      // ✅ SEGURANÇA: Não salvar token no localStorage (está no cookie httpOnly)
      // Apenas salvar dados do usuário para referência
      localStorage.setItem("user_data", JSON.stringify(data.user));

      return data.user;
    } catch (error) {
      console.error("Erro no login:", error);
      logout();
      throw error;
    }
  };

  const logout = async () => {
    // Chamar endpoint de logout para limpar cookie no servidor
    await apiLogout();

    // Limpar dados locais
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
  const hasLegacyPermission = (
    tipo: string | undefined,
    permission: string
  ): boolean => {
    if (!tipo) return false;

    const legacyPermissions: Record<string, string[]> = {
      admin: [
        "usuario", // Permissão básica de usuário
        "admin", // Permissão de administrador
        // Acesso geral
        "sistema.dashboard",
        // Usuários
        "usuarios.visualizar",
        "usuarios.criar",
        "usuarios.editar",
        "usuarios.excluir",
        // Chamados
        "chamados.visualizar_todos",
        "chamados.criar",
        "chamados.editar_todos",
        "chamados.gerenciar_status",
        "chamados.atribuir",
        // Departamentos
        "departamentos.visualizar",
        "departamentos.criar",
        "departamentos.editar",
        "departamentos.excluir",
        // Pessoas
        "pessoas.visualizar",
        "pessoas.criar",
        "pessoas.editar",
        "pessoas.excluir",
        // Notificações
        "notificacoes.visualizar",
        "notificacoes.criar",
        "notificacoes.editar",
        "notificacoes.excluir",
        // Almoxarifado
        "almoxarifado.visualizar",
        "almoxarifado.criar",
        "almoxarifado.editar",
        "almoxarifado.excluir",
        // Inventário
        "inventario.visualizar",
        "inventario.criar",
        "inventario.editar",
        "inventario.excluir",
        // RBAC
        "permissoes.visualizar",
        "permissoes.criar",
        "permissoes.editar",
        "permissoes.excluir",
        "funcoes.visualizar",
        "funcoes.criar",
        "funcoes.editar",
        "funcoes.excluir",
        // Sistema
        "sistema.configurar",
      ],
      tecnico: [
        "usuario",
        "tecnico",
        "sistema.dashboard",
        "chamados.visualizar_todos",
        "chamados.criar",
        "chamados.editar_todos",
        "chamados.gerenciar_status",
        "chamados.atribuir",
        "inventario.visualizar",
        "inventario.criar",
        "inventario.editar",
        "notificacoes.visualizar",
      ],
      rh: [
        "usuario",
        "sistema.dashboard",
        "pessoas.visualizar",
        "pessoas.criar",
        "pessoas.editar",
        "pessoas.excluir",
        "usuarios.visualizar",
        "usuarios.criar",
        "usuarios.editar",
        "notificacoes.visualizar",
        // Requisições
        "requisicoes.visualizar",
        "requisicoes.aprovar",
        "requisicoes.rejeitar",
      ],
      almoxarifado: [
        "usuario",
        "sistema.dashboard",
        "almoxarifado.visualizar",
        "almoxarifado.criar",
        "almoxarifado.editar",
        "almoxarifado.excluir",
        "notificacoes.visualizar",
      ],
      servicos_gerais: [
        "usuario",
        "sistema.dashboard",
        "almoxarifado.visualizar",
        "almoxarifado.criar",
        "almoxarifado.editar",
        "notificacoes.visualizar",
      ],
      usuario: [
        "usuario",
        "sistema.dashboard",
        "chamados.visualizar_proprios",
        "chamados.criar",
        "notificacoes.visualizar",
      ],
    };

    return legacyPermissions[tipo]?.includes(permission) || false;
  };

  // Funções de acesso específicas
  const canAccessDashboard = (): boolean => {
    // Verificar se o usuário é administrador por função
    const isAdminByRole = user?.funcoes?.some(
      (f: any) => f.nome === "Administrador"
    );

    // Verificar se o usuário é administrador por tipo
    const isAdminByType = user?.tipo === "admin";

    // Permitir acesso apenas para administradores
    return isAdminByRole || isAdminByType || false;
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
    return (
      hasPermission("chamados.visualizar_todos") ||
      hasPermission("chamados.visualizar_proprios")
    );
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
    return (
      hasPermission("requisicoes.visualizar") ||
      hasPermission("requisicoes_compras.visualizar")
    );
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
    return (
      hasPermission("requisicoes.gerenciar") ||
      hasPermission("requisicoes_compras.gerenciar") ||
      hasPermission("requisicoes.aprovar") ||
      hasPermission("requisicoes.rejeitar") ||
      hasPermission("requisicoes.atender")
    );
  };

  const getWarehouseAccess = () => {
    return {
      canView: hasPermission("almoxarifado.visualizar"),
      canEdit: hasPermission("almoxarifado.editar"),
      canCreate: hasPermission("almoxarifado.criar"),
      canDelete: hasPermission("almoxarifado.excluir"),
    };
  };

  // Funções de permissões para avisos
  const canViewNotices = (): boolean => {
    return hasPermission("avisos.visualizar");
  };

  const canCreateNotices = (): boolean => {
    return hasPermission("avisos.criar");
  };

  const canEditNotices = (): boolean => {
    return hasPermission("avisos.editar");
  };

  const canDeleteNotices = (): boolean => {
    return hasPermission("avisos.excluir");
  };

  const canManageAllNotices = (): boolean => {
    return hasPermission("avisos.gerenciar");
  };

  const getNoticesAccess = () => {
    return {
      canView: canViewNotices(),
      canCreate: canCreateNotices(),
      canEdit: canEditNotices(),
      canDelete: canDeleteNotices(),
      canManageAll: canManageAllNotices(),
    };
  };

  // Funções de acesso a relatórios
  const canAccessReports = (): boolean => {
    return (
      hasPermission("relatorios.visualizar") ||
      hasPermission("relatorios.inventario") ||
      hasPermission("relatorios.almoxarifado") ||
      hasPermission("relatorios.chamados") ||
      hasPermission("relatorios.usuarios") ||
      hasPermission("relatorios.gerenciar")
    );
  };

  const canViewInventoryReports = (): boolean => {
    return (
      hasPermission("relatorios.inventario") ||
      hasPermission("relatorios.gerenciar")
    );
  };

  const canViewWarehouseReports = (): boolean => {
    return (
      hasPermission("relatorios.almoxarifado") ||
      hasPermission("relatorios.gerenciar")
    );
  };

  const canViewTicketReports = (): boolean => {
    return (
      hasPermission("relatorios.chamados") ||
      hasPermission("relatorios.gerenciar")
    );
  };

  const canViewUserReports = (): boolean => {
    return (
      hasPermission("relatorios.usuarios") ||
      hasPermission("relatorios.gerenciar")
    );
  };

  const canManageReports = (): boolean => {
    return hasPermission("relatorios.gerenciar");
  };

  const getReportsAccess = () => {
    return {
      canAccess: canAccessReports(),
      canViewInventory: canViewInventoryReports(),
      canViewWarehouse: canViewWarehouseReports(),
      canViewTickets: canViewTicketReports(),
      canViewUsers: canViewUserReports(),
      canManage: canManageReports(),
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
    canViewNotices,
    canCreateNotices,
    canEditNotices,
    canDeleteNotices,
    canManageAllNotices,
    getNoticesAccess,
    canAccessReports,
    canViewInventoryReports,
    canViewWarehouseReports,
    canViewTicketReports,
    canViewUserReports,
    canManageReports,
    getReportsAccess,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
