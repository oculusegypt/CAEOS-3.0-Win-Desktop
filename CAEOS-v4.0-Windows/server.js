#!/usr/bin/env node
/**
 * CAEOS v4.0 — Windows Portable Launcher
 * يشغّل السيرفر المحلي ويفتح المتصفح تلقائياً
 */
const path = require('path');
const fs   = require('fs');
const http = require('http');

const PORT = 5000;
process.env.PORT              = String(PORT);
process.env.NODE_ENV          = 'production';
process.env.ELECTRON_DIST_PATH = path.join(__dirname, 'dist-frontend');

// ── Load API keys from caeos-config.json ────────────────────────────────
const cfgPath = path.join(__dirname, 'caeos-config.json');
if (fs.existsSync(cfgPath)) {
  try {
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
    if (cfg.dashscopeApiKey) process.env.DASHSCOPE_API_KEY = cfg.dashscopeApiKey;
    if (cfg.geminiApiKey)    process.env.GEMINI_API_KEY    = cfg.geminiApiKey;
    if (cfg.elevenLabsKey)   process.env.ELEVENLABS_KEY    = cfg.elevenLabsKey;
    if (cfg.googleTtsKey)    process.env.GOOGLE_TTS_KEY    = cfg.googleTtsKey;
    console.log('[CAEOS] ✓ مفاتيح API محملة من caeos-config.json');
  } catch(e) {
    console.warn('[CAEOS] تحذير: فشل قراءة caeos-config.json:', e.message);
  }
}

// ── Start bundled server ─────────────────────────────────────────────────
const serverPath = path.join(__dirname, 'dist-server', 'server.cjs');
if (!fs.existsSync(serverPath)) {
  console.error('[CAEOS] خطأ: لم يُعثر على dist-server/server.cjs');
  process.exit(1);
}

console.log('[CAEOS] 🚀 بدء تشغيل CAEOS v4.0 على المنفذ', PORT, '...');
require(serverPath);

// ── Wait for server then open browser ────────────────────────────────────
function waitAndOpen(retries) {
  if (retries <= 0) {
    console.log('[CAEOS] افتح المتصفح يدوياً: http://localhost:' + PORT);
    return;
  }
  const req = http.get('http://127.0.0.1:' + PORT + '/api/health', (res) => {
    console.log('[CAEOS] ✓ السيرفر جاهز! http://localhost:' + PORT);
    openBrowser('http://localhost:' + PORT);
  });
  req.on('error', () => setTimeout(() => waitAndOpen(retries - 1), 600));
  req.setTimeout(500, () => { req.destroy(); setTimeout(() => waitAndOpen(retries - 1), 600); });
}

function openBrowser(url) {
  try {
    const { exec } = require('child_process');
    if (process.platform === 'win32')  exec('start "" "' + url + '"');
    else if (process.platform === 'darwin') exec('open "' + url + '"');
    else exec('xdg-open "' + url + '"');
  } catch(e) { /* silent */ }
}

setTimeout(() => waitAndOpen(25), 1500);
