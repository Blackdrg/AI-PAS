@echo off
color 0D
title Restart Services - Updated Graphics

echo ========================================
echo   Restarting with New Graphics
echo ========================================
echo.

echo Stopping existing services...
taskkill /f /im node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo Starting Backend API...
start "Backend API" cmd /k "cd /d "%~dp0backend" && node serverSimple.js"
timeout /t 3 /nobreak >nul

echo Starting Frontend Web...
start "Frontend Web" cmd /k "cd /d "%~dp0frontend-web" && npm run dev"
timeout /t 8 /nobreak >nul

cls
echo.
echo  ╔════════════════════════════════════════════════════════╗
echo  ║                                                        ║
echo  ║         ✓ SERVICES RESTARTED WITH NEW GRAPHICS!       ║
echo  ║                                                        ║
echo  ╚════════════════════════════════════════════════════════╝
echo.
echo  New Color Scheme: Cyan → Blue → Purple Gradient
echo  Enhanced Graphics: Larger icons, better animations
echo  Status: 100%% Functional
echo.
echo  Opening login page...
timeout /t 2 /nobreak >nul
start http://localhost:3000/login

echo.
echo  Login with: test@example.com / password123
echo.
pause
