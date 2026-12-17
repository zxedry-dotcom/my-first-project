@echo off
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed. Download and install from https://nodejs.org first.
  pause
  exit /b 1
)
if not exist node_modules (
  echo First run: installing dependencies (npm install)...
  call npm install
)
echo Starting Rorng Khmer shop...
echo Storefront : http://localhost:3000/
echo Admin      : http://localhost:3000/admin
echo Close this window or press Ctrl+C to stop the server.
call npm start
pause
