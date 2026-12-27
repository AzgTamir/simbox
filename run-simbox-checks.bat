@echo off
rem Removes files the refactor moved, stops running Node processes, installs dependencies, formats, builds the contracts, then runs
rem typecheck, lint and the Jest tests. Results go to run-simbox-checks.log. Safe to run again.
setlocal
cd /d "%~dp0"
set COREPACK_ENABLE_DOWNLOAD_PROMPT=0
set LOG=%~dp0run-simbox-checks.log
echo SimBox checks %date% %time% > "%LOG%"

echo [1/7] Removing files the refactor moved...
echo === REMOVE >> "%LOG%"
if exist "apps\web\src\api\failedRefreshRetry.ts" del /q "apps\web\src\api\failedRefreshRetry.ts" >> "%LOG%" 2>&1
if exist "apps\web\src\api\racks.queries.ts" del /q "apps\web\src\api\racks.queries.ts" >> "%LOG%" 2>&1
if exist "apps\web\src\api\visibleTabPolling.ts" del /q "apps\web\src\api\visibleTabPolling.ts" >> "%LOG%" 2>&1
if exist "apps\web\src\app\PageGate.tsx" del /q "apps\web\src\app\PageGate.tsx" >> "%LOG%" 2>&1
if exist "apps\web\src\features\sites\RoomTools.tsx" del /q "apps\web\src\features\sites\RoomTools.tsx" >> "%LOG%" 2>&1
if exist "apps\web\src\features\switches\Faceplate.tsx" del /q "apps\web\src\features\switches\Faceplate.tsx" >> "%LOG%" 2>&1
if exist "apps\web\src\ui\failedLazyPages.ts" del /q "apps\web\src\ui\failedLazyPages.ts" >> "%LOG%" 2>&1
if exist "apps\web\src\ui\refreshFailedQueries.ts" del /q "apps\web\src\ui\refreshFailedQueries.ts" >> "%LOG%" 2>&1
if exist "apps\web\src\features\switches\portLayout.test.ts" del /q "apps\web\src\features\switches\portLayout.test.ts" >> "%LOG%" 2>&1
if exist "apps\web\src\features\switches\portLayout.ts" del /q "apps\web\src\features\switches\portLayout.ts" >> "%LOG%" 2>&1
if exist "apps\web\src\features\items\RelatedLink.tsx" del /q "apps\web\src\features\items\RelatedLink.tsx" >> "%LOG%" 2>&1
if exist "apps\web\src\features\items\TagChips.tsx" del /q "apps\web\src\features\items\TagChips.tsx" >> "%LOG%" 2>&1
if exist "apps\web\src\features\items\customFields.test.tsx" del /q "apps\web\src\features\items\customFields.test.tsx" >> "%LOG%" 2>&1
if exist "apps\web\src\features\items\metaRows.tsx" del /q "apps\web\src\features\items\metaRows.tsx" >> "%LOG%" 2>&1
if exist "apps\web\src\features\rooms\RoomChips.tsx" del /q "apps\web\src\features\rooms\RoomChips.tsx" >> "%LOG%" 2>&1
if exist "apps\web\src\features\rooms\defaultRoom.ts" del /q "apps\web\src\features\rooms\defaultRoom.ts" >> "%LOG%" 2>&1
if exist "apps\web\src\capabilities\LabContext.tsx" del /q "apps\web\src\capabilities\LabContext.tsx" >> "%LOG%" 2>&1
if exist "apps\web\src\capabilities" rmdir "apps\web\src\capabilities" >> "%LOG%" 2>&1
if exist "apps\web\src\features\items" rmdir "apps\web\src\features\items" >> "%LOG%" 2>&1
if exist "apps\web\src\features\rooms" rmdir "apps\web\src\features\rooms" >> "%LOG%" 2>&1
if exist "apps\web\src\features\admin" rmdir "apps\web\src\features\admin" >> "%LOG%" 2>&1
if exist "apps\web\src\features\permissions" rmdir "apps\web\src\features\permissions" >> "%LOG%" 2>&1
echo REMOVE_DONE >> "%LOG%"

echo [1b/7] Stopping running Node processes (dev servers lock installed files)...
echo === STOP_NODE >> "%LOG%"
taskkill /f /im node.exe >> "%LOG%" 2>&1
timeout /t 3 /nobreak >nul

echo [2/7] Installing dependencies...
echo === INSTALL >> "%LOG%"
call corepack pnpm install >> "%LOG%" 2>&1
echo INSTALL_EXIT=%errorlevel% >> "%LOG%"

echo [3/7] Formatting...
echo === FORMAT >> "%LOG%"
call corepack pnpm exec prettier --write apps/web/src apps/web/package.json apps/web/tsconfig.json apps/web/tsconfig.jest.json apps/web/vite.config.ts apps/web/jest.polyfills.cjs packages/contracts/src packages/contracts/package.json packages/contracts/tsconfig.build.json eslint.config.mjs docs/architecture.md docs/backend-needs.md >> "%LOG%" 2>&1
echo FORMAT_EXIT=%errorlevel% >> "%LOG%"

echo [4/7] Building shared contracts...
echo === CONTRACTS >> "%LOG%"
call corepack pnpm --filter @simbox/contracts build >> "%LOG%" 2>&1
echo CONTRACTS_EXIT=%errorlevel% >> "%LOG%"

echo [5/7] Typecheck...
echo === TYPECHECK >> "%LOG%"
call corepack pnpm -r typecheck >> "%LOG%" 2>&1
echo TYPECHECK_EXIT=%errorlevel% >> "%LOG%"

echo [6/7] Lint...
echo === LINT >> "%LOG%"
call corepack pnpm exec eslint . >> "%LOG%" 2>&1
echo LINT_EXIT=%errorlevel% >> "%LOG%"

echo [7/7] Tests (a few minutes)...
echo === TEST >> "%LOG%"
call corepack pnpm -r --workspace-concurrency=1 test >> "%LOG%" 2>&1
echo TEST_EXIT=%errorlevel% >> "%LOG%"

echo CHECKS_DONE >> "%LOG%"
echo Done. Results are in run-simbox-checks.log
timeout /t 8 >nul
