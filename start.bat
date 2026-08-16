@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Opening the frontend directly instead...
  start "" "%~dp0index.html"
  exit /b 0
)
echo Starting BarangayInfra at http://localhost:3000
node "%~dp0server\server.js"
pause
