@echo off
cd /d "%~dp0"
if exist "%~dp0index.html" (
  start "" "%~dp0index.html"
  exit /b 0
)
echo ERROR: index.html was not found.
echo Please make sure you extracted the entire BarangayInfra folder.
pause
