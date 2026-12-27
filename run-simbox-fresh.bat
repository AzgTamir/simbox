@echo off
rem Sets the old demo database aside (it was built with the pre-Nov-4 tables), then starts SimBox. A new demo database is created on start.
setlocal
cd /d "%~dp0"
set LOG=%~dp0run-simbox-freshdb.log
echo SimBox fresh demo db %date% %time% > "%LOG%"
if exist "apps\api\.data\simbox.sqlite" ren "apps\api\.data\simbox.sqlite" "simbox.before-2026-11-04.sqlite" >> "%LOG%" 2>&1
if exist "apps\api\.data\simbox.sqlite" (echo STILL_THERE >> "%LOG%") else (echo MOVED_ASIDE >> "%LOG%")
call "%~dp0run-simbox.bat"
