@echo off
rem Read-only: writes the git branch, remotes and changed files to run-simbox-git.log.
cd /d "%~dp0"
set LOG=%~dp0run-simbox-git.log
echo === BRANCH > "%LOG%"
git branch --show-current >> "%LOG%" 2>&1
echo === REMOTE >> "%LOG%"
git remote -v >> "%LOG%" 2>&1
echo === LAST >> "%LOG%"
git log --oneline -5 >> "%LOG%" 2>&1
echo === STATUS >> "%LOG%"
git status --porcelain=v1 -uall >> "%LOG%" 2>&1
echo === USER >> "%LOG%"
git config user.name >> "%LOG%" 2>&1
git config user.email >> "%LOG%" 2>&1
echo === UPSTREAM >> "%LOG%"
git ls-remote --heads origin >> "%LOG%" 2>&1
echo GIT_DONE >> "%LOG%"
