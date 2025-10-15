import React from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LogOut, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '@/hooks/use-toast'

const UserInfo: React.FC = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()

  const handleLogout = () => {
    logout()
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso.",
    })
    navigate('/login')
  }

  const getRoleColor = (funcoes: any[]) => {
    if (!funcoes || funcoes.length === 0) {
      return 'bg-gray-100 text-gray-800 hover:bg-gray-200'
    }
    
    // Prioridade: Administrador > Técnico > RH > Almoxarifado > Usuário
    if (funcoes.some(f => f.nome === "Administrador")) {
      return 'bg-red-100 text-red-800 hover:bg-red-200'
    }
    if (funcoes.some(f => f.nome === "Técnico")) {
      return 'bg-blue-100 text-blue-800 hover:bg-blue-200'
    }
    if (funcoes.some(f => f.nome === "RH")) {
      return 'bg-purple-100 text-purple-800 hover:bg-purple-200'
    }
    if (funcoes.some(f => f.nome === "Almoxarifado")) {
      return 'bg-orange-100 text-orange-800 hover:bg-orange-200'
    }
    return 'bg-green-100 text-green-800 hover:bg-green-200'
  }

  const getRoleLabel = (funcoes: any[]) => {
    if (!funcoes || funcoes.length === 0) {
      return 'Usuário'
    }
    
    // Prioridade: Administrador > Técnico > RH > Almoxarifado > Usuário
    if (funcoes.some(f => f.nome === "Administrador")) {
      return 'Administrador'
    }
    if (funcoes.some(f => f.nome === "Técnico")) {
      return 'Técnico'
    }
    if (funcoes.some(f => f.nome === "RH")) {
      return 'RH'
    }
    if (funcoes.some(f => f.nome === "Almoxarifado")) {
      return 'Almoxarifado'
    }
    return 'Usuário'
  }

  if (!user) return null

  return (
    <div className="p-4 border-t border-border">
      <div className="flex items-center space-x-3 mb-3">
        <div className="bg-primary/10 p-2 rounded-full">
          <User className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {user.nome}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {user.email}
          </p>
        </div>
      </div>
      
      <div className="flex items-center justify-between mb-3">
        <Badge 
          variant="secondary" 
          className={getRoleColor(user.funcoes || [])}
        >
          {getRoleLabel(user.funcoes || [])}
        </Badge>
      </div>
      
      <Button 
        variant="outline" 
        size="sm" 
        onClick={handleLogout}
        className="w-full"
      >
        <LogOut className="h-4 w-4 mr-2" />
        Sair
      </Button>
    </div>
  )
}

export default UserInfo