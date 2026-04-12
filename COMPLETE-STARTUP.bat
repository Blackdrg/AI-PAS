@echo off
color 0A
title AI-Powered Automation Platform - Complete Startup

echo ========================================
echo   AI-Powered Automation Platform
echo   Complete Startup Script
echo ========================================
echo.

REM Check if MongoDB is installed
echo [1/7] Checking MongoDB...
where mongod >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] MongoDB not found! Please install MongoDB first.
    echo Download from: https://www.mongodb.com/try/download/community
    pause
    exit /b 1
)
echo [OK] MongoDB found

REM Check if Node.js is installed
echo [2/7] Checking Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found! Please install Node.js first.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)
echo [OK] Node.js found

REM Create MongoDB data directory if it doesn't exist
echo [3/7] Setting up MongoDB directory...
if not exist "C:\data\db" (
    mkdir "C:\data\db"
    echo Created MongoDB data directory
)
echo [OK] MongoDB directory ready

REM Install backend dependencies if needed
echo [4/7] Checking backend dependencies...
cd backend
if not exist "node_modules" (
    echo Installing backend dependencies...
    call npm install
) else (
    echo [OK] Backend dependencies already installed
)
cd ..

REM Install frontend dependencies if needed
echo [5/7] Checking frontend dependencies...
cd frontend-web
if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
) else (
    echo [OK] Frontend dependencies already installed
)
cd ..

REM Start MongoDB
echo [6/7] Starting MongoDB...
start "MongoDB Server" cmd /k "mongod --dbpath C:\data\db"
timeout /t 5 /nobreak >nul
echo [OK] MongoDB started

REM Start Backend and create test user
echo [7/7] Starting Backend API...
start "Backend API" cmd /k "cd backend && timeout /t 2 /nobreak >nul && node create-test-user.js && npm run dev"
timeout /t 8 /nobreak >nul
echo [OK] Backend API started

REM Start Frontend
echo Starting Frontend Web Application...
start "Frontend Web" cmd /k "cd frontend-web && npm run dev"
timeout /t 5 /nobreak >nul
echo [OK] Frontend started

echo.
echo ========================================
echo   ALL SERVICES RUNNING!
echo ========================================
echo.
echo Services are available at:
echo   - Backend API:  http://localhost:5000
echo   - Frontend Web: http://localhost:3000
echo.
echo Test Login Credentials:
echo   Email:    test@example.com
echo   Password: password123
echo.
echo Admin Login Credentials:
echo   Email:    admin@example.com
echo   Password: admin123
echo.
echo ========================================
echo.
echo Opening login page in 3 seconds...
timeout /t 3 /nobreak >nul
start http://localhost:3000/login

echo.
echo Press any key to exit this window...
echo (Services will continue running in background)
pause >nul
