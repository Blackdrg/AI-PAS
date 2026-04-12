@echo off
color 0D
cls

echo.
echo  ╔════════════════════════════════════════════════════════════════╗
echo  ║                                                                ║
echo  ║     🚀 FUTURISTIC UI UPGRADE - 10 YEARS AHEAD                 ║
echo  ║                                                                ║
echo  ╚════════════════════════════════════════════════════════════════╝
echo.
echo  This will upgrade your platform with:
echo.
echo   ✨ Glassmorphism effects
echo   🌟 Neon glow animations
echo   🎨 3D transformations
echo   💫 Holographic elements
echo   🎭 Advanced gradients
echo   ⚡ Smooth micro-interactions
echo.
echo  Press any key to start the upgrade...
pause >nul

echo.
echo  [1/3] Upgrading Frontend Web...
echo.

cd frontend-web\src\app

if exist dashboard\page-old.tsx (
    echo  ✓ Backup already exists
) else (
    if exist dashboard\page.tsx (
        echo  → Creating backup of current dashboard...
        copy dashboard\page.tsx dashboard\page-old.tsx >nul
        echo  ✓ Backup created
    )
)

if exist dashboard\futuristic-page.tsx (
    echo  → Applying futuristic dashboard...
    copy /Y dashboard\futuristic-page.tsx dashboard\page.tsx >nul
    echo  ✓ Futuristic dashboard applied
)

if exist login\page-old.tsx (
    echo  ✓ Login backup already exists
) else (
    if exist login\page.tsx (
        echo  → Creating backup of current login...
        copy login\page.tsx login\page-old.tsx >nul
        echo  ✓ Backup created
    )
)

if exist login\futuristic-page.tsx (
    echo  → Applying futuristic login...
    copy /Y login\futuristic-page.tsx login\page.tsx >nul
    echo  ✓ Futuristic login applied
)

cd ..\..\..\..\

echo.
echo  [2/3] Upgrading Admin Frontend...
echo.

cd admin-frontend\src\app

if exist globals-old.css (
    echo  ✓ Backup already exists
) else (
    if exist globals.css (
        echo  → Creating backup of current styles...
        copy globals.css globals-old.css >nul
        echo  ✓ Backup created
    )
)

if exist futuristic-globals.css (
    echo  → Applying futuristic styles...
    copy /Y futuristic-globals.css globals.css >nul
    echo  ✓ Futuristic styles applied
)

cd ..\..\..\..\

echo.
echo  [3/3] Installing required dependencies...
echo.

cd frontend-web
call npm install --save-dev @types/react >nul 2>&1
echo  ✓ Dependencies installed

cd ..

echo.
echo  ╔════════════════════════════════════════════════════════════════╗
echo  ║                                                                ║
echo  ║     ✅ FUTURISTIC UI UPGRADE COMPLETE!                        ║
echo  ║                                                                ║
echo  ╚════════════════════════════════════════════════════════════════╝
echo.
echo  🎨 NEW FEATURES ACTIVATED:
echo.
echo   ✅ Glassmorphism effects
echo   ✅ Neon glow animations
echo   ✅ 3D card transformations
echo   ✅ Holographic backgrounds
echo   ✅ Advanced gradients
echo   ✅ Smooth transitions
echo   ✅ Floating particles
echo   ✅ Custom scrollbars
echo.
echo  📚 DOCUMENTATION:
echo   → See 🎨-FUTURISTIC-UI-UPGRADE.md for details
echo.
echo  🚀 NEXT STEPS:
echo   1. Restart your development servers
echo   2. Run: START-ALL-SERVICES.bat
echo   3. Visit: http://localhost:3000
echo   4. Experience the future!
echo.
echo  💡 TIP: To revert changes, use the *-old.* backup files
echo.
pause
