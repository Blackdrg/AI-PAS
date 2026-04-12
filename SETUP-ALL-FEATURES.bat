@echo off
echo ========================================
echo AI-Powered Automation - Complete Setup
echo ========================================
echo.

echo [1/8] Installing Backend Dependencies...
cd backend
if not exist node_modules (
    call npm install
) else (
    echo Backend dependencies already installed
)
cd ..

echo.
echo [2/8] Installing Frontend Web Dependencies...
cd frontend-web
if not exist node_modules (
    call npm install
) else (
    echo Frontend Web dependencies already installed
)
cd ..

echo.
echo [3/8] Installing Admin Frontend Dependencies...
cd admin-frontend
if not exist node_modules (
    call npm install
) else (
    echo Admin Frontend dependencies already installed
)
cd ..

echo.
echo [4/8] Installing Mobile App Dependencies...
cd frontend-mobile
if not exist node_modules (
    call npm install
) else (
    echo Mobile App dependencies already installed
)
cd ..

echo.
echo [5/8] Installing Desktop App Dependencies...
cd desktop-electron
if not exist node_modules (
    call npm install
) else (
    echo Desktop App dependencies already installed
)
cd ..

echo.
echo [6/8] Installing Streamlit Dashboard Dependencies...
cd streamlit-dashboard
pip install -r requirements.txt
cd ..

echo.
echo [7/8] Checking MongoDB Connection...
node backend\verify_data.js

echo.
echo [8/8] Seeding Database with Sample Data...
node backend\seed_data.js

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo All features are now ready to use:
echo - Backend API: http://localhost:5000
echo - Frontend Web: http://localhost:3000
echo - Admin Panel: http://localhost:3001
echo - Streamlit Dashboard: http://localhost:8501
echo.
echo To start all services, run: LAUNCH-ALL-FEATURES.bat
echo.
pause
