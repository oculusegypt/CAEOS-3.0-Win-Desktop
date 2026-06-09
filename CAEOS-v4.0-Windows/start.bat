@echo off
chcp 65001 > nul
title CAEOS v4.0 — Constitutional AI Engineering Governance OS

echo.
echo  ██████╗ █████╗ ███████╗ ██████╗ ███████╗
echo  ██╔════╝██╔══██╗██╔════╝██╔═══██╗██╔════╝
echo  ██║     ███████║█████╗  ██║   ██║███████╗
echo  ██║     ██╔══██║██╔══╝  ██║   ██║╚════██║
echo  ╚██████╗██║  ██║███████╗╚██████╔╝███████║
echo   ╚═════╝╚═╝  ╚═╝╚══════╝ ╚═════╝ ╚══════╝
echo.
echo  v4.0 - Constitutional AI Engineering Governance OS
echo  ════════════════════════════════════════════════════
echo.

:: Check Node.js
node --version > nul 2>&1
if errorlevel 1 (
  echo  [خطأ] Node.js غير مثبت!
  echo.
  echo  يرجى تثبيت Node.js من: https://nodejs.org
  echo  ثم أعد تشغيل هذا الملف.
  echo.
  pause
  exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
echo  [✓] Node.js %NODE_VER% متوفر

:: Check if node_modules exist, install if not
if not exist "node_modules" (
  echo.
  echo  [جاري التثبيت] تثبيت المكتبات المطلوبة...
  echo  قد يستغرق هذا دقيقة واحدة في المرة الأولى فقط.
  echo.
  call npm install --production --silent
  if errorlevel 1 (
    echo  [خطأ] فشل تثبيت المكتبات
    pause
    exit /b 1
  )
  echo  [✓] تم تثبيت المكتبات
)

:: Check config file
if not exist "caeos-config.json" (
  echo.
  echo  [تنبيه] لم يُعثر على caeos-config.json
  echo  سيعمل التطبيق في وضع المحاكاة بدون مفاتيح AI
  echo  أنشئ الملف بمفاتيح API للحصول على كامل الميزات
  echo.
)

echo.
echo  [جاري التشغيل] بدء CAEOS v4.0...
echo  سيفتح المتصفح تلقائياً على: http://localhost:5000
echo.
echo  للإيقاف: اضغط Ctrl+C
echo  ════════════════════════════════════════════════════
echo.

node server.js

pause
