# Script de inicialização do backend TI Vista Agil
Write-Host "Iniciando o backend do SGA Arquidiocese..." -ForegroundColor Green
Write-Host ""

# Navegar para o diretório do script
Set-Location $PSScriptRoot

# Verificar se o ambiente virtual existe
if (-not (Test-Path ".venv")) {
    Write-Host "ERRO: Ambiente virtual não encontrado!" -ForegroundColor Red
    Write-Host "Execute primeiro: python -m venv .venv" -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
    exit 1
}

# Ativar o ambiente virtual
Write-Host "Ativando ambiente virtual..." -ForegroundColor Yellow
& ".venv\Scripts\Activate.ps1"

# Verificar se o uvicorn está instalado
try {
    python -c "import uvicorn" 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw "uvicorn não encontrado"
    }
} catch {
    Write-Host "ERRO: uvicorn não está instalado!" -ForegroundColor Red
    Write-Host "Execute: pip install -r requirements.txt" -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
    exit 1
}

# Iniciar o servidor
Write-Host ""
Write-Host "Iniciando servidor FastAPI..." -ForegroundColor Green
Write-Host "URL Local: http://localhost:8000" -ForegroundColor Cyan
Write-Host "URL Rede: http://172.16.0.63:8000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Pressione Ctrl+C para parar o servidor" -ForegroundColor Yellow
Write-Host ""

try {
    python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
} catch {
    Write-Host "Erro ao iniciar o servidor: $_" -ForegroundColor Red
} finally {
    Write-Host ""
    Write-Host "Servidor parado." -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
}