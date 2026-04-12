@echo off
echo Creating Windows Task to keep backend running permanently...

schtasks /create /tn "AI-Automation-Backend" /tr "pm2 resurrect" /sc onstart /ru "%USERNAME%" /f

echo.
echo ✅ Windows Task created successfully!
echo.
echo The backend will now:
echo - Start automatically when Windows boots
echo - Restart automatically if it crashes
echo - Run permanently in the background
echo.
echo Commands to manage:
echo   pm2 status     - Check if running
echo   pm2 logs       - View logs
echo   pm2 restart 0  - Restart backend
echo   pm2 stop 0     - Stop backend
echo.
pause