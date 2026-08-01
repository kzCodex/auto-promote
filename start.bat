@echo off
setlocal EnableExtensions
chcp 65001 >nul
title Promote Scheduler

rem Always run from the folder containing this BAT file.
cd /d "%~dp0"

echo [1/4] Checking Node.js...
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js was not found on this computer.
    echo.
    echo Please install Node.js 18 or newer from:
    echo https://nodejs.org/
    echo Then close this window and double-click start.bat again.
    goto :failed
)

for /f "tokens=*" %%V in ('node --version') do set "NODE_VERSION=%%V"
for /f "tokens=1 delims=." %%M in ("%NODE_VERSION:v=%") do set "NODE_MAJOR=%%M"

if %NODE_MAJOR% LSS 18 (
    echo [ERROR] Node.js %NODE_VERSION% is too old.
    echo This project requires Node.js 18 or newer.
    echo Download the current LTS version from https://nodejs.org/
    goto :failed
)
echo [OK] Node.js %NODE_VERSION%
echo.

echo [2/4] Checking project files...
for %%F in ("package.json" "src\index.js" "data\config.json" "data\channel_ids.txt" "data\msg.txt") do (
    if not exist "%%~F" (
        echo [ERROR] Required file not found: %%~F
        goto :failed
    )
)
echo [OK] All required files were found.
echo.

echo [3/4] Checking config.json...
node -e "JSON.parse(require('fs').readFileSync('data/config.json','utf8'))" >nul 2>&1
if errorlevel 1 (
    echo [ERROR] data\config.json is not valid JSON.
    echo Check commas, quotation marks, and property names in the file.
    goto :failed
)
echo [OK] config.json is valid JSON.
echo.

echo [4/4] Starting Scheduler...
echo Press Ctrl+C to stop the program.
echo ==========================================================
echo.

node src\index.js
set "APP_EXIT_CODE=%ERRORLEVEL%"

echo.
if not "%APP_EXIT_CODE%"=="0" (
    echo [ERROR] The program stopped with exit code %APP_EXIT_CODE%.
    goto :failed
)

echo The program has stopped normally.
pause
exit /b 0

:failed
echo.
echo Startup failed. Read the message above, fix the problem, and try again.
pause
exit /b 1
