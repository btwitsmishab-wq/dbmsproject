@echo off
echo ========================================
echo    Online Voting System - Master Start
echo ========================================
echo.

REM Check if we're in the right directory
if not exist "backend\package.json" (
    echo ERROR: Backend directory not found!
    echo Please run this from the project root directory.
    echo Current directory: %CD%
    pause
    exit /b 1
)

if not exist "frontend\index.html" (
    echo ERROR: Frontend files not found!
    echo Please run this from the project root directory.
    echo Current directory: %CD%
    pause
    exit /b 1
)

echo Starting complete voting system...
echo.

REM Step 1: Kill any existing processes on port 4000
echo [1/4] Checking for existing processes on port 4000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :4000') do (
    echo    Killing process %%a on port 4000...
    taskkill /PID %%a /F >nul 2>&1
)

REM Step 2: Setup backend
echo [2/4] Setting up backend...
cd backend

REM Install dependencies if needed
if not exist "node_modules" (
    echo    Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies!
        pause
        exit /b 1
    )
) else (
    echo    Dependencies already installed ✓
)

REM Create .env if needed
if not exist ".env" (
    echo    Creating .env file...
    call npm run setup
    echo.
    echo    IMPORTANT: Please edit .env file with your MySQL credentials!
    echo    Opening .env file for editing...
    notepad .env
    echo.
    echo    Press any key after editing .env file...
    pause >nul
) else (
    echo    .env file exists ✓
)

REM Create sample data
echo    Creating sample data...
call npm run sample-data

REM Step 3: Start backend in background
echo [3/4] Starting backend server...
start "Voting System Backend" cmd /k "npm run dev"

REM Wait a moment for server to start
echo    Waiting for server to start...
timeout /t 3 /nobreak >nul

REM Check if server started successfully
curl -s http://localhost:4000/api/health >nul 2>&1
if errorlevel 1 (
    echo    WARNING: Backend may not have started properly
    echo    Check the backend window for errors
) else (
    echo    Backend server started successfully ✓
)

REM Step 4: Start frontend
echo [4/4] Starting frontend...
cd ..
start frontend/index.html

echo.
echo ========================================
echo    Voting System Started Successfully!
echo ========================================
echo.
echo Backend: http://localhost:4000
echo Frontend: Opened in your browser
echo.
echo Sample Login Credentials:
echo   Admin: admin@voting.com / admin123
echo   Voter: john@example.com / voter123
echo   Voter: jane@example.com / voter123
echo   Voter: mike@example.com / voter123
echo   Voter: sarah@example.com / voter123
echo   Voter: david@example.com / voter123
echo.
echo To stop the system:
echo   1. Close this window
echo   2. Close the "Voting System Backend" window
echo.
echo Press any key to exit...
pause >nul
