@echo off
title AI-Powered Automation Solutions - Stop All Services
color 0C

echo ========================================
echo AI-Powered Automation Solutions
echo Stopping All Services
echo ========================================
echo.

echo Stopping Node.js processes...
taskkill /f /im node.exe >nul 2>&1

echo Stopping MongoDB...
taskkill /f /im mongod.exe >nul 2>&1

echo Stopping Python processes (Streamlit)...
taskkill /f /im python.exe >nul 2>&1

echo Stopping Docker containers...
docker stop ai-automation-mongodb >nul 2>&1
docker rm ai-automation-mongodb >nul 2>&1

echo Stopping Docker Compose services...
docker-compose down >nul 2>&1

echo.
echo ========================================
echo All Services Stopped Successfully!
echo ========================================
echo.
echo All running services have been terminated:
echo ❌ Backend API (Node.js)
echo ❌ Frontend Web (Next.js)
echo ❌ Admin Panel (Next.js)
echo ❌ MongoDB Database
echo ❌ Streamlit Dashboard (Python)
echo ❌ Docker Services
echo.
echo To restart services, run COMPLETE-STARTUP.bat
echo.
pause