@echo off
cls
echo.
echo ========================================
echo   AI-Powered Automation Solutions
echo   for Small ^& Medium Businesses
echo ========================================
echo.
echo Starting all services...
echo.

REM Start MongoDB
echo [1/5] Starting MongoDB...
docker-compose up -d mongodb >nul 2>&1
if %errorlevel% neq 0 (
    echo   Warning: MongoDB may already be running or Docker is not available
)
timeout /t 3 /nobreak > nul

REM Start Backend
echo [2/5] Starting Backend API...
cd backend
start /min "Backend API" cmd /c "npm install --legacy-peer-deps >nul 2>&1 && npm run dev"
cd ..

REM Start Frontend Web
echo [3/5] Starting Frontend Web...
cd frontend-web
start /min "Frontend Web" cmd /c "npm install >nul 2>&1 && npm run dev"
cd ..

REM Start Admin Frontend
echo [4/5] Starting Admin Frontend...
cd admin-frontend
start /min "Admin Frontend" cmd /c "npm install >nul 2>&1 && npm run dev"
cd ..

REM Start Streamlit
echo [5/5] Starting Streamlit Dashboard...
cd streamlit-dashboard
start /min "Streamlit Dashboard" cmd /c "streamlit run app.py"
cd ..

echo.
echo ========================================
echo   Services are starting!
echo ========================================
echo.
echo Please wait 30-60 seconds for services to fully initialize...
echo.
echo Your applications will be available at:
echo   - Frontend Web:       http://localhost:3000
echo   - Admin Panel:        http://localhost:3001
echo   - Streamlit Dashboard: http://localhost:8501
echo   - Backend API:        http://localhost:5000
echo.
echo Opening launcher page...
start launcher.html
echo.
echo ========================================
echo.
echo Services are running in the background.
echo Close the command windows to stop services.
echo.
pause
