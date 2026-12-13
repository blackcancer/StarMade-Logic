@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js 22 or newer. & pause & exit /b 1)
if not "%~1"=="" (node scripts/start.mjs --game "%~1" & goto done)
if defined STARMADE_DIR (node scripts/start.mjs & goto done)
set /p "STARMADE_DIR=StarMade installation folder (Enter for 2D only): "
node scripts/start.mjs
:done
pause
