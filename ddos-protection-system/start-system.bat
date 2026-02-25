@echo off
echo ========================================
echo DDoS Protection System - Startup
echo ========================================
echo.

echo [1/4] Checking Redis...
redis-cli ping >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Redis is not running!
    echo Please start Redis first: redis-server
    pause
    exit /b 1
)
echo Redis: OK

echo.
echo [2/4] Checking MySQL...
mysql -u root -e "SELECT 1" >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: MySQL connection failed
    echo Make sure MySQL is running and credentials are correct
)
echo MySQL: OK

echo.
echo [3/4] Starting Backend Server...
start "DDoS Backend" cmd /k "npm start"
timeout /t 3 >nul

echo.
echo [4/4] Starting Dashboard...
start "DDoS Dashboard" cmd /k "cd dashboard && npm start"

echo.
echo ========================================
echo System Started Successfully!
echo ========================================
echo Backend: http://localhost:3000
echo Dashboard: http://localhost:3001
echo.
echo Login with: admin / admin123
echo ========================================
pause
