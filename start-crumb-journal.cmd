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

if not exist .env (
  copy .env.example .env >nul
  echo.
  echo First-time setup: update the owner email, password, and secret in the file that is opening now.
  start "" notepad .env
  echo Save the file, close Notepad, then run this launcher again.
  pause
  exit /b 0
)

if not exist node_modules (
  echo Installing Crumb Journal for the first time...
  call npm install
  if errorlevel 1 goto :error
)

echo Preparing your local journal...
call npm run setup
if errorlevel 1 goto :error

if not exist .next (
  echo Building the journal for first use...
  call npm run build
  if errorlevel 1 goto :error
)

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
