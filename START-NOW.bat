@echo off
echo Starting Backend API...
start "Backend API - Port 5000" cmd /k "cd backend && node server.js"
timeout /t 3 >nul

echo Starting Frontend Web...
start "Frontend Web - Port 3000" cmd /k "cd frontend-web && npm run dev"
timeout /t 3 >nul

echo Starting Admin Frontend...
start "Admin Frontend - Port 3001" cmd /k "cd admin-frontend && npm run dev"

echo.
echo All services are starting...
echo.
echo Backend API: http://localhost:5000
echo Frontend Web: http://localhost:3000
echo Admin Panel: http://localhost:3001
echo.
echo Opening browser in 10 seconds...
timeout /t 10 >nul
start http://localhost:3000
