@echo off
echo Stopping MAITRI Application...

REM Kill all Node.js and npm processes
taskkill /F /IM node.exe 2>nul
taskkill /F /IM npm.exe 2>nul

REM Kill specific ports
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8080"') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173"') do taskkill /F /PID %%a 2>nul

echo MAITRI Application stopped.
pause
