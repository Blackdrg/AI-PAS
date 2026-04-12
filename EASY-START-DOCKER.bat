@echo off
color 0A
title Easy Start with Docker

echo ========================================
echo   AI-Powered Automation Platform
echo   Easy Start with Docker
echo ========================================
echo.

REM Check if Docker is installed
where docker >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker not found!
    echo.
    echo Please install Docker Desktop from:
    echo https://www.docker.com/products/docker-desktop
    echo.
    echo OR run INSTALL-AND-START.bat to install MongoDB manually
    pause
    exit /b 1
)

echo [OK] Docker found!
echo.

REM Start MongoDB with Docker
echo [1/3] Starting MongoDB with Docker...
docker stop mongodb >nul 2>&1
docker rm mongodb >nul 2>&1
docker run -d --name mongodb -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=password mongo:6.0
if %errorlevel% equ 0 (
    echo [OK] MongoDB started in Docker
) else (
    echo [ERROR] Failed to start MongoDB
    pause
    exit /b 1
)
timeout /t 5 /nobreak >nul

REM Start Backend
echo [2/3] Starting Backend API...
cd backend
if not exist "node_modules" (
    echo Installing backend dependencies...
    call npm install
)
start "Backend API" cmd /k "timeout /t 2 /nobreak >nul && node create-test-user.js && npm run dev"
cd ..
timeout /t 8 /nobreak >nul
echo [OK] Backend started

REM Start Frontend
echo [3/3] Starting Frontend Web...
cd frontend-web
if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
)
start "Frontend Web" cmd /k "npm run dev"
cd ..
timeout /t 5 /nobreak >nul
echo [OK] Frontend started

echo.
echo ========================================
echo   ALL SERVICES RUNNING!
echo ========================================
echo.
echo Services:
echo   - MongoDB:      Running in Docker
echo   - Backend API:  http://localhost:5000
echo   - Frontend Web: http://localhost:3000
echo.
echo Login Credentials:
echo   Email:    test@example.com
echo   Password: password123
echo.
echo ========================================
echo.
echo Opening login page...
timeout /t 3 /nobreak >nul
start http://localhost:3000/login

echo.
pause
