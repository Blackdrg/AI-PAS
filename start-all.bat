@echo off
echo Starting AI-Powered Automation Solutions for SMEs...

echo Starting MongoDB...
start "MongoDB" mongod --dbpath "C:\data\db"

timeout /t 5 /nobreak > nul

echo Starting Backend Server...
cd backend
start "Backend" npm run dev

echo Starting Frontend Web...
cd ../frontend-web
start "Frontend Web" npm run dev

echo Starting Admin Frontend...
cd ../admin-frontend
start "Admin Frontend" npm run dev

echo Starting Streamlit Dashboard...
cd ../streamlit-dashboard
start "Streamlit Dashboard" streamlit run app.py

echo All services started!
echo.
echo Access URLs:
echo - Frontend Web: http://localhost:3000
echo - Admin Frontend: http://localhost:3001
echo - Streamlit Dashboard: http://localhost:8501
echo - Backend API: http://localhost:5000

echo Opening local launcher in your default browser (Next.js)...
start "Launcher" "http://localhost:3000/launcher"
echo.
echo Press any key to stop all services...
pause > nul

echo Stopping all services...
taskkill /f /im mongod.exe > nul 2>&1
taskkill /f /im node.exe > nul 2>&1
taskkill /f /im streamlit.exe > nul 2>&1
echo All services stopped.
