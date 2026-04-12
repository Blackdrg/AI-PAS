@echo off
color 0A
echo.
echo ========================================
echo    ELLA - Starting Your AI Assistant
echo ========================================
echo.

cd backend

echo [1/3] Installing dependencies...
call npm install --silent

echo.
echo [2/3] Testing ELLA...
node test-ella.js

echo.
echo [3/3] Starting backend server...
echo.
echo ========================================
echo    ELLA is now running!
echo    Backend: http://localhost:5000
echo ========================================
echo.
echo Press Ctrl+C to stop the server
echo.

npm start
