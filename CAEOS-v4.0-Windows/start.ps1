# CAEOS v4.0 — PowerShell Launcher
# Constitutional AI Engineering Governance OS

$Host.UI.RawUI.WindowTitle = "CAEOS v4.0"

Write-Host ""
Write-Host "  CAEOS v4.0 — Constitutional AI Engineering Governance OS" -ForegroundColor Cyan
Write-Host "  ═══════════════════════════════════════════════════════════" -ForegroundColor DarkCyan
Write-Host ""

# Check Node.js
try {
    $nodeVer = node --version 2>&1
    Write-Host "  [✓] Node.js $nodeVer متوفر" -ForegroundColor Green
} catch {
    Write-Host "  [خطأ] Node.js غير مثبت!" -ForegroundColor Red
    Write-Host "  يرجى تثبيته من: https://nodejs.org" -ForegroundColor Yellow
    Read-Host "اضغط Enter للخروج"
    exit 1
}

# Install deps if missing
if (-not (Test-Path "node_modules")) {
    Write-Host ""
    Write-Host "  [جاري التثبيت] تثبيت المكتبات (مرة واحدة فقط)..." -ForegroundColor Yellow
    npm install --production --silent
    Write-Host "  [✓] تم تثبيت المكتبات" -ForegroundColor Green
}

Write-Host ""
Write-Host "  [جاري التشغيل] CAEOS v4.0 على http://localhost:5000" -ForegroundColor Green
Write-Host "  للإيقاف: Ctrl+C" -ForegroundColor DarkGray
Write-Host ""

node server.js
