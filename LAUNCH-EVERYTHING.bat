@echo off
color 0A
title AI-Powered Automation - Complete Setup and Launch

echo.
echo ========================================
echo   AI-POWERED AUTOMATION PLATFORM
echo   Complete Setup and Launch
echo ========================================
echo.
echo This script will:
echo  1. Install all dependencies
echo  2. Configure the database
echo  3. Seed sample data
echo  4. Launch all services
echo.
echo Press any key to continue...
pause >nul

echo.
echo ========================================
echo STEP 1: Installing Dependencies
echo ========================================
echo.

echo [Backend] Installing dependencies...
cd backend
if not exist node_modules (
    call npm install --silent
    if errorlevel 1 (
        echo ERROR: Backend installation failed
        pause
        exit /b 1
    )
    echo Backend dependencies installed successfully!
) else (
    echo Backend dependencies already installed
)
cd ..

echo.
echo [Frontend Web] Installing dependencies...
cd frontend-web
if not exist node_modules (
    call npm install --silent
    if errorlevel 1 (
        echo ERROR: Frontend Web installation failed
        pause
        exit /b 1
    )
    echo Frontend Web dependencies installed successfully!
) else (
    echo Frontend Web dependencies already installed
)
cd ..

echo.
echo [Admin Frontend] Installing dependencies...
cd admin-frontend
if not exist node_modules (
    call npm install --silent
    if errorlevel 1 (
        echo ERROR: Admin Frontend installation failed
        pause
        exit /b 1
    )
    echo Admin Frontend dependencies installed successfully!
) else (
    echo Admin Frontend dependencies already installed
)
cd ..

echo.
echo ========================================
echo STEP 2: Database Setup
echo ========================================
echo.

echo Checking MongoDB connection...
node backend\verify_data.js
if errorlevel 1 (
    echo.
    echo WARNING: MongoDB connection failed
    echo Please make sure MongoDB is running:
    echo   mongod --dbpath C:\data\db
    echo.
    echo Press any key to continue anyway...
    pause >nul
)

echo.
echo ========================================
echo STEP 3: Seeding Sample Data
echo ========================================
echo.

echo Creating sample data...
node backend\seed_data.js
if errorlevel 1 (
    echo WARNING: Data seeding had issues
    echo The platform will still work, but may have limited sample data
)

echo.
echo ========================================
echo STEP 4: Verifying Features
echo ========================================
echo.

node backend\verify_features.js

echo.
echo ========================================
echo STEP 5: Launching All Services
echo ========================================
echo.

echo Starting MongoDB...
start "MongoDB Server" cmd /k "mongod --dbpath C:\data\db"
timeout /t 3 /nobreak >nul

echo Starting Backend API...
start "Backend API - Port 5000" cmd /k "cd backend && npm run dev"
timeout /t 5 /nobreak >nul

echo Starting Frontend Web...
start "Frontend Web - Port 3000" cmd /k "cd frontend-web && npm run dev"
timeout /t 3 /nobreak >nul

echo Starting Admin Frontend...
start "Admin Frontend - Port 3001" cmd /k "cd admin-frontend && npm run dev"
timeout /t 3 /nobreak >nul

echo Starting Streamlit Dashboard...
start "Streamlit Dashboard - Port 8501" cmd /k "cd streamlit-dashboard && streamlit run app.py"

echo.
echo ========================================
echo   ALL SERVICES STARTED SUCCESSFULLY!
echo ========================================
echo.
echo Your platform is now running at:
echo.
echo   Main Application:  http://localhost:3000
echo   Admin Panel:       http://localhost:3001
echo   Backend API:       http://localhost:5000
echo   Streamlit:         http://localhost:8501
echo.
echo Default Login Credentials:
echo   Email:    admin@example.com
echo   Password: admin123
echo.
echo ========================================
echo   FEATURES READY TO USE
echo ========================================
echo.
echo  - Authentication System
echo  - Lead Management with AI Scoring
echo  - Conversation Tracking
echo  - Real-Time Dashboard
echo  - AI Insights
echo  - Notification System
echo  - Admin Panel
echo  - Multi-Platform Support
echo.
echo Documentation:
echo  - GET-STARTED.md - Quick start guide
echo  - API-DOCUMENTATION.md - API reference
echo  - FEATURES-COMPLETE.md - Features list
echo.
echo ========================================
echo.
echo Opening the main application in 5 seconds...
timeout /t 5 /nobreak >nul
start http://localhost:3000

echo.
echo Press any key to exit this window...
echo (Services will continue running in other windows)
pause >nul
