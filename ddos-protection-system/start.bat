@echo off
echo ========================================
echo   DDoS Protection System - Quick Start
echo ========================================
echo.

echo [1/5] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [2/5] Setting up database...
node scripts/setup.js
if %errorlevel% neq 0 (
    echo ERROR: Database setup failed
    pause
    exit /b 1
)

echo.
echo [3/5] Starting Redis (if available)...
redis-server --daemonize yes 2>nul || echo Redis not found - please start manually

echo.
echo [4/5] Starting DDoS Protection System...
start "DDoS Protection" cmd /k "npm start"

echo.
echo [5/5] Opening dashboard...
timeout /t 3 /nobreak >nul
start http://localhost:3000

echo.
echo ========================================
echo   System Started Successfully!
echo ========================================
echo.
echo Dashboard: http://localhost:3000
echo Admin Login: admin / admin123
echo.
echo To test the system:
echo   npm run simulate
echo.
echo Press any key to exit...
pause >nul