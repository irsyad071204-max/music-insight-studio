$RootDir = $PSScriptRoot
$BackendDir = Join-Path $RootDir "backend"
$FrontendDir = Join-Path $RootDir "frontend"
$VenvPython = Join-Path $BackendDir "venv\Scripts\python.exe"

Write-Host "=== Menyalakan Gen-Z & Multi-Gen Music Insight Studio ===" -ForegroundColor Cyan

$backendCmd = "Set-Location '$BackendDir'; & '$VenvPython' -m uvicorn app.main:app --reload --port 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCmd

$frontendCmd = "Set-Location '$FrontendDir'; npm run dev -- --port 5173"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd

Start-Sleep -Seconds 3
Start-Process "http://localhost:5173"
