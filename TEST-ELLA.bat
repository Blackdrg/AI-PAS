@echo off
echo.
echo ========================================
echo    Testing ELLA Local AI Service
echo ========================================
echo.

cd backend
node test-ella.js

echo.
echo ========================================
echo Press any key to exit...
pause > nul
