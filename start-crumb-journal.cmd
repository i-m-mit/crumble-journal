@echo off
setlocal
title Crumb Journal

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required before Crumb Journal can start.
  echo Install the current LTS version from https://nodejs.org, then run this file again.
  pause
  exit /b 1
)

where git >nul 2>nul
if errorlevel 1 (
  echo Git is required to update Crumb Journal before it starts.
  echo Install Git from https://git-scm.com, then run this file again.
  pause
  exit /b 1
)

git rev-parse --is-inside-work-tree >nul 2>nul
if errorlevel 1 (
  echo Crumb Journal must be run from its downloaded project folder.
  pause
  exit /b 1
)

echo Checking for the latest Crumb Journal updates...
git pull --ff-only
if errorlevel 1 goto :error

if not exist .env (
  copy .env.example .env >nul
  echo.
  echo First-time setup: update the owner email, password, and secret in the file that is opening now.
  start "" notepad .env
  echo Save the file, close Notepad, then run this launcher again.
  pause
  exit /b 0
)

echo Installing any updated dependencies...
call npm install
if errorlevel 1 goto :error

echo Applying the latest database migrations...
call npx prisma migrate deploy
if errorlevel 1 goto :error

echo Generating database client...
call npm run prisma:generate
if errorlevel 1 goto :error

echo Building the latest journal version...
call npm run build
if errorlevel 1 goto :error

echo Opening Crumb Journal in your browser...
start "" http://localhost:3000
echo Keep this window open while using Crumb Journal.
call npm start
goto :eof

:error
echo.
echo Crumb Journal could not start. Review the message above, then try again.
pause
exit /b 1
