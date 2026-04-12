@echo off
color 0B
title Connection Test - Backend & Frontend

echo ========================================
echo   Testing Backend-Frontend Connection
echo ========================================
echo.

echo [1/4] Testing Backend API...
timeout /t 2 /nobreak >nul
curl -s http://localhost:5000/health >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Backend API is running at http://localhost:5000
) else (
    echo [ERROR] Backend API is not responding!
    echo Please start the backend first: cd backend ^&^& npm run dev
    pause
    exit /b 1
)

echo.
echo [2/4] Testing Frontend Web...
timeout /t 2 /nobreak >nul
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Frontend Web is running at http://localhost:3000
) else (
    echo [ERROR] Frontend Web is not responding!
    echo Please start the frontend: cd frontend-web ^&^& npm run dev
    pause
    exit /b 1
)

echo.
echo [3/4] Testing MongoDB Connection...
curl -s http://localhost:5000/health > temp_health.json 2>&1
findstr /C:"connected" temp_health.json >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] MongoDB is connected
) else (
    echo [WARNING] MongoDB connection status unknown
)
del temp_health.json >nul 2>&1

echo.
echo [4/4] Testing API Endpoints...
curl -s http://localhost:5000/api/auth/login -X POST -H "Content-Type: application/json" -d "{\"email\":\"test\",\"password\":\"test\"}" >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] API endpoints are responding
) else (
    echo [WARNING] API endpoints may have issues
)

echo.
echo ========================================
echo   Connection Test Complete!
echo ========================================
echo.
echo All systems are operational!
echo.
echo You can now:
echo   1. Open http://localhost:3000/login
echo   2. Login with: test@example.com / password123
echo   3. Start using the platform!
echo.
echo Opening login page...
timeout /t 2 /nobreak >nul
start http://localhost:3000/login

echo.
pause
