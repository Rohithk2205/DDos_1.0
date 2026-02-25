@echo off
echo ========================================
echo DDoS Protection System - Installation
echo ========================================
echo.

echo Installing Backend Dependencies...
cd backend
call npm install
cd ..
echo ✓ Backend dependencies installed
echo.

echo Installing Frontend Dependencies...
cd frontend
call npm install
cd ..
echo ✓ Frontend dependencies installed
echo.

echo Installing Attack Simulation Dependencies...
cd attack-simulation
call npm install
cd ..
echo ✓ Attack simulation dependencies installed
echo.

echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Next Steps:
echo 1. Make sure Redis is running (port 6379)
echo 2. Make sure MySQL is running (port 3306)
echo 3. Run START.bat to launch the system
echo.
pause
