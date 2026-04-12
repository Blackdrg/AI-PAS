@echo off
echo ========================================
echo   AI Automation - Permanent Backend
echo ========================================

cd /d "%~dp0backend"

echo Installing PM2 globally...
npm install -g pm2

echo Installing backend dependencies...
npm install

echo Starting backend permanently with PM2...
pm2 start ecosystem.config.js

echo Saving PM2 configuration...
pm2 save

echo Setting up PM2 to start on system boot...
pm2 startup

echo ========================================
echo Backend is now running permanently!
echo ========================================
echo.
echo Commands:
echo   pm2 status          - Check status
echo   pm2 logs            - View logs
echo   pm2 restart all     - Restart backend
echo   pm2 stop all        - Stop backend
echo.
pause