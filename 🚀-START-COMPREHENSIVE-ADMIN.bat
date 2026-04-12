@echo off
echo ========================================
echo  STARTING COMPREHENSIVE ADMIN DASHBOARD
echo ========================================
echo.

echo [1/3] Installing Dependencies...
cd backend
call npm install speakeasy qrcode --legacy-peer-deps
cd ..\admin-frontend
call npm install --legacy-peer-deps

echo.
echo [2/3] Starting Backend...
cd ..\backend
start "Backend Server" cmd /k "npm run dev"

timeout /t 3 /nobreak > nul

echo.
echo [3/3] Starting Admin Dashboard...
cd ..\admin-frontend
start "Admin Dashboard" cmd /k "npm run dev"

echo.
echo ========================================
echo  COMPREHENSIVE ADMIN DASHBOARD READY!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Admin Dashboard: http://localhost:3001
echo.
echo Login: blackbeard444@devil.com
echo Password: Admin123!
echo.
timeout /t 5 /nobreak > nul
start http://localhost:3001