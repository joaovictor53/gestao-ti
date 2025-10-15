import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Settings,
  Send,
  TestTube,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface EmailConfig {
  smtp_host: string;
  smtp_port: number;
  smtp_username: string;
  smtp_use_tls: boolean;
  from_email: string;
  from_name: string;
}

interface EmailTestRequest {
  to_email: string;
  subject: string;
  message: string;
}

interface EmailSendRequest {
  to_emails: string[];
  subject: string;
  body: string;
  html_body?: string;
  cc_emails?: string[];
  bcc_emails?: string[];
}

interface EmailResponse {
  success: boolean;
  message: string;
}

const EmailConfig: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<EmailConfig>({
    smtp_host: "",
    smtp_port: 587,
    smtp_username: "",
    smtp_use_tls: true,
    from_email: "",
    from_name: "",
  });
  const [password, setPassword] = useState("");
  const [testEmail, setTestEmail] = useState<EmailTestRequest>({
    to_email: "",
    subject: "Teste de Configuração SMTP",
    message:
      "Este é um email de teste para verificar se as configurações SMTP estão funcionando corretamente.",
  });
  const [sendEmail, setSendEmail] = useState<EmailSendRequest>({
    to_emails: [],
    subject: "",
    body: "",
    html_body: "",
    cc_emails: [],
    bcc_emails: [],
  });
  const [emailStatus, setEmailStatus] = useState<EmailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [sendLoading, setSendLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      loadEmailConfig();
      checkEmailStatus();
    }
  }, [isOpen]);

  const loadEmailConfig = async () => {
    try {
      const response = await fetch("/api/email/config", {
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setConfig(data);
      } else if (response.status === 404) {
        // Configurações não encontradas - usar valores padrão
        console.log("Configurações de email não encontradas");
      } else {
        throw new Error("Erro ao carregar configurações");
      }
    } catch (error) {
      console.error("Erro ao carregar configurações de email:", error);
    }
  };

  const checkEmailStatus = async () => {
    setStatusLoading(true);
    try {
      const response = await fetch("/api/email/status", {
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setEmailStatus(data);
      }
    } catch (error) {
      console.error("Erro ao verificar status do email:", error);
      setEmailStatus({
        success: false,
        message: "Erro ao verificar status das configurações",
      });
    } finally {
      setStatusLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    setLoading(true);
    try {
      const configData = {
        ...config,
        smtp_password: password,
      };

      const response = await fetch("/api/email/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(configData),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Sucesso",
          description: data.message,
        });
        setPassword(""); // Limpar senha após salvar
        checkEmailStatus(); // Verificar status após salvar
      } else {
        throw new Error(data.detail || "Erro ao salvar configurações");
      }
    } catch (error) {
      toast({
        title: "Erro",
        description:
          error instanceof Error
            ? error.message
            : "Erro ao salvar configurações",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTestEmail = async () => {
    setTestLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/email/test", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(testEmail),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Sucesso",
          description: data.message,
        });
      } else {
        toast({
          title: "Erro no Teste",
          description: data.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao enviar email de teste",
        variant: "destructive",
      });
    } finally {
      setTestLoading(false);
    }
  };

  const handleSendEmail = async () => {
    setSendLoading(true);
    try {
      const emailData = {
        ...sendEmail,
        to_emails: sendEmail.to_emails.filter((email) => email.trim() !== ""),
        cc_emails:
          sendEmail.cc_emails?.filter((email) => email.trim() !== "") || [],
        bcc_emails:
          sendEmail.bcc_emails?.filter((email) => email.trim() !== "") || [],
      };

      const response = await fetch("/api/email/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(emailData),
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Sucesso",
          description: data.message,
        });
        // Limpar formulário após envio
        setSendEmail({
          to_emails: [],
          subject: "",
          body: "",
          html_body: "",
          cc_emails: [],
          bcc_emails: [],
        });
      } else {
        toast({
          title: "Erro no Envio",
          description: data.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao enviar email",
        variant: "destructive",
      });
    } finally {
      setSendLoading(false);
    }
  };

  const getStatusIcon = () => {
    if (statusLoading) return <AlertCircle className="h-4 w-4 animate-spin" />;
    if (!emailStatus) return <XCircle className="h-4 w-4 text-gray-400" />;
    return emailStatus.success ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  const getStatusBadge = () => {
    if (statusLoading) return <Badge variant="secondary">Verificando...</Badge>;
    if (!emailStatus) return <Badge variant="secondary">Não verificado</Badge>;
    return emailStatus.success ? (
      <Badge variant="default" className="bg-green-500">
        Funcionando
      </Badge>
    ) : (
      <Badge variant="destructive">Com problemas</Badge>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Mail className="h-4 w-4" />
          Configurar Email
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configurações de Email SMTP
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Status das Configurações */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                {getStatusIcon()}
                Status das Configurações
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {emailStatus?.message || "Status não verificado"}
                </span>
                <div className="flex items-center gap-2">
                  {getStatusBadge()}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={checkEmailStatus}
                    disabled={statusLoading}
                  >
                    Verificar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="config" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="config">Configuração</TabsTrigger>
              <TabsTrigger value="test">Teste</TabsTrigger>
              <TabsTrigger value="send">Enviar Email</TabsTrigger>
            </TabsList>

            <TabsContent value="config" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Configurações SMTP</CardTitle>
                  <CardDescription>
                    Configure as informações do servidor SMTP para envio de
                    emails
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="smtp_host">Servidor SMTP</Label>
                      <Input
                        id="smtp_host"
                        value={config.smtp_host}
                        onChange={(e) =>
                          setConfig({ ...config, smtp_host: e.target.value })
                        }
                        placeholder="smtp.gmail.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="smtp_port">Porta</Label>
                      <Input
                        id="smtp_port"
                        type="number"
                        value={config.smtp_port}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            smtp_port: parseInt(e.target.value),
                          })
                        }
                        placeholder="587"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="smtp_username">Usuário</Label>
                      <Input
                        id="smtp_username"
                        value={config.smtp_username}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            smtp_username: e.target.value,
                          })
                        }
                        placeholder="seu-email@gmail.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="smtp_password">Senha</Label>
                      <Input
                        id="smtp_password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Digite a senha"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="from_email">Email do Remetente</Label>
                      <Input
                        id="from_email"
                        type="email"
                        value={config.from_email}
                        onChange={(e) =>
                          setConfig({ ...config, from_email: e.target.value })
                        }
                        placeholder="noreply@empresa.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="from_name">Nome do Remetente</Label>
                      <Input
                        id="from_name"
                        value={config.from_name}
                        onChange={(e) =>
                          setConfig({ ...config, from_name: e.target.value })
                        }
                        placeholder="Sistema TI Vista Ágil"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="smtp_use_tls"
                      checked={config.smtp_use_tls}
                      onCheckedChange={(checked) =>
                        setConfig({ ...config, smtp_use_tls: checked })
                      }
                    />
                    <Label htmlFor="smtp_use_tls">Usar TLS/SSL</Label>
                  </div>

                  <Button
                    onClick={handleSaveConfig}
                    disabled={loading}
                    className="w-full"
                  >
                    {loading ? "Salvando..." : "Salvar Configurações"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="test" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TestTube className="h-4 w-4" />
                    Teste de Email
                  </CardTitle>
                  <CardDescription>
                    Envie um email de teste para verificar se as configurações
                    estão funcionando
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="test_email">Email de Destino</Label>
                    <Input
                      id="test_email"
                      type="email"
                      value={testEmail.to_email}
                      onChange={(e) =>
                        setTestEmail({ ...testEmail, to_email: e.target.value })
                      }
                      placeholder="teste@exemplo.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="test_subject">Assunto</Label>
                    <Input
                      id="test_subject"
                      value={testEmail.subject}
                      onChange={(e) =>
                        setTestEmail({ ...testEmail, subject: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="test_message">Mensagem</Label>
                    <Textarea
                      id="test_message"
                      value={testEmail.message}
                      onChange={(e) =>
                        setTestEmail({ ...testEmail, message: e.target.value })
                      }
                      rows={4}
                    />
                  </div>

                  <Button
                    onClick={handleTestEmail}
                    disabled={testLoading}
                    className="w-full"
                  >
                    {testLoading ? "Enviando..." : "Enviar Teste"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="send" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-4 w-4" />
                    Enviar Email
                  </CardTitle>
                  <CardDescription>
                    Envie emails para múltiplos destinatários
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="send_to_emails">
                      Destinatários (separados por vírgula)
                    </Label>
                    <Textarea
                      id="send_to_emails"
                      value={sendEmail.to_emails.join(", ")}
                      onChange={(e) =>
                        setSendEmail({
                          ...sendEmail,
                          to_emails: e.target.value
                            .split(",")
                            .map((email) => email.trim()),
                        })
                      }
                      placeholder="email1@exemplo.com, email2@exemplo.com"
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="send_subject">Assunto</Label>
                    <Input
                      id="send_subject"
                      value={sendEmail.subject}
                      onChange={(e) =>
                        setSendEmail({ ...sendEmail, subject: e.target.value })
                      }
                      placeholder="Assunto do email"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="send_body">Mensagem</Label>
                    <Textarea
                      id="send_body"
                      value={sendEmail.body}
                      onChange={(e) =>
                        setSendEmail({ ...sendEmail, body: e.target.value })
                      }
                      rows={6}
                      placeholder="Conteúdo do email"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="send_cc">CC (opcional)</Label>
                      <Input
                        id="send_cc"
                        value={sendEmail.cc_emails?.join(", ") || ""}
                        onChange={(e) =>
                          setSendEmail({
                            ...sendEmail,
                            cc_emails: e.target.value
                              ? e.target.value
                                  .split(",")
                                  .map((email) => email.trim())
                              : [],
                          })
                        }
                        placeholder="cc@exemplo.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="send_bcc">BCC (opcional)</Label>
                      <Input
                        id="send_bcc"
                        value={sendEmail.bcc_emails?.join(", ") || ""}
                        onChange={(e) =>
                          setSendEmail({
                            ...sendEmail,
                            bcc_emails: e.target.value
                              ? e.target.value
                                  .split(",")
                                  .map((email) => email.trim())
                              : [],
                          })
                        }
                        placeholder="bcc@exemplo.com"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleSendEmail}
                    disabled={sendLoading}
                    className="w-full"
                  >
                    {sendLoading ? "Enviando..." : "Enviar Email"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmailConfig;
