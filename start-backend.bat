@echo off
echo ========================================
echo    Voting System Backend Startup
echo ========================================

REM Check if we're in the right directory
if not exist "backend\package.json" (
    echo ERROR: Backend directory not found!
    echo Please run this from the project root directory.
    echo Current directory: %CD%
    pause
    exit /b 1
)

REM Kill any process using port 4000
echo Checking for processes using port 4000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :4000') do (
    echo Killing process %%a on port 4000...
    taskkill /PID %%a /F >nul 2>&1
)

REM Navigate to backend directory
cd backend

REM Check if node_modules exists, if not install dependencies
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies!
        pause
        exit /b 1
    )
) else (
    echo Dependencies already installed.
)

REM Check if .env exists, if not create it
if not exist ".env" (
    echo Creating .env file...
    call npm run setup
    echo.
    echo IMPORTANT: Please edit .env file with your MySQL credentials!
    echo Opening .env file for editing...
    notepad .env
    echo.
    echo Press any key after editing .env file...
    pause >nul
)

REM Create sample data if needed
echo Checking for sample data...
call npm run sample-data

REM Start the server
echo.
echo Starting backend server...
echo Server will be available at: http://localhost:4000
echo Health check: http://localhost:4000/api/health
echo.
echo Press Ctrl+C to stop the server
echo ========================================
call npm run dev
