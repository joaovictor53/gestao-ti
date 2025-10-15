# Script para instalar todas as dependências necessárias
# Execute este script se encontrar erros de módulos não encontrados

Write-Host "📦 Instalando dependências do servidor..." -ForegroundColor Green

# Instalar dependências principais
Write-Host "Instalando FastAPI e dependências..." -ForegroundColor Yellow
pip install fastapi uvicorn

Write-Host "Instalando dependências de banco de dados..." -ForegroundColor Yellow
pip install sqlalchemy

Write-Host "Instalando dependências de autenticação..." -ForegroundColor Yellow
pip install python-jose[cryptography] passlib[bcrypt] python-multipart

Write-Host "Instalando dependências de segurança..." -ForegroundColor Yellow
pip install slowapi python-dotenv

Write-Host "Instalando dependências de email..." -ForegroundColor Yellow
pip install python-email-validator

Write-Host "Instalando outras dependências..." -ForegroundColor Yellow
pip install pydantic

Write-Host "✅ Todas as dependências foram instaladas!" -ForegroundColor Green
Write-Host "Agora você pode executar: python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000" -ForegroundColor Cyan
