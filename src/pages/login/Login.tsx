import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Monitor, Lock, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const emailLimpo = email.trim().toLowerCase();
    const senhaLimpa = senha.trim();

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
      const userData = await login(emailLimpo, senhaLimpa, rememberMe);

      const userType = userData?.tipo || "usuario";
      const isAdmin =
        userData?.funcoes?.some((f: any) => f.nome === "Administrador") ||
        userType === "admin";

      let redirectPath = "/";
      let description = "Redirecionando...";

      if (userType === "rh") {
        redirectPath = "/warehouse/material-expediente";
        description = "Redirecionando para o almoxarifado...";
      } else if (userType === "servicos_gerais") {
        redirectPath = "/warehouse/material-limpeza";
        description = "Redirecionando para materiais de limpeza...";
      } else if (isAdmin) {
        redirectPath = "/";
        description = "Redirecionando para o dashboard...";
      } else {
        redirectPath = "/tickets";
        description = "Redirecionando para tickets...";
      }

      toast({
        title: "Login realizado com sucesso!",
        variant: "success",
        description,
      });

      navigate(redirectPath);
    } catch (error) {
      console.error("Erro no login:", error);
      let errorMessage = "Credenciais inválidas ou erro no servidor.";
      if (error instanceof Error) {
        errorMessage = error.message;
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
    <div className="min-h-screen w-full flex bg-background">
      {/* Lado Esquerdo - Imagem */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-blue-520 via-blue-600 to-blue-700 overflow-hidden">
        {/* Imagem de fundo */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-100"
          style={{
            backgroundImage: `url(/src/assets/ti-robot.png)`,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        />

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/40 via-blue-700/40 to-blue-900/40" />

        {/* Conteúdo */}
        <div className="relative h-full w-full flex flex-col justify-center items-center p-12 text-white z-10">
          <div className="max-w-xl space-y-8 text-center">
            <h1 className="text-5xl font-bold leading-tight tracking-tight">
              Intranet - Cúria Metropolitana de Manaus
            </h1>

            <p className="text-lg text-blue-50 leading-relaxed">
              Acesse os serviços e recursos da Cúria Metropolitana de Manaus
            </p>
          </div>
        </div>
      </div>

      {/* Lado Direito - Formulário */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Logo Mobile */}
          <div className="lg:hidden flex items-center justify-center mb-8">
            <div className="bg-primary/10 p-3 rounded-full border border-primary/20">
              <Monitor className="h-10 w-10 text-primary" />
            </div>
          </div>

          <Card className="border-2 shadow-xl">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl font-bold text-center">
                Bem-vindo de volta
              </CardTitle>
              <CardDescription className="text-center">
                Entre com suas credenciais para acessar o sistema
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">
                    E-mail
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Insira seu e-mail"
                      className="pl-10 h-11"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Senha
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Insira sua senha"
                      className="pl-10 h-11"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember-me"
                      checked={rememberMe}
                      onCheckedChange={(checked) =>
                        setRememberMe(Boolean(checked))
                      }
                    />
                    <label
                      htmlFor="remember-me"
                      className="text-sm font-medium leading-none cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Lembrar-me
                    </label>
                  </div>
                  <a
                    href="#"
                    className="text-sm text-primary hover:underline font-medium"
                  >
                    Esqueceu a senha?
                  </a>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 mt-6"
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? "Entrando..." : "Entrar"}
                </Button>
              </CardContent>
            </form>

            <div className="px-6 pb-6">
              <p className="text-center text-sm text-muted-foreground">
                Não tem uma conta?{" "}
                <a
                  href="#"
                  className="text-primary hover:underline font-medium"
                >
                  Solicitar acesso
                </a>
              </p>
            </div>
          </Card>

          <p className="text-center text-xs text-muted-foreground">
            © 2025 Cúria Metropolitana de Manaus. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
