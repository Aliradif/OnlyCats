@echo off
echo Starting OnlyCats Frontend...

REM Check if we're in the right directory
if not exist "src\index.html" (
    echo Error: Please run this from the onlycats-app root directory
    pause
    exit /b 1
)

REM Install a simple HTTP server if not available
where python >nul 2>nul
if %ERRORLEVEL% == 0 (
    echo Using Python HTTP server...
    cd src
    python -m http.server 5500
) else (
    echo Python not found. Please install Python or use a different web server.
    echo Alternatively, open src\index.html in your browser.
    pause
)
