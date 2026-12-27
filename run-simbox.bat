@echo off
rem Starts SimBox locally in demo mode (fake SIMS, SQLite). Safe to run again.
setlocal
cd /d "%~dp0"
set COREPACK_ENABLE_DOWNLOAD_PROMPT=0
rem CI=true lets pnpm replace a node_modules folder made by npm without asking
set CI=true
set LOG=%~dp0run-simbox-setup.log
echo SimBox setup %date% %time% > "%LOG%"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install Node 22 or newer from https://nodejs.org and run this again.
  echo NODE_MISSING >> "%LOG%"
  pause
  exit /b 1
)
for /f "tokens=1 delims=v." %%a in ('node -v') do set NODEMAJOR=%%a
node -v >> "%LOG%"
if %NODEMAJOR% LSS 22 (
  echo Node 22 or newer is needed. You have:
  node -v
  echo NODE_TOO_OLD >> "%LOG%"
  pause
  exit /b 1
)

if not exist "apps\api\.env" copy ".env.example" "apps\api\.env" >nul

echo [1/3] Installing packages (first run takes a few minutes)...
call corepack pnpm install >> "%LOG%" 2>&1
if errorlevel 1 (
  echo Install failed. Details are in run-simbox-setup.log
  echo INSTALL_FAILED >> "%LOG%"
  pause
  exit /b 1
)

echo [2/3] Building shared contracts...
call corepack pnpm --filter @simbox/contracts build >> "%LOG%" 2>&1
if errorlevel 1 (
  echo Contracts build failed. Details are in run-simbox-setup.log
  echo BUILD_FAILED >> "%LOG%"
  pause
  exit /b 1
)

echo [3/3] Starting the API and the web app in two new windows...
echo SETUP_OK >> "%LOG%"
start "SimBox API (port 3000)" powershell -NoExit -NoProfile -Command "corepack pnpm --filter @simbox/api dev 2>&1 | Tee-Object -FilePath run-simbox-api.log"
start "SimBox Web (port 5173)" powershell -NoExit -NoProfile -Command "corepack pnpm --filter @simbox/web dev 2>&1 | Tee-Object -FilePath run-simbox-web.log"

echo Waiting for the servers...
timeout /t 20 /nobreak >nul
start "" http://localhost:5173
echo.
echo SimBox is running at http://localhost:5173  (sign in as noa.s, any password)
echo Close the two SimBox windows to stop it.
timeout /t 10 >nul
