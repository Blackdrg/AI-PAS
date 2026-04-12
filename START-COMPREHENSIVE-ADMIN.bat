@echo off
echo ========================================
echo  COMPREHENSIVE ADMIN DASHBOARD SETUP
echo ========================================
echo.

echo [1/5] Installing Backend Dependencies...
cd backend
call npm install speakeasy qrcode
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)

echo.
echo [2/5] Installing Admin Frontend Dependencies...
cd ..\admin-frontend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install admin frontend dependencies
    pause
    exit /b 1
)

echo.
echo [3/5] Initializing Database Models...
cd ..\backend
node -e "
const mongoose = require('mongoose');
const SystemSettings = require('./models/SystemSettings');
require('dotenv').config();

async function initializeSettings() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
    await SystemSettings.initializeDefaults();
    console.log('Default settings initialized');
    
    process.exit(0);
  } catch (error) {
    console.error('Initialization failed:', error);
    process.exit(1);
  }
}

initializeSettings();
"

echo.
echo [4/5] Creating Admin User (if not exists)...
node create-admin.js

echo.
echo [5/5] Starting Services...
echo Starting Backend Server...
start "Backend Server" cmd /k "npm run dev"

timeout /t 3 /nobreak > nul

echo Starting Admin Dashboard...
cd ..\admin-frontend
start "Admin Dashboard" cmd /k "npm run dev"

echo.
echo ========================================
echo  COMPREHENSIVE ADMIN DASHBOARD READY!
echo ========================================
echo.
echo Backend Server: http://localhost:5000
echo Admin Dashboard: http://localhost:3001
echo.
echo Login Credentials:
echo Email: blackbeard444@devil.com
echo Password: Admin123!
echo.
echo FEATURES INCLUDED:
echo ✅ Multi-Factor Authentication
echo ✅ User Management with Behavioral Analysis
echo ✅ Security Center with Threat Monitoring
echo ✅ AI-Powered Analytics & Insights
echo ✅ Real-Time System Monitoring
echo ✅ Comprehensive Data Management
echo ✅ Advanced System Settings
echo ✅ Activity Logs & Audit Trail
echo ✅ Notification Center
echo ✅ Command Palette (Ctrl+K)
echo ✅ Voice Commands Support
echo ✅ Dark/Light Theme Toggle
echo ✅ Responsive Design
echo ✅ Real-Time Updates
echo ✅ Export/Import Capabilities
echo.
echo Press any key to open admin dashboard...
pause > nul
start http://localhost:3001