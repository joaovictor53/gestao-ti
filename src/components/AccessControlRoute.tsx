import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Loader2 } from 'lucide-react'

interface AccessControlRouteProps {
  children: React.ReactNode
  accessType: 'dashboard' | 'inventory' | 'users' | 'warehouse' | 'knowledge'
  redirectTo?: string
}

const AccessControlRoute: React.FC<AccessControlRouteProps> = ({ 
  children, 
  accessType,
  redirectTo = '/tickets' // Redireciona para tickets por padrão
}) => {
  const { 
    isAuthenticated, 
    isLoading, 
    canAccessDashboard,
    canAccessInventory,
    canAccessUsers,
    canAccessWarehouse,
    user
  } = useAuth()

  // Mostrar loading enquanto verifica autenticação
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-muted-foreground">Verificando autenticação...</p>
        </div>
      </div>
    )
  }

  // Redirecionar para login se não autenticado
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Verificar acesso específico baseado no tipo
  let hasAccess = false
  let errorMessage = "Você não tem permissão para acessar esta página."
  
  switch (accessType) {
    case 'dashboard':
      hasAccess = canAccessDashboard()
      errorMessage = "Apenas administradores e técnicos podem acessar o dashboard."
      break
    case 'inventory':
      hasAccess = canAccessInventory()
      errorMessage = "Apenas administradores e técnicos podem acessar o inventário."
      break
    case 'users':
      hasAccess = canAccessUsers()
      errorMessage = "Apenas administradores e técnicos podem gerenciar usuários."
      break
    case 'warehouse':
      hasAccess = canAccessWarehouse()
      errorMessage = "Você não tem permissão para acessar o almoxarifado."
      break
    case 'knowledge':
      hasAccess = true // Base de conhecimento disponível para todos os usuários autenticados
      errorMessage = "Você precisa estar logado para acessar a base de conhecimento."
      break
    default:
      hasAccess = false
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md">
          <h1 className="text-2xl font-bold text-destructive">Acesso Negado</h1>
          <p className="text-muted-foreground">
            {errorMessage}
          </p>
          <p className="text-sm text-muted-foreground">
            Seu tipo de usuário: <span className="font-medium">{user?.tipo || 'usuário'}</span>
          </p>
          <div className="pt-4">
            <Navigate to={redirectTo} replace />
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export default AccessControlRoute