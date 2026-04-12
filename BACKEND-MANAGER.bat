@echo off
:menu
cls
echo ========================================
echo   AI Automation Backend Manager
echo ========================================
echo.
echo Current Status:
pm2 status
echo.
echo ========================================
echo 1. Start Backend (if stopped)
echo 2. Stop Backend
echo 3. Restart Backend
echo 4. View Logs
echo 5. Monitor Backend
echo 6. Backend Health Check
echo 7. Exit
echo ========================================
echo.
set /p choice="Choose option (1-7): "

if "%choice%"=="1" goto start
if "%choice%"=="2" goto stop
if "%choice%"=="3" goto restart
if "%choice%"=="4" goto logs
if "%choice%"=="5" goto monitor
if "%choice%"=="6" goto health
if "%choice%"=="7" goto exit
goto menu

:start
echo Starting backend...
cd backend
pm2 start ecosystem.config.js
pm2 save
echo Backend started!
pause
goto menu

:stop
echo Stopping backend...
pm2 stop ai-automation-backend
echo Backend stopped!
pause
goto menu

:restart
echo Restarting backend...
pm2 restart ai-automation-backend
echo Backend restarted!
pause
goto menu

:logs
echo Showing backend logs (Press Ctrl+C to exit)...
pm2 logs ai-automation-backend
pause
goto menu

:monitor
echo Opening PM2 monitor (Press Ctrl+C to exit)...
pm2 monit
pause
goto menu

:health
echo Checking backend health...
curl -s http://localhost:5000/health
echo.
echo Health check complete!
pause
goto menu

:exit
echo Goodbye!
exit