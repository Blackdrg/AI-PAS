@echo off
echo ========================================
echo Pre-Flight Check
echo AI-Powered Automation Solutions
echo ========================================
echo.

echo Checking prerequisites...
echo.

REM Check Docker
echo [1/4] Checking Docker...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo   ❌ Docker is not installed
    echo   Please install Docker Desktop from https://www.docker.com/products/docker-desktop
    set DOCKER_OK=0
) else (
    docker --version
    echo   ✅ Docker is installed
    set DOCKER_OK=1
)
echo.

REM Check Docker Compose
echo [2/4] Checking Docker Compose...
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo   ❌ Docker Compose is not installed
    set COMPOSE_OK=0
) else (
    docker-compose --version
    echo   ✅ Docker Compose is installed
    set COMPOSE_OK=1
)
echo.

REM Check if Docker is running
echo [3/4] Checking if Docker is running...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo   ❌ Docker is not running
    echo   Please start Docker Desktop
    set DOCKER_RUNNING=0
) else (
    echo   ✅ Docker is running
    set DOCKER_RUNNING=1
)
echo.

REM Check ports
echo [4/4] Checking if required ports are available...
set PORTS_OK=1

netstat -ano | findstr :3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo   ⚠️  Port 3000 is in use
    set PORTS_OK=0
) else (
    echo   ✅ Port 3000 is available
)

netstat -ano | findstr :3001 >nul 2>&1
if %errorlevel% equ 0 (
    echo   ⚠️  Port 3001 is in use
    set PORTS_OK=0
) else (
    echo   ✅ Port 3001 is available
)

netstat -ano | findstr :5000 >nul 2>&1
if %errorlevel% equ 0 (
    echo   ⚠️  Port 5000 is in use
    set PORTS_OK=0
) else (
    echo   ✅ Port 5000 is available
)

netstat -ano | findstr :8501 >nul 2>&1
if %errorlevel% equ 0 (
    echo   ⚠️  Port 8501 is in use
    set PORTS_OK=0
) else (
    echo   ✅ Port 8501 is available
)

netstat -ano | findstr :27017 >nul 2>&1
if %errorlevel% equ 0 (
    echo   ⚠️  Port 27017 is in use
    set PORTS_OK=0
) else (
    echo   ✅ Port 27017 is available
)

echo.
echo ========================================
echo Summary
echo ========================================

if %DOCKER_OK%==1 if %COMPOSE_OK%==1 if %DOCKER_RUNNING%==1 if %PORTS_OK%==1 (
    echo.
    echo ✅ All checks passed!
    echo.
    echo You are ready to deploy. Run QUICK-START.bat to begin.
    echo.
) else (
    echo.
    echo ❌ Some checks failed. Please resolve the issues above.
    echo.
    if %DOCKER_RUNNING%==0 (
        echo Action required: Start Docker Desktop
    )
    if %PORTS_OK%==0 (
        echo Action required: Free up the ports in use or stop conflicting services
    )
    echo.
)

pause
