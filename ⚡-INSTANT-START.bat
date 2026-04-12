@echo off
color 0B
title INSTANT START - AI Automation Platform

cls
echo.
echo  ╔════════════════════════════════════════════════════════╗
echo  ║                                                        ║
echo  ║     AI-POWERED AUTOMATION PLATFORM                     ║
echo  ║     INSTANT START - NO SETUP REQUIRED                  ║
echo  ║                                                        ║
echo  ╚════════════════════════════════════════════════════════╝
echo.
echo.

echo [STEP 1/4] Checking Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found! Please install Node.js first.
    pause
    exit /b 1
)
echo [OK] Node.js found
echo.

echo [STEP 2/4] Setting up Backend...
cd backend
if not exist "node_modules" (
    echo Installing dependencies... (this may take a minute)
    call npm install --silent --no-progress
)
echo [OK] Backend ready
cd ..
echo.

echo [STEP 3/4] Setting up Frontend...
cd frontend-web
if not exist "node_modules" (
    echo Installing dependencies... (this may take a minute)
    call npm install --silent --no-progress
)
echo [OK] Frontend ready
cd ..
echo.

echo [STEP 4/4] Starting Services...
echo.

REM Start Backend (Simple Mode)
echo Starting Backend API (Quick Start Mode)...
start "Backend API - AI Automation" cmd /k "cd /d "%cd%\backend" && node serverSimple.js"
timeout /t 3 /nobreak >nul

REM Start Frontend
echo Starting Frontend Web Application...
start "Frontend Web - AI Automation" cmd /k "cd /d "%cd%\frontend-web" && npm run dev"
timeout /t 8 /nobreak >nul

cls
echo.
echo  ╔════════════════════════════════════════════════════════╗
echo  ║                                                        ║
echo  ║              ✓ ALL SERVICES RUNNING!                   ║
echo  ║                                                        ║
echo  ╚════════════════════════════════════════════════════════╝
echo.
echo.
echo  Services Available:
echo  ═══════════════════════════════════════════════════════
echo.
echo   Backend API:   http://localhost:5000
echo   Frontend Web:  http://localhost:3000
echo   Login Page:    http://localhost:3000/login
echo.
echo  ═══════════════════════════════════════════════════════
echo.
echo  Login Credentials:
echo  ═══════════════════════════════════════════════════════
echo.
echo   Regular User:
echo   Email:     test@example.com
echo   Password:  password123
echo.
echo   Admin User:
echo   Email:     admin@example.com
echo   Password:  admin123
echo.
echo  ═══════════════════════════════════════════════════════
echo.
echo  Opening login page in 3 seconds...
echo.

timeout /t 3 /nobreak >nul
start http://localhost:3000/login

echo.
echo  Services are running in background windows.
echo  Close those windows to stop the services.
echo.
echo  Press any key to exit this window...
pause >nul
