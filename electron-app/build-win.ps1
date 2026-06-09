# ============================================================
# CAEOS Desktop - Windows Build Script (PowerShell)
# ============================================================
# Usage: Run from root project directory:
#   .\electron-app\build-win.ps1
# ============================================================

$ErrorActionPreference = "Stop"

$SCRIPT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path
$ROOT_DIR   = Split-Path -Parent $SCRIPT_DIR

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host " CAEOS Desktop - Building for Windows" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan

# -- Step 1: Build Vite frontend --------------------------------
Write-Host ""
Write-Host "[1/4] Building React frontend..." -ForegroundColor Yellow

$VITE_OUT_DIR = Join-Path $SCRIPT_DIR "dist-frontend"
Set-Location $ROOT_DIR

npx vite build --outDir "$VITE_OUT_DIR" --emptyOutDir
if ($LASTEXITCODE -ne 0) { throw "Vite build failed!" }

Write-Host "      [OK] Frontend built -> $VITE_OUT_DIR" -ForegroundColor Green

# -- Step 2: Bundle Express server (CJS) ------------------------
Write-Host ""
Write-Host "[2/4] Bundling Express server..." -ForegroundColor Yellow

$SERVER_OUT_DIR = Join-Path $SCRIPT_DIR "dist-server"
if (-not (Test-Path $SERVER_OUT_DIR)) { New-Item -ItemType Directory -Path $SERVER_OUT_DIR | Out-Null }

npx esbuild "$ROOT_DIR\server.ts" `
  --bundle `
  --platform=node `
  --format=cjs `
  --external:pg `
  --external:electron `
  "--define:__dirname=__dirname" `
  --outfile="$SERVER_OUT_DIR\server.cjs"

if ($LASTEXITCODE -ne 0) { throw "esbuild server bundle failed!" }
Write-Host "      [OK] Server bundled -> dist-server/server.cjs" -ForegroundColor Green

# -- Step 3: Copy public assets into dist-frontend --------------
Write-Host ""
Write-Host "[3/4] Copying public assets..." -ForegroundColor Yellow

$PUBLIC_DIR = Join-Path $ROOT_DIR "public"
if (Test-Path $PUBLIC_DIR) {
    Get-ChildItem -Path $PUBLIC_DIR | ForEach-Object {
        $dest = Join-Path $VITE_OUT_DIR $_.Name
        Copy-Item -Path $_.FullName -Destination $dest -Recurse -Force -ErrorAction SilentlyContinue
    }
    Write-Host "      [OK] Assets copied from public/" -ForegroundColor Green
} else {
    Write-Host "      (no public/ folder found - skipping)" -ForegroundColor Gray
}

# -- Step 4: Install deps & Package with electron-builder -------
Write-Host ""
Write-Host "[4/4] Packaging with electron-builder..." -ForegroundColor Yellow

Set-Location $SCRIPT_DIR

# Install local dependencies if needed
if (-not (Test-Path (Join-Path $SCRIPT_DIR "node_modules"))) {
    Write-Host "      Installing electron-builder dependencies..." -ForegroundColor Gray
    npm install
    if ($LASTEXITCODE -ne 0) { throw "npm install failed!" }
}

# Run electron-builder
npx electron-builder --win zip --x64 --publish=never
if ($LASTEXITCODE -ne 0) { throw "electron-builder failed!" }

Write-Host ""
Write-Host "======================================" -ForegroundColor Green
Write-Host " Build complete! Check release/" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
