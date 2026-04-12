@echo off
echo ========================================
echo Starting All Services
echo ========================================
echo.

echo Starting MongoDB...
start "MongoDB" cmd /k "mongod --dbpath C:\data\db"
timeout /t 5 /nobreak >nul

echo Starting Backend API...
start "Backend API" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak >nul

echo Starting Frontend Web...
start "Frontend Web" cmd /k "cd frontend-web && npm run dev"
timeout /t 3 /nobreak >nul

echo Starting Admin Frontend...
start "Admin Frontend" cmd /k "cd admin-frontend && npm run dev"
timeout /t 3 /nobreak >nul

echo Starting Streamlit Dashboard...
start "Streamlit Dashboard" cmd /k "cd streamlit-dashboard && streamlit run app.py"

echo.
echo ========================================
echo All Services Started!
echo ========================================
echo.
echo Services are running at:
echo - Backend API: http://localhost:5000
echo - Frontend Web: http://localhost:3000
echo - Admin Panel: http://localhost:3001
echo - Streamlit Dashboard: http://localhost:8501
echo.
echo Press any key to open the launcher page...
pause >nul
start http://localhost:3000/launcher
