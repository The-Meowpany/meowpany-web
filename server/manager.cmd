@echo off
title The Meowpany
cd /d "%~dp0"
if exist "%ProgramFiles%\nodejs\node.exe" set "PATH=%ProgramFiles%\nodejs;%PATH%"
if not exist node_modules call npm ci
if not exist ..\node_modules (pushd .. & call npm ci --force & popd)
node admin\server.mjs
if errorlevel 1 pause
