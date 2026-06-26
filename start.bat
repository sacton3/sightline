@echo off
cd /d "%~dp0"

where pnpm >nul 2>&1
if %errorlevel% neq 0 (
    echo pnpm not found -- installing via npm...
    npm install -g pnpm
)

echo Installing dependencies...
pnpm install

echo Starting Sightline dev server...
pnpm dev
