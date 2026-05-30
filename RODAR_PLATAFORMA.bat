@echo off
title Iniciando EduChain...
cd /d "%~dp0"
echo ==========================================
echo    INICIANDO A PLATAFORMA EDUCHAIN...
echo ==========================================
echo.
echo Tentando iniciar com o comando 'py'...
py app.py
if %errorlevel% neq 0 (
    echo.
    echo Tentando iniciar com o comando 'python'...
    python app.py
)
echo.
echo Se o servidor fechou, verifique se ha algum erro acima.
pause
