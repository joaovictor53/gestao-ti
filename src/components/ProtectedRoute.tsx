import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermission?:
    | "admin"
    | "tecnico"
    | "usuario"
    | "rh"
    | "servicos_gerais";
  allowedPermissions?: (
    | "admin"
    | "tecnico"
    | "usuario"
    | "rh"
    | "servicos_gerais"
  )[];
  redirectTo?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredPermission = "usuario",
  allowedPermissions,
  redirectTo = "/login",
}) => {
  const { isAuthenticated, isLoading, hasPermission } = useAuth();

  // Mostrar loading enquanto verifica autenticação
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  // Redirecionar para login se não autenticado
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  // Verificar permissões específicas
  let hasAccess = false;

  if (allowedPermissions) {
    // Se allowedPermissions foi fornecido, verificar se o usuário tem alguma das permissões
    hasAccess = allowedPermissions.some((permission) =>
      hasPermission(permission)
    );
  } else {
    // Comportamento original - verificar permissão única
    hasAccess = hasPermission(requiredPermission);
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-destructive">Acesso Negado</h1>
          <p className="text-muted-foreground">
            Você não tem permissão para acessar esta página.
          </p>
          <p className="text-sm text-muted-foreground">
            {allowedPermissions
              ? `Permissões aceitas: ${allowedPermissions.join(", ")}`
              : `Permissão necessária: ${requiredPermission}`}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
