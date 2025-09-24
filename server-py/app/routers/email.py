from fastapi import APIRouter, HTTPException, Depends, status
from typing import List
import os
from ..schemas import (
    EmailConfigCreate, EmailConfigUpdate, EmailConfigOut,
    EmailTestRequest, EmailSendRequest, EmailResponse
)
from ..email_service import EmailService
from ..auth import get_current_user
from ..models import Usuario

router = APIRouter(prefix="/email", tags=["email"])

# Instância do serviço de email
email_service = EmailService()

@router.get("/config", response_model=EmailConfigOut)
async def get_email_config(current_user: Usuario = Depends(get_current_user)):
    """
    Obter configurações atuais de email SMTP.
    Apenas administradores podem acessar.
    """
    if not current_user.is_admin():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas administradores podem acessar as configurações de email"
        )
    
    if not email_service.is_configured():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Configurações de email não encontradas"
        )
    
    return EmailConfigOut(
        smtp_host=os.getenv("SMTP_HOST", ""),
        smtp_port=int(os.getenv("SMTP_PORT", "587")),
        smtp_username=os.getenv("SMTP_USERNAME", ""),
        smtp_use_tls=os.getenv("SMTP_USE_TLS", "true").lower() == "true",
        from_email=os.getenv("SMTP_FROM_EMAIL", ""),
        from_name=os.getenv("SMTP_FROM_NAME", "")
    )

@router.post("/config", response_model=EmailResponse)
async def update_email_config(
    config: EmailConfigCreate,
    current_user: Usuario = Depends(get_current_user)
):
    """
    Atualizar configurações de email SMTP.
    Apenas administradores podem modificar.
    """
    if not current_user.is_admin():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas administradores podem modificar as configurações de email"
        )
    
    try:
        # Atualizar variáveis de ambiente (em produção, isso deveria ser salvo no banco)
        os.environ["SMTP_HOST"] = config.smtp_host
        os.environ["SMTP_PORT"] = str(config.smtp_port)
        os.environ["SMTP_USERNAME"] = config.smtp_username
        os.environ["SMTP_PASSWORD"] = config.smtp_password
        os.environ["SMTP_USE_TLS"] = str(config.smtp_use_tls).lower()
        os.environ["SMTP_FROM_EMAIL"] = config.from_email
        os.environ["SMTP_FROM_NAME"] = config.from_name
        
        # Recriar o serviço de email com as novas configurações
        global email_service
        email_service = EmailService()
        
        return EmailResponse(
            success=True,
            message="Configurações de email atualizadas com sucesso"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro ao atualizar configurações: {str(e)}"
        )

@router.patch("/config", response_model=EmailResponse)
async def partial_update_email_config(
    config: EmailConfigUpdate,
    current_user: Usuario = Depends(get_current_user)
):
    """
    Atualizar parcialmente as configurações de email SMTP.
    Apenas administradores podem modificar.
    """
    if not current_user.is_admin():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas administradores podem modificar as configurações de email"
        )
    
    try:
        # Atualizar apenas os campos fornecidos
        if config.smtp_host is not None:
            os.environ["SMTP_HOST"] = config.smtp_host
        if config.smtp_port is not None:
            os.environ["SMTP_PORT"] = str(config.smtp_port)
        if config.smtp_username is not None:
            os.environ["SMTP_USERNAME"] = config.smtp_username
        if config.smtp_password is not None:
            os.environ["SMTP_PASSWORD"] = config.smtp_password
        if config.smtp_use_tls is not None:
            os.environ["SMTP_USE_TLS"] = str(config.smtp_use_tls).lower()
        if config.from_email is not None:
            os.environ["SMTP_FROM_EMAIL"] = config.from_email
        if config.from_name is not None:
            os.environ["SMTP_FROM_NAME"] = config.from_name
        
        # Recriar o serviço de email com as novas configurações
        global email_service
        email_service = EmailService()
        
        return EmailResponse(
            success=True,
            message="Configurações de email atualizadas parcialmente com sucesso"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro ao atualizar configurações: {str(e)}"
        )

@router.post("/test", response_model=EmailResponse)
async def test_email_connection(
    test_request: EmailTestRequest,
    current_user: Usuario = Depends(get_current_user)
):
    """
    Testar conexão SMTP e enviar email de teste.
    Apenas administradores podem testar.
    """
    if not current_user.is_admin():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas administradores podem testar as configurações de email"
        )
    
    if not email_service.is_configured():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Configurações de email não estão definidas"
        )
    
    try:
        # Testar conexão
        await email_service.test_connection()
        
        # Enviar email de teste
        html_body = f"""
        <html>
            <body>
                <h2>Teste de Configuração SMTP</h2>
                <p><strong>Mensagem:</strong> {test_request.message}</p>
                <p>Este é um email de teste enviado pelo sistema TI Vista Ágil.</p>
                <p><em>Enviado em: {email_service._get_current_datetime()}</em></p>
            </body>
        </html>
        """
        
        await email_service.send_email(
            to_emails=[test_request.to_email],
            subject=test_request.subject,
            body=test_request.message,
            html_body=html_body
        )
        
        return EmailResponse(
            success=True,
            message=f"Email de teste enviado com sucesso para {test_request.to_email}"
        )
    except Exception as e:
        return EmailResponse(
            success=False,
            message=f"Erro ao enviar email de teste: {str(e)}"
        )

@router.post("/send", response_model=EmailResponse)
async def send_email(
    email_request: EmailSendRequest,
    current_user: Usuario = Depends(get_current_user)
):
    """
    Enviar email para múltiplos destinatários.
    Apenas administradores e técnicos podem enviar emails.
    """
    if not (current_user.is_admin() or current_user.is_tecnico()):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas administradores e técnicos podem enviar emails"
        )
    
    if not email_service.is_configured():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Configurações de email não estão definidas"
        )
    
    try:
        await email_service.send_email(
            to_emails=email_request.to_emails,
            subject=email_request.subject,
            body=email_request.body,
            html_body=email_request.html_body,
            cc_emails=email_request.cc_emails,
            bcc_emails=email_request.bcc_emails
        )
        
        recipients_count = len(email_request.to_emails)
        cc_count = len(email_request.cc_emails) if email_request.cc_emails else 0
        bcc_count = len(email_request.bcc_emails) if email_request.bcc_emails else 0
        total_recipients = recipients_count + cc_count + bcc_count
        
        return EmailResponse(
            success=True,
            message=f"Email enviado com sucesso para {total_recipients} destinatário(s)"
        )
    except Exception as e:
        return EmailResponse(
            success=False,
            message=f"Erro ao enviar email: {str(e)}"
        )

@router.get("/status", response_model=EmailResponse)
async def get_email_status(current_user: Usuario = Depends(get_current_user)):
    """
    Verificar status das configurações de email.
    Qualquer usuário autenticado pode verificar.
    """
    if email_service.is_configured():
        try:
            await email_service.test_connection()
            return EmailResponse(
                success=True,
                message="Configurações de email estão funcionando corretamente"
            )
        except Exception as e:
            return EmailResponse(
                success=False,
                message=f"Configurações definidas, mas conexão falhou: {str(e)}"
            )
    else:
        return EmailResponse(
            success=False,
            message="Configurações de email não estão definidas"
        )