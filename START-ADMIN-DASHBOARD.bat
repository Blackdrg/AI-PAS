@echo off
echo ========================================
echo   Starting Admin Dashboard
echo ========================================
echo.
echo Admin Dashboard will be available at:
echo http://localhost:3001
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

cd admin-frontend
npm run dev
