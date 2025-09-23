import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { getCurrentUser, getAuthToken, logout as apiLogout, type AuthUser } from '@/lib/api'

interface AuthContextType {
  user: AuthUser | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (token: string) => Promise<void>
  logout: () => void
  hasPermission: (requiredType: 'admin' | 'tecnico' | 'usuario' | 'rh' | 'servicos_gerais') => boolean
  canAccessDashboard: () => boolean
  canAccessInventory: () => boolean
  canAccessUsers: () => boolean
  canAccessWarehouse: () => boolean
  getWarehouseAccess: () => 'full' | 'cleaning_only' | 'office_only'
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loadUser = async () => {
    try {
      const token = getAuthToken()
      if (token) {
        const userData = await getCurrentUser(token)
        setUser(userData)
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error)
      // Se houver erro, limpar token inválido
      apiLogout()
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadUser()
  }, [])

  const login = async (token: string) => {
    try {
      console.log('🔐 Login attempt:', {
        tokenReceived: !!token,
        tokenLength: token?.length || 0,
        tokenPreview: token ? `${token.substring(0, 20)}...` : 'No token'
      })
      
      localStorage.setItem('auth_token', token)
      console.log('💾 Token stored in localStorage')
      
      const userData = await getCurrentUser(token)
      console.log('👤 User data received:', userData)
      
      setUser(userData)
      console.log('✅ Login successful')
    } catch (error) {
      console.error('❌ Login failed:', error)
      localStorage.removeItem('auth_token')
      throw error
    }
  }

  const logout = () => {
    apiLogout()
    setUser(null)
  }

  const hasPermission = (requiredType: 'admin' | 'tecnico' | 'usuario' | 'rh' | 'servicos_gerais'): boolean => {
    if (!user) return false
    
    // Hierarquia de permissões: admin > tecnico > usuario
    const userType = user.tipo || 'usuario'
    
    switch (requiredType) {
      case 'admin':
        return userType === 'admin'
      case 'tecnico':
        return userType === 'admin' || userType === 'tecnico'
      case 'usuario':
        return userType === 'admin' || userType === 'tecnico' || userType === 'usuario' || userType === 'rh' || userType === 'servicos_gerais'
      case 'rh':
        return userType === 'admin' || userType === 'rh'
      case 'servicos_gerais':
        return userType === 'admin' || userType === 'servicos_gerais'
      default:
        return false
    }
  }

  // Controle de acesso específico para diferentes seções
  const canAccessDashboard = (): boolean => {
    if (!user) return false
    const userType = user.tipo || 'usuario'
    return userType === 'admin' || userType === 'tecnico'
  }

  const canAccessInventory = (): boolean => {
    if (!user) return false
    const userType = user.tipo || 'usuario'
    return userType === 'admin' || userType === 'tecnico'
  }

  const canAccessUsers = (): boolean => {
    if (!user) return false
    const userType = user.tipo || 'usuario'
    return userType === 'admin' || userType === 'tecnico'
  }

  const canAccessWarehouse = (): boolean => {
    if (!user) return false
    const userType = user.tipo || 'usuario'
    return userType === 'admin' || userType === 'rh' || userType === 'servicos_gerais'
  }

  const getWarehouseAccess = (): 'full' | 'cleaning_only' | 'office_only' => {
    if (!user) return 'office_only'
    const userType = user.tipo || 'usuario'
    
    if (userType === 'admin' || userType === 'rh') {
      return 'full'
    } else if (userType === 'servicos_gerais') {
      return 'cleaning_only'
    }
    // Usuários comuns podem solicitar materiais de expediente
    return 'office_only'
  }

  const isAuthenticated = !!user && !!getAuthToken()

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    hasPermission,
    canAccessDashboard,
    canAccessInventory,
    canAccessUsers,
    canAccessWarehouse,
    getWarehouseAccess,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}