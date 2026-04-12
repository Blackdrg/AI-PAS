@echo off
echo ========================================
echo AI-Powered Automation Solutions
echo Local Development Launcher
echo ========================================
echo.

echo [1/5] Starting MongoDB with Docker...
docker-compose up -d mongodb
timeout /t 5 /nobreak > nul

echo [2/5] Starting Backend Server...
cd backend
start "Backend API" cmd /k "npm install && npm run dev"
cd ..

echo [3/5] Starting Frontend Web...
cd frontend-web
start "Frontend Web" cmd /k "npm install && npm run dev"
cd ..

echo [4/5] Starting Admin Frontend...
cd admin-frontend
start "Admin Frontend" cmd /k "npm install && npm run dev"
cd ..

echo [5/5] Starting Streamlit Dashboard...
cd streamlit-dashboard
start "Streamlit Dashboard" cmd /k "streamlit run app.py"
cd ..

echo.
echo ========================================
echo All services are starting!
echo ========================================
echo.
echo Please wait 30-60 seconds for all services to start...
echo.
echo Access your applications:
echo   - Frontend Web:      http://localhost:3000
echo   - Admin Panel:       http://localhost:3001
echo   - Streamlit Dashboard: http://localhost:8501
echo   - Backend API:       http://localhost:5000
echo.
echo Opening launcher in 15 seconds...
timeout /t 15 /nobreak > nul
start launcher.html
echo.
echo Press any key to exit this window (services will continue running)...
pause > nul
