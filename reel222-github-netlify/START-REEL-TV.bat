@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 22 first. & pause & exit /b 1)
if not exist "node_modules\next\dist\bin\next" (
  call npm install
  if errorlevel 1 goto failed
)
call npm run build
if errorlevel 1 goto failed
call npm run tv
if errorlevel 1 goto failed
pause
exit /b 0
:failed
echo REEL could not start. Read the error above; make sure port 3000 is free and npm can access the internet.
pause
exit /b 1
