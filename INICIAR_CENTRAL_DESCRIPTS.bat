@echo off
title Central de Scripts Planning RH ^& TI - Standalone App
color 0A
echo ============================================================
echo   CENTRAL DE SCRIPTS PLANNING RH ^& TI (STANDALONE WINDOWS)
echo ============================================================
echo.
echo Executando plataforma de automacao e scripts...
echo Abrindo em http://localhost:8080/ ...
echo.

start http://localhost:8080/
npm run dev

pause
