@echo off
echo ========================================
echo AI-Powered Automation Solutions Setup
echo Complete Feature Installation
echo ========================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed. Please install Node.js first.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

:: Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: Docker is not installed. Some features may not work.
    echo Download from: https://www.docker.com/products/docker-desktop
)

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: Python is not installed. Streamlit dashboard will not work.
    echo Download from: https://www.python.org/downloads/
)

echo Installing root dependencies...
call npm install

echo.
echo ========================================
echo Setting up Backend (Node.js/Express)
echo ========================================
cd backend
if not exist .env (
    copy .env.example .env
    echo Backend .env file created. Please configure your settings.
)
call npm install
cd ..

echo.
echo ========================================
echo Setting up Frontend Web (Next.js)
echo ========================================
cd frontend-web
if not exist .env.local (
    copy .env.local.example .env.local
    echo Frontend Web .env.local file created.
)
call npm install
cd ..

echo.
echo ========================================
echo Setting up Admin Frontend (Next.js)
echo ========================================
cd admin-frontend
if not exist .env.local (
    copy .env.local.example .env.local
    echo Admin Frontend .env.local file created.
)
call npm install
cd ..

echo.
echo ========================================
echo Setting up Mobile App (React Native)
echo ========================================
cd frontend-mobile
call npm install
cd ..

echo.
echo ========================================
echo Setting up Desktop App (Electron)
echo ========================================
cd desktop-electron
call npm install
cd ..

echo.
echo ========================================
echo Setting up Streamlit Dashboard (Python)
echo ========================================
cd streamlit-dashboard
python -m pip install -r requirements.txt
cd ..

echo.
echo ========================================
echo Building Docker Images
echo ========================================
docker-compose build

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo All components are now ready to use:
echo.
echo 1. Backend API: http://localhost:5000
echo 2. Frontend Web: http://localhost:3000
echo 3. Admin Panel: http://localhost:3001
echo 4. Streamlit Dashboard: http://localhost:8501
echo 5. Mobile App: Use 'npm start' in frontend-mobile folder
echo 6. Desktop App: Use 'npm start' in desktop-electron folder
echo.
echo To start all services:
echo   docker-compose up -d
echo.
echo To start individual services:
echo   Backend: cd backend && npm run dev
echo   Frontend: cd frontend-web && npm run dev
echo   Admin: cd admin-frontend && npm run dev
echo   Streamlit: cd streamlit-dashboard && streamlit run app.py
echo   Mobile: cd frontend-mobile && npm start
echo   Desktop: cd desktop-electron && npm start
echo.
pause