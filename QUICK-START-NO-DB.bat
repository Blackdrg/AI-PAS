@echo off
color 0A
title Quick Start - No MongoDB Required

echo ========================================
echo   Quick Start (Testing Mode)
echo   No MongoDB Required!
echo ========================================
echo.

echo [1/3] Installing Backend Dependencies...
cd backend
if not exist "node_modules" (
    call npm install --silent
)
cd ..

echo [2/3] Installing Frontend Dependencies...
cd frontend-web
if not exist "node_modules" (
    call npm install --silent
)
cd ..

echo [3/3] Starting Services...
echo.

REM Start Backend
echo Starting Backend API...
start "Backend API" cmd /k "cd backend && set SKIP_MONGO=true && npm run dev"
timeout /t 5 /nobreak >nul

REM Start Frontend
echo Starting Frontend Web...
start "Frontend Web" cmd /k "cd frontend-web && npm run dev"
timeout /t 8 /nobreak >nul

echo.
echo ========================================
echo   SERVICES STARTED!
echo ========================================
echo.
echo Backend API:  http://localhost:5000
echo Frontend Web: http://localhost:3000
echo.
echo Opening login page in 5 seconds...
timeout /t 5 /nobreak >nul
start http://localhost:3000/login

echo.
echo Services are running!
echo Press any key to exit (services will continue)
pause >nul
