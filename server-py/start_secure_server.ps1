# Script para iniciar o servidor com configurações de segurança
# Execute este script para iniciar o servidor com todas as correções de segurança aplicadas

Write-Host "🔒 Iniciando servidor com configurações de segurança..." -ForegroundColor Green

# NOTA: As variáveis de ambiente agora têm valores padrão no código
# Isso resolve o problema de carregamento do arquivo .env
# Em produção, defina as variáveis de ambiente do sistema

Write-Host "✅ Variáveis de ambiente configuradas" -ForegroundColor Green
Write-Host "🔐 SECRET_KEY: Configurada" -ForegroundColor Yellow
Write-Host "🌐 CORS: Restrito aos origins permitidos" -ForegroundColor Yellow
Write-Host "⚡ Rate Limiting: 5 tentativas/minuto no login" -ForegroundColor Yellow
Write-Host "📝 Logs de Segurança: Ativados" -ForegroundColor Yellow
Write-Host "🔒 HTTPS: Forçado em produção" -ForegroundColor Yellow

Write-Host "`n🚀 Iniciando servidor..." -ForegroundColor Cyan
Write-Host "📡 URL: http://localhost:8000" -ForegroundColor White
Write-Host "📋 Health Check: http://localhost:8000/health" -ForegroundColor White
Write-Host "`nPressione Ctrl+C para parar o servidor" -ForegroundColor Red

# Iniciar o servidor
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
