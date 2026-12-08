@echo off
setlocal

set "ROOT=%~dp0"
set "MONGOD=C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe"
if not exist "%MONGOD%" set "MONGOD=C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe"

if not exist "%MONGOD%" (
    echo MongoDB was not found in the expected install folders.
    pause
    exit /b 1
)
if not exist "%ROOT%backend\.venv\Scripts\python.exe" (
    echo Backend Python environment is missing: "%ROOT%backend\.venv"
    pause
    exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
    echo Node.js is required but was not found on PATH.
    pause
    exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
    echo npm is required but was not found on PATH.
    pause
    exit /b 1
)

netstat -ano | findstr /R /C:":27017 .*LISTENING" >nul
if errorlevel 1 (
    start "" "%MONGOD%" --dbpath "%ROOT%backend\data\mongo-local" --bind_ip 127.0.0.1 --port 27017
) else (
    echo MongoDB is already listening on port 27017.
)

netstat -ano | findstr /R /C:":8000 .*LISTENING" >nul
if errorlevel 1 (
    start "VIRATVERSE Backend" /D "%ROOT%backend" cmd.exe /k ".venv\Scripts\python.exe -m uvicorn server:app --host 127.0.0.1 --port 8000"
) else (
    echo Backend is already listening on port 8000.
)

netstat -ano | findstr /R /C:":3000 .*LISTENING" >nul
if errorlevel 1 (
    start "VIRATVERSE Frontend" /D "%ROOT%frontend" cmd.exe /k "npm start"
) else (
    echo Frontend is already listening on port 3000.
)

echo VIRATVERSE services are starting or already running.
echo Open http://localhost:3000 in your browser.
pause
