@echo off
title AI-Powered Automation Solutions - Full Feature Launcher
color 0A

echo ========================================
echo AI-Powered Automation Solutions
echo Full Feature Launcher
echo ========================================
echo.

:: Check if setup was completed
if not exist "backend\node_modules" (
    echo ERROR: Backend dependencies not installed.
    echo Please run COMPLETE-SETUP-ALL-FEATURES.bat first.
    pause
    exit /b 1
)

if not exist "frontend-web\node_modules" (
    echo ERROR: Frontend Web dependencies not installed.
    echo Please run COMPLETE-SETUP-ALL-FEATURES.bat first.
    pause
    exit /b 1
)

echo Starting all services...
echo.

:: Start MongoDB with Docker
echo Starting MongoDB...
docker run -d --name ai-automation-mongodb -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=password mongo:6.0

:: Wait for MongoDB to start
timeout /t 5 /nobreak >nul

:: Start Backend API
echo Starting Backend API...
start "Backend API" cmd /k "cd backend && npm run dev"

:: Wait for backend to start
timeout /t 10 /nobreak >nul

:: Start Frontend Web
echo Starting Frontend Web...
start "Frontend Web" cmd /k "cd frontend-web && npm run dev"

:: Start Admin Frontend
echo Starting Admin Frontend...
start "Admin Frontend" cmd /k "cd admin-frontend && npm run dev"

:: Start Streamlit Dashboard
echo Starting Streamlit Dashboard...
start "Streamlit Dashboard" cmd /k "cd streamlit-dashboard && streamlit run app.py"

:: Wait for services to initialize
timeout /t 15 /nobreak >nul

echo.
echo ========================================
echo All Services Started Successfully!
echo ========================================
echo.
echo Access your applications:
echo.
echo 🌐 Frontend Web: http://localhost:3000
echo 🔧 Admin Panel: http://localhost:3001
echo 📊 Streamlit Dashboard: http://localhost:8501
echo 🔌 Backend API: http://localhost:5000
echo 📱 Mobile App: Run 'npm start' in frontend-mobile folder
echo 💻 Desktop App: Run 'npm start' in desktop-electron folder
echo.
echo Features Available:
echo ✅ Real-time Analytics Dashboard
echo ✅ AI-Powered Insights
echo ✅ Lead Management System
echo ✅ Notification System
echo ✅ Admin Panel
echo ✅ Multi-platform Support
echo ✅ Anomaly Detection
echo ✅ Live Activity Feed
echo ✅ KPI Tracking
echo ✅ User Management
echo.

:: Open applications in browser
timeout /t 5 /nobreak >nul
start http://localhost:3000
timeout /t 2 /nobreak >nul
start http://localhost:3001
timeout /t 2 /nobreak >nul
start http://localhost:8501

echo Applications opened in your default browser.
echo.
echo Press any key to show service status...
pause >nul

:status_loop
cls
echo ========================================
echo Service Status Monitor
echo ========================================
echo.

:: Check service status
curl -s http://localhost:5000/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend API: RUNNING
) else (
    echo ❌ Backend API: NOT RESPONDING
)

curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend Web: RUNNING
) else (
    echo ❌ Frontend Web: NOT RESPONDING
)

curl -s http://localhost:3001 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Admin Panel: RUNNING
) else (
    echo ❌ Admin Panel: NOT RESPONDING
)

curl -s http://localhost:8501 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Streamlit Dashboard: RUNNING
) else (
    echo ❌ Streamlit Dashboard: NOT RESPONDING
)

docker ps | findstr ai-automation-mongodb >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ MongoDB: RUNNING
) else (
    echo ❌ MongoDB: NOT RUNNING
)

echo.
echo Press 'R' to refresh status, 'Q' to quit, or any other key to continue...
choice /c RQ /n /t 30 /d R >nul
if %errorlevel% equ 1 goto status_loop
if %errorlevel% equ 2 goto end

:end
echo.
echo To stop all services, run STOP-ALL-SERVICES.bat
pause