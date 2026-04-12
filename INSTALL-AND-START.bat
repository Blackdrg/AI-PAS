@echo off
color 0E
title MongoDB Installation & Complete Setup

echo ========================================
echo   MongoDB Installation & Setup
echo ========================================
echo.

REM Check if MongoDB is already installed
where mongod >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] MongoDB is already installed!
    goto :start_services
)

echo MongoDB is not installed. Let's install it now...
echo.
echo [OPTION 1] Install MongoDB MSI (Recommended)
echo [OPTION 2] Extract MongoDB ZIP (Portable)
echo [OPTION 3] Skip MongoDB and use Docker
echo.
set /p choice="Enter your choice (1, 2, or 3): "

if "%choice%"=="1" goto :install_msi
if "%choice%"=="2" goto :extract_zip
if "%choice%"=="3" goto :use_docker
goto :invalid_choice

:install_msi
echo.
echo Installing MongoDB from MSI file...
echo This will open the MongoDB installer.
echo.
echo IMPORTANT: During installation:
echo   1. Choose "Complete" installation
echo   2. Install MongoDB as a Service
echo   3. Use default data directory
echo.
pause
start /wait mongodb.msi
echo.
echo MongoDB installation completed!
echo Please restart this script after installation.
pause
exit

:extract_zip
echo.
echo Extracting MongoDB from ZIP file...
if not exist "mongodb" mkdir mongodb
powershell -command "Expand-Archive -Path 'mongodb-windows-x86_64-6.0.14.zip' -DestinationPath 'mongodb' -Force"
echo MongoDB extracted to: %cd%\mongodb
echo.
echo Adding MongoDB to PATH for this session...
set PATH=%cd%\mongodb\mongodb-windows-x86_64-6.0.14\bin;%PATH%
echo.
echo Creating data directory...
if not exist "C:\data\db" mkdir "C:\data\db"
echo [OK] MongoDB is ready!
goto :start_services

:use_docker
echo.
echo Starting MongoDB with Docker...
docker run -d --name mongodb -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=password mongo:6.0
if %errorlevel% equ 0 (
    echo [OK] MongoDB started in Docker!
    timeout /t 5 /nobreak >nul
    goto :start_backend_frontend
) else (
    echo [ERROR] Docker is not available!
    echo Please install Docker or choose option 1 or 2.
    pause
    exit /b 1
)

:invalid_choice
echo Invalid choice! Please run the script again.
pause
exit

:start_services
echo.
echo ========================================
echo   Starting All Services
echo ========================================
echo.

REM Create MongoDB data directory
if not exist "C:\data\db" (
    echo Creating MongoDB data directory...
    mkdir "C:\data\db"
)

REM Start MongoDB
echo [1/3] Starting MongoDB...
start "MongoDB Server" cmd /k "mongod --dbpath C:\data\db"
timeout /t 5 /nobreak >nul
echo [OK] MongoDB started

:start_backend_frontend
REM Install backend dependencies if needed
echo [2/3] Setting up Backend...
cd backend
if not exist "node_modules" (
    echo Installing backend dependencies...
    call npm install
)
echo Starting Backend API and creating test users...
start "Backend API" cmd /k "timeout /t 2 /nobreak >nul && node create-test-user.js && npm run dev"
cd ..
timeout /t 8 /nobreak >nul
echo [OK] Backend started

REM Install frontend dependencies if needed
echo [3/3] Setting up Frontend...
cd frontend-web
if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
)
echo Starting Frontend Web...
start "Frontend Web" cmd /k "npm run dev"
cd ..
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
