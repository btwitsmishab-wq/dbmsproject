@echo off
echo ========================================
echo    Voting System Frontend Startup
echo ========================================

REM Check if frontend files exist
if not exist "frontend\index.html" (
    echo ERROR: Frontend files not found!
    echo Please run this from the project root directory.
    echo Current directory: %CD%
    pause
    exit /b 1
)

REM Check if backend is running
echo Checking if backend is running...
curl -s http://localhost:4000/api/health >nul 2>&1
if errorlevel 1 (
    echo WARNING: Backend server is not running!
    echo.
    echo Please start the backend first by running:
    echo    start-backend.bat
    echo.
    echo Or manually:
    echo    cd backend
    echo    npm run dev
    echo.
    echo Press any key to continue anyway...
    pause >nul
) else (
    echo Backend server is running ✓
)

REM Open frontend in browser
echo.
echo Opening frontend in your default browser...
echo Frontend URL: file:///%CD%\frontend\index.html
echo.
start frontend/index.html

echo ========================================
echo Frontend opened successfully!
echo.
echo Sample Login Credentials:
echo   Admin: admin@voting.com / admin123
echo   Voter: john@example.com / voter123
echo.
echo If you see "unable to fetch" errors:
echo   1. Make sure backend is running (http://localhost:4000)
echo   2. Check browser console for errors
echo   3. Try hard refresh (Ctrl+F5)
echo ========================================
pause
