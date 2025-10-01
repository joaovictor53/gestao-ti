import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Mail, MessageSquare } from "lucide-react";

const Help: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Ajuda
            <Badge variant="secondary" className="ml-2 text-xs">Acesso livre</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Precisa de suporte? Aqui você encontra links úteis e formas de contato.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="h-4 w-4" />
                <span className="font-medium">Base de Conhecimento</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Consulte artigos e guias passo a passo.
              </p>
              <Button asChild variant="outline">
                <a href="/knowledge">Abrir Base de Conhecimento</a>
              </Button>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="h-4 w-4" />
                <span className="font-medium">Contato</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Se precisar de ajuda, entre em contato com o suporte ou o administrador.
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" asChild>
                  <a href="mailto:suporte@exemplo.com">Enviar Email</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/tickets">Abrir Chamado</a>
                </Button>
              </div>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Help;