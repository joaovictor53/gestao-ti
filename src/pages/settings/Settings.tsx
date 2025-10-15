import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import EmailConfig from "@/components/EmailConfig";
import {
  Settings as SettingsIcon,
  Shield,
  Users,
  Key,
  Database,
  Bell,
  Palette,
  Globe,
  Lock,
  Mail,
} from "lucide-react";
import RolesManagementDialog from "@/components/RolesManagementDialog";
import { useAuth } from "@/contexts/AuthContext";

const Settings: React.FC = () => {
  const { user, hasPermission } = useAuth();

  const settingsCategories = [
    {
      title: "Gerenciamento de Acesso",
      description: "Configure funções, permissões e controle de acesso",
      icon: Shield,
      items: [
        {
          title: "Funções e Permissões",
          description: "Gerencie funções do sistema e suas permissões",
          icon: Key,
          component: (
            <RolesManagementDialog>
              <Button variant="outline" className="w-full justify-start">
                <Key className="mr-2 h-4 w-4" />
                Gerenciar Funções
              </Button>
            </RolesManagementDialog>
          ),
          permission: "funcoes.visualizar",
        },
        {
          title: "Usuários do Sistema",
          description: "Visualize e gerencie usuários cadastrados",
          icon: Users,
          component: (
            <Button variant="outline" className="w-full justify-start" asChild>
              <a href="/users">
                <Users className="mr-2 h-4 w-4" />
                Gerenciar Usuários
              </a>
            </Button>
          ),
          permission: "usuarios.visualizar",
        },
      ],
    },
    {
      title: "Sistema",
      description: "Configurações gerais do sistema",
      icon: SettingsIcon,
      items: [
        {
          title: "Notificações",
          description: "Configure alertas e notificações do sistema",
          icon: Bell,
          component: (
            <Button variant="outline" className="w-full justify-start" disabled>
              <Bell className="mr-2 h-4 w-4" />
              Configurar Notificações
              <Badge variant="secondary" className="ml-auto">
                Em breve
              </Badge>
            </Button>
          ),
          permission: "sistema.configurar",
        },
        {
          title: "Email SMTP",
          description: "Configure servidor de email para envio de notificações",
          icon: Mail,
          component: <EmailConfig />,
          permission: "sistema.configurar",
        },
        {
          title: "Aparência",
          description: "Personalize temas e interface do sistema",
          icon: Palette,
          component: (
            <Button variant="outline" className="w-full justify-start" disabled>
              <Palette className="mr-2 h-4 w-4" />
              Configurar Tema
              <Badge variant="secondary" className="ml-auto">
                Em breve
              </Badge>
            </Button>
          ),
          permission: "sistema.configurar",
        },
      ],
    },
    {
      title: "Dados e Segurança",
      description: "Backup, logs e configurações de segurança",
      icon: Database,
      items: [
        {
          title: "Backup do Sistema",
          description: "Configure backups automáticos dos dados",
          icon: Database,
          component: (
            <Button variant="outline" className="w-full justify-start" disabled>
              <Database className="mr-2 h-4 w-4" />
              Configurar Backup
              <Badge variant="secondary" className="ml-auto">
                Em breve
              </Badge>
            </Button>
          ),
          permission: "sistema.configurar",
        },
        {
          title: "Logs de Auditoria",
          description: "Visualize logs de atividades do sistema",
          icon: Lock,
          component: (
            <Button variant="outline" className="w-full justify-start" disabled>
              <Lock className="mr-2 h-4 w-4" />
              Ver Logs
              <Badge variant="secondary" className="ml-auto">
                Em breve
              </Badge>
            </Button>
          ),
          permission: "sistema.configurar",
        },
      ],
    },
  ];

  const getUserRoleInfo = () => {
    if (!user?.funcoes || user.funcoes.length === 0) {
      return { label: "Usuário", color: "bg-gray-100 text-gray-800" };
    }

    if (user.funcoes.some((f) => f.nome === "Administrador")) {
      return { label: "Administrador", color: "bg-red-100 text-red-800" };
    }
    if (user.funcoes.some((f) => f.nome === "Técnico")) {
      return { label: "Técnico", color: "bg-blue-100 text-blue-800" };
    }
    if (user.funcoes.some((f) => f.nome === "RH")) {
      return { label: "RH", color: "bg-purple-100 text-purple-800" };
    }
    if (user.funcoes.some((f) => f.nome === "Almoxarifado")) {
      return { label: "Almoxarifado", color: "bg-orange-100 text-orange-800" };
    }
    return { label: "Usuário", color: "bg-green-100 text-green-800" };
  };

  const roleInfo = getUserRoleInfo();

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
          <p className="text-muted-foreground">
            Gerencie configurações do sistema, permissões e preferências
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className={roleInfo.color}>
            {roleInfo.label}
          </Badge>
        </div>
      </div>

      {/* User Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Informações do Usuário
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Nome</p>
              <p className="text-lg">{user?.nome}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="text-lg">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Departamento
              </p>
              <p className="text-lg">
                {user?.departamento?.nome || "Não definido"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings Categories */}
      <div className="grid gap-6">
        {settingsCategories.map((category) => (
          <Card key={category.title}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <category.icon className="h-5 w-5" />
                {category.title}
              </CardTitle>
              <CardDescription>{category.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {category.items.map((item, index) => {
                  const hasRequiredPermission =
                    !item.permission || hasPermission(item.permission);

                  if (!hasRequiredPermission) {
                    return null;
                  }

                  return (
                    <div key={item.title}>
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 mt-1">
                          <item.icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <div>
                            <h4 className="font-medium">{item.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {item.description}
                            </p>
                          </div>
                          {item.component}
                        </div>
                      </div>
                      {index < category.items.length - 1 && (
                        <Separator className="mt-4" />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Access Denied Message */}
      {!hasPermission("sistema.configurar") &&
        !hasPermission("funcoes.visualizar") && (
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-orange-800">
                <Lock className="h-5 w-5" />
                <div>
                  <h3 className="font-medium">Acesso Limitado</h3>
                  <p className="text-sm">
                    Você tem acesso limitado às configurações. Entre em contato
                    com um administrador para solicitar permissões adicionais.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
    </div>
  );
};

export default Settings;
