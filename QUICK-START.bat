@echo off
echo ========================================
echo AI-Powered Automation Solutions for SMEs
echo Quick Start Launcher
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not running!
    echo Please start Docker Desktop and try again.
    echo.
    pause
    exit /b 1
)

echo [1/3] Stopping any existing containers...
docker-compose down 2>nul

echo [2/3] Building and starting all services...
docker-compose up -d --build

echo [3/3] Waiting for services to be ready...
timeout /t 15 /nobreak > nul

echo.
echo ========================================
echo All services are starting!
echo ========================================
echo.
echo Access your applications:
echo   - Frontend Web:      http://localhost:3000
echo   - Admin Panel:       http://localhost:3001
echo   - Streamlit Dashboard: http://localhost:8501
echo   - Backend API:       http://localhost:5000
echo.
echo Opening launcher page...
start http://localhost:3000
echo.
echo Press any key to view logs (Ctrl+C to exit logs)...
pause > nul
docker-compose logs -f
