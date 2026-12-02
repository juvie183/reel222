@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 22 first. & pause & exit /b 1)
if not exist "node_modules\next\dist\bin\next" (
  call npm install
  if errorlevel 1 goto failed
)
call npm run mirror
if errorlevel 1 goto failed
pause
exit /b 0
:failed
echo REEL could not start. Close any old REEL terminal and check the errors above.
pause
exit /b 1
