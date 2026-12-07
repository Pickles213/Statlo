@echo off
setlocal
cd /d "%~dp0"
echo ========================================
echo Statlo Python Calculation Server
echo ========================================
echo Keep this window open while you calculate.
echo For iPhone, connect your phone and PC to the same private Wi-Fi.
echo In Statlo, open any activity and choose Test connection.
echo.
py -3 -c "import sys; sys.exit(sys.version_info < (3, 10))" >nul 2>&1
if not errorlevel 1 (
    py -3 server.py
) else (
    python -c "import sys; sys.exit(sys.version_info < (3, 10))" >nul 2>&1
    if errorlevel 1 (
        echo Install Python 3.10 or newer, then run this launcher again.
        pause
        exit /b 1
    )
    python server.py
)
pause
