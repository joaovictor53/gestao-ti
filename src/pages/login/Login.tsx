import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Monitor, Lock, User } from "lucide-react";
import { login as apiLogin } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Limpar e validar os dados antes de enviar
    const emailLimpo = email.trim().toLowerCase();
    const senhaLimpa = senha.trim();

    // Validação básica
    if (!emailLimpo || !senhaLimpa) {
      toast({
        title: "Erro no login",
        description: "Por favor, preencha todos os campos",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    try {
      // Fazer login e obter dados do usuário diretamente da API
      const loginResponse = await apiLogin({
        email: emailLimpo,
        senha: senhaLimpa,
      });

      // Atualizar o contexto de autenticação
      await login(emailLimpo, senhaLimpa);

      // Usar os dados retornados diretamente da API para redirecionamento
      const userData = loginResponse.user;
      const userType = userData?.tipo || "usuario";

      // Verificar se o usuário tem funções de administrador
      const isAdmin =
        userData?.funcoes?.some((f: any) => f.nome === "Administrador") ||
        userType === "admin";
      const isTecnico =
        userData?.funcoes?.some((f: any) => f.nome === "Técnico") ||
        userType === "tecnico";

      let redirectPath = "/";
      let description = "Redirecionando...";

      if (userType === "rh") {
        redirectPath = "/warehouse/material-expediente";
        description = "Redirecionando para o almoxarifado...";
      } else if (userType === "servicos_gerais") {
        redirectPath = "/warehouse/material-limpeza";
        description = "Redirecionando para materiais de limpeza...";
      } else if (isAdmin) {
        // Apenas administradores vão para o dashboard
        redirectPath = "/";
        description = "Redirecionando para o dashboard...";
      } else {
        // Técnicos e outros usuários vão para tickets
        redirectPath = "/tickets";
        description = "Redirecionando para tickets...";
      }

      toast({
        title: "Login realizado com sucesso!",
        description,
      });

      navigate(redirectPath);
    } catch (error) {
      console.error("Erro no login:", error);

      let errorMessage = "Credenciais inválidas";

      if (error instanceof Error) {
        if (error.message.includes("email válido")) {
          errorMessage = "Por favor, insira um endereço de email válido";
        } else if (error.message.includes("Credenciais inválidas")) {
          errorMessage = "Email ou senha incorretos";
        } else {
          errorMessage = error.message;
        }
      }

      toast({
        title: "Erro no login",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted/20 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <Monitor className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Sistema de TI</CardTitle>
          <CardDescription>
            Faça login para acessar o painel administrativo
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Insira seu email"
                  className="pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Insira sua senha"
                  className="pl-10"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" className="rounded" />
                <span className="text-muted-foreground">Lembrar de mim</span>
              </label>
              <a href="#" className="text-primary hover:underline">
                Esqueceu a senha?
              </a>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? "Entrando..." : "Entrar"}
            </Button>

            <Separator />

            <div className="text-center text-sm text-muted-foreground">
              Precisa de ajuda? Entre em contato com o administrador
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default Login;
