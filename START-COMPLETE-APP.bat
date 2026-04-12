@echo off
echo ========================================
echo   Starting Complete Application
echo ========================================
echo.
echo Starting Backend API (Port 5000)...
start "Backend API" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak >nul

echo Starting Admin Dashboard (Port 3001)...
start "Admin Dashboard" cmd /k "cd admin-frontend && npm run dev"
timeout /t 3 /nobreak >nul

echo Starting Frontend Web (Port 3000)...
start "Frontend Web" cmd /k "cd frontend-web && npm run dev"
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo   All Services Started!
echo ========================================
echo.
echo Backend API:        http://localhost:5000
echo Admin Dashboard:    http://localhost:3001
echo Frontend Web:       http://localhost:3000
echo.
echo Press any key to exit this window...
pause >nul
