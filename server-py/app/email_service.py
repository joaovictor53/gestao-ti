import os
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
from typing import List, Optional
import logging
from dotenv import load_dotenv

# Carregar variáveis de ambiente
# load_dotenv()  # Temporariamente desabilitado devido a problemas de codificação

logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        self.smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_username = os.getenv("SMTP_USERNAME", "")
        self.smtp_password = os.getenv("SMTP_PASSWORD", "")
        self.smtp_use_tls = os.getenv("SMTP_USE_TLS", "true").lower() == "true"
        self.from_email = os.getenv("SMTP_FROM_EMAIL", "")
        self.from_name = os.getenv("SMTP_FROM_NAME", "Sistema TI Vista Ágil")
    
    def is_configured(self) -> bool:
        """Verifica se o serviço de email está configurado"""
        return bool(
            self.smtp_host and 
            self.smtp_username and 
            self.smtp_password and 
            self.from_email
        )
    
    async def test_connection(self) -> dict:
        """Testa a conexão SMTP"""
        if not self.is_configured():
            return {
                "success": False,
                "message": "Configurações de email não estão completas"
            }
        
        try:
            server = aiosmtplib.SMTP(hostname=self.smtp_host, port=self.smtp_port)
            await server.connect()
            
            if self.smtp_use_tls:
                await server.starttls()
            
            await server.login(self.smtp_username, self.smtp_password)
            await server.quit()
            
            return {
                "success": True,
                "message": "Conexão SMTP estabelecida com sucesso"
            }
        except Exception as e:
            logger.error(f"Erro ao testar conexão SMTP: {str(e)}")
            return {
                "success": False,
                "message": f"Erro na conexão SMTP: {str(e)}"
            }
    
    async def send_email(
        self,
        to_emails: List[str],
        subject: str,
        body: str,
        html_body: Optional[str] = None,
        cc_emails: Optional[List[str]] = None,
        bcc_emails: Optional[List[str]] = None,
        attachments: Optional[List[dict]] = None
    ) -> dict:
        """
        Envia um email
        
        Args:
            to_emails: Lista de emails destinatários
            subject: Assunto do email
            body: Corpo do email em texto plano
            html_body: Corpo do email em HTML (opcional)
            cc_emails: Lista de emails em cópia (opcional)
            bcc_emails: Lista de emails em cópia oculta (opcional)
            attachments: Lista de anexos (opcional)
                Formato: [{"filename": "arquivo.pdf", "content": bytes, "content_type": "application/pdf"}]
        
        Returns:
            dict: {"success": bool, "message": str}
        """
        if not self.is_configured():
            return {
                "success": False,
                "message": "Serviço de email não está configurado"
            }
        
        try:
            # Criar mensagem
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"{self.from_name} <{self.from_email}>"
            msg['To'] = ', '.join(to_emails)
            
            if cc_emails:
                msg['Cc'] = ', '.join(cc_emails)
            
            # Adicionar corpo em texto plano
            text_part = MIMEText(body, 'plain', 'utf-8')
            msg.attach(text_part)
            
            # Adicionar corpo em HTML se fornecido
            if html_body:
                html_part = MIMEText(html_body, 'html', 'utf-8')
                msg.attach(html_part)
            
            # Adicionar anexos se fornecidos
            if attachments:
                for attachment in attachments:
                    part = MIMEBase('application', 'octet-stream')
                    part.set_payload(attachment['content'])
                    encoders.encode_base64(part)
                    part.add_header(
                        'Content-Disposition',
                        f'attachment; filename= {attachment["filename"]}'
                    )
                    msg.attach(part)
            
            # Preparar lista de todos os destinatários
            all_recipients = to_emails.copy()
            if cc_emails:
                all_recipients.extend(cc_emails)
            if bcc_emails:
                all_recipients.extend(bcc_emails)
            
            # Conectar e enviar
            server = aiosmtplib.SMTP(hostname=self.smtp_host, port=self.smtp_port)
            await server.connect()
            
            if self.smtp_use_tls:
                await server.starttls()
            
            await server.login(self.smtp_username, self.smtp_password)
            await server.send_message(msg, recipients=all_recipients)
            await server.quit()
            
            logger.info(f"Email enviado com sucesso para: {', '.join(to_emails)}")
            return {
                "success": True,
                "message": f"Email enviado com sucesso para {len(all_recipients)} destinatário(s)"
            }
            
        except Exception as e:
            logger.error(f"Erro ao enviar email: {str(e)}")
            return {
                "success": False,
                "message": f"Erro ao enviar email: {str(e)}"
            }
    
    async def send_notification_email(
        self,
        to_emails: List[str],
        notification_title: str,
        notification_message: str,
        notification_type: str = "info"
    ) -> dict:
        """
        Envia email de notificação do sistema
        
        Args:
            to_emails: Lista de emails destinatários
            notification_title: Título da notificação
            notification_message: Mensagem da notificação
            notification_type: Tipo da notificação (info, warning, error, success)
        
        Returns:
            dict: {"success": bool, "message": str}
        """
        # Template HTML para notificações
        html_template = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{ font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }}
                .container {{ max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }}
                .header {{ background-color: #2563eb; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 30px; }}
                .notification-type {{ padding: 10px; border-radius: 4px; margin-bottom: 20px; }}
                .info {{ background-color: #dbeafe; border-left: 4px solid #2563eb; }}
                .warning {{ background-color: #fef3c7; border-left: 4px solid #f59e0b; }}
                .error {{ background-color: #fee2e2; border-left: 4px solid #ef4444; }}
                .success {{ background-color: #dcfce7; border-left: 4px solid #22c55e; }}
                .footer {{ background-color: #f8fafc; padding: 20px; text-align: center; color: #64748b; font-size: 14px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>{self.from_name}</h1>
                </div>
                <div class="content">
                    <div class="notification-type {notification_type}">
                        <h2>{notification_title}</h2>
                    </div>
                    <p>{notification_message}</p>
                </div>
                <div class="footer">
                    <p>Esta é uma notificação automática do sistema. Não responda este email.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        # Texto plano como fallback
        text_body = f"""
        {self.from_name}
        
        {notification_title}
        
        {notification_message}
        
        ---
        Esta é uma notificação automática do sistema. Não responda este email.
        """
        
        return await self.send_email(
            to_emails=to_emails,
            subject=f"[{self.from_name}] {notification_title}",
            body=text_body,
            html_body=html_template
        )

# Instância global do serviço de email
email_service = EmailService()