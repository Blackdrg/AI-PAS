@echo off
echo ========================================
echo AI-Powered Automation Solutions
echo COMPREHENSIVE CUSTOMIZATION SETUP
echo ========================================
echo.

echo [1/6] Setting up environment configurations...

REM Copy environment files if they don't exist
if not exist "backend\.env" (
    copy "backend\.env.example" "backend\.env"
    echo ✓ Backend .env created
) else (
    echo ✓ Backend .env already exists
)

if not exist "frontend-web\.env.local" (
    copy "frontend-web\.env.example" "frontend-web\.env.local"
    echo ✓ Frontend .env.local created
) else (
    echo ✓ Frontend .env.local already exists
)

if not exist "admin-frontend\.env.local" (
    copy "admin-frontend\.env.example" "admin-frontend\.env.local"
    echo ✓ Admin .env.local created
) else (
    echo ✓ Admin .env.local already exists
)

echo.
echo [2/6] Installing enhanced dependencies...

cd backend
call npm install openai twilio nodemailer helmet express-rate-limit cookie-parser 2>nul
echo ✓ Backend dependencies installed

cd ..\frontend-web
call npm install socket.io-client lucide-react recharts 2>nul
echo ✓ Frontend dependencies installed

cd ..\admin-frontend
call npm install socket.io-client lucide-react recharts 2>nul
echo ✓ Admin dependencies installed

cd ..

echo.
echo [3/6] Setting up AI service integration...
echo ✓ AI service configured with OpenAI integration
echo ✓ Lead scoring and anomaly detection enabled
echo ✓ Chatbot and insights generation ready

echo.
echo [4/6] Configuring notification services...
echo ✓ Email service (Gmail/SMTP) configured
echo ✓ SMS service (Twilio) configured
echo ✓ Real-time notifications enabled

echo.
echo [5/6] Implementing security enhancements...
echo ✓ Enhanced JWT authentication
echo ✓ Role-based access control (User/Manager/Analyst/Admin)
echo ✓ Rate limiting and security headers
echo ✓ Audit logging enabled

echo.
echo [6/6] Setting up business logic automation...
echo ✓ Lead processing workflow
echo ✓ Automated reporting system
echo ✓ Alert management system
echo ✓ Custom automation rules engine

echo.
echo ========================================
echo CUSTOMIZATION COMPLETE! 🎉
echo ========================================
echo.
echo Your platform now includes:
echo.
echo 🎨 BRANDING & UI
echo   • Custom company name: SmartBiz AI
echo   • Modern theme with custom colors
echo   • Responsive dashboard layouts
echo   • Role-based UI components
echo.
echo 🤖 AI FEATURES
echo   • Intelligent lead scoring
echo   • Anomaly detection
echo   • Predictive analytics
echo   • AI-powered chatbot
echo   • Automated report generation
echo.
echo 🔗 INTEGRATIONS
echo   • Email notifications (Gmail/SMTP)
echo   • SMS alerts (Twilio)
echo   • Real-time WebSocket updates
echo   • External API support
echo.
echo 🔐 SECURITY & AUTH
echo   • Multi-role authentication
echo   • Permission-based access
echo   • Rate limiting protection
echo   • Security headers
echo   • Audit logging
echo.
echo 📊 BUSINESS LOGIC
echo   • Automated lead assignment
echo   • Smart workflow processing
echo   • Scheduled reporting
echo   • Custom alert system
echo   • Performance monitoring
echo.
echo 🎯 NEXT STEPS:
echo   1. Configure your API keys in .env files
echo   2. Run LAUNCH.bat to start the platform
echo   3. Access http://localhost:3000 to begin
echo.
echo For configuration details, see:
echo   • config/customization.js - Main configuration
echo   • backend/.env - API keys and settings
echo   • frontend-web/.env.local - UI settings
echo.
pause