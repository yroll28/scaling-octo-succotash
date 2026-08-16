@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Please install Node.js 18+ or use OPEN WEBSITE.bat.
  pause
  exit /b 1
)
node "%~dp0server\server.js"
pause
