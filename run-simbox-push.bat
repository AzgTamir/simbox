@echo off
rem Pulls feature/shmargol, commits the USB port number and client id change and pushes it. Log: run-simbox-push.log
setlocal
cd /d "%~dp0"
set LOG=%~dp0run-simbox-push.log
echo SimBox push %date% %time% > "%LOG%"
git checkout feature/shmargol >> "%LOG%" 2>&1
echo CHECKOUT_EXIT=%errorlevel% >> "%LOG%"
git pull --ff-only origin feature/shmargol >> "%LOG%" 2>&1
if errorlevel 1 (echo PULL_FAILED >> "%LOG%" & echo Pull failed, nothing committed. See run-simbox-push.log & pause & exit /b 1)
echo PULL_EXIT=0 >> "%LOG%"
git add -- packages/contracts/src/items/usb-switch.ts packages/contracts/src/dto/usb-switch.dto.ts apps/api/src/usb-switches/usb-port.mapper.ts apps/api/src/usb-switches/usb-port.mapper.spec.ts apps/api/src/sims-api/fake/data/fake-usb-switches.ts apps/api/src/app.lab.e2e.spec.ts apps/web/src/features/usb/UsbSwitchCard.tsx apps/web/src/features/usb/UsbSwitchesPage.test.tsx docs/api-routes.md >> "%LOG%" 2>&1
echo ADD_EXIT=%errorlevel% >> "%LOG%"
git commit -F run-simbox-commit-msg.txt >> "%LOG%" 2>&1
echo COMMIT_EXIT=%errorlevel% >> "%LOG%"
git push origin feature/shmargol >> "%LOG%" 2>&1
echo PUSH_EXIT=%errorlevel% >> "%LOG%"
git status --short >> "%LOG%" 2>&1
git log --oneline -3 >> "%LOG%" 2>&1
echo PUSH_DONE >> "%LOG%"
echo Done. See run-simbox-push.log
timeout /t 8 >nul
