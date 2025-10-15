@echo off
echo Iniciando o backend do SGA Arquidiocese...
echo.

REM Navegar para o diretório do backend
cd /d "%~dp0"

REM Verificar se o ambiente virtual existe
if not exist ".venv" (
    echo ERRO: Ambiente virtual não encontrado!
    echo Execute primeiro: python -m venv .venv
    pause
    exit /b 1
)

REM Ativar o ambiente virtual
echo Ativando ambiente virtual...
call .venv\Scripts\activate.bat

REM Verificar se o uvicorn está instalado
python -c "import uvicorn" 2>nul
if errorlevel 1 (
    echo ERRO: uvicorn não está instalado!
    echo Execute: pip install -r requirements.txt
    pause
    exit /b 1
)

REM Iniciar o servidor
echo.
echo Iniciando servidor FastAPI...
echo URL Local: http://localhost:8000
echo URL Rede: http://172.16.0.63:8000
echo.
echo Pressione Ctrl+C para parar o servidor
echo.

python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

echo.
echo Servidor parado.
pause