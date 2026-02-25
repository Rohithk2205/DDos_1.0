@echo off
echo ========================================
echo DDoS Protection System - Startup Guide
echo ========================================
echo.

echo Step 1: Check if Redis is running...
echo You need Redis on port 6379
echo.
echo If not running, start Redis:
echo   docker run -d -p 6379:6379 redis:latest
echo.
pause

echo Step 2: Check if MySQL is running...
echo You need MySQL on port 3306
echo.
echo If not running, start MySQL:
echo   docker run -d -p 3306:3306 -e MYSQL_ROOT_PASSWORD=password mysql:8.0
echo.
pause

echo Step 3: Starting Backend...
cd backend
start cmd /k "npm start"
cd ..
echo Backend starting on http://localhost:3000
echo.
timeout /t 3

echo Step 4: Starting Frontend Dashboard...
cd frontend
start cmd /k "npm run dev"
cd ..
echo Frontend starting on http://localhost:5173
echo.
timeout /t 3

echo ========================================
echo System Started!
echo ========================================
echo.
echo Backend API: http://localhost:3000
echo Dashboard:   http://localhost:5173
echo.
echo Opening dashboard in browser...
timeout /t 2
start http://localhost:5173
echo.
echo Press any key to exit this window...
pause
