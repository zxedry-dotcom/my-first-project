@echo off
cd /d "%~dp0"
if not exist logs mkdir logs
where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed. Install from https://nodejs.org first.
  pause
  exit /b 1
)
if not exist node_modules (
  echo First run: installing dependencies...
  call npm install
)
:restart
echo [%date% %time%] Rorng Khmer shop starting...
call npm start >> logs\shop-watch.log 2>&1
echo [%date% %time%] Server exited. Restarting in 8 seconds. Close this window to stop.
timeout /t 8 /nobreak >nul
goto restart
