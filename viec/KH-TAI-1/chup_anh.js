#!/usr/bin/env node
// Chụp ảnh trang /tai cho KH-TAI-1 (Chromium + Playwright có sẵn ở máy làm việc; không thêm vào package.json).
// Chạy: node viec/KH-TAI-1/chup_anh.js → viec/KH-TAI-1/so_anh/<cảnh>_<360|390|430>.png (+ cảnh màn rộng) + so_sanh_<cảnh>.png (trang /cai-app đã duyệt | trang /tai ở 390).
// /tai KHÔNG có mẫu riêng của chủ quán (QR thông minh là việc mới) → cạnh /cai-app (mau.html cảnh 6, đã duyệt) cùng kiểu thẻ / nút để soát đồng nhất.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..', '..');
const RA = path.join(__dirname, 'so_anh');
fs.mkdirSync(RA, { recursive: true });
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const UA = {
  android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
  may: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  zalo: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo/23.12.1 ZaloTheme/light',
};
const LINK_AS = 'https://apps.apple.com/vn/app/tu-quy-duong/id1234567890';
const URL_GOC = 'http://kh.test', GIO = '2026-12-05T02:00:00Z';
const tuKhoa = (gt) => ({ kh_nd_ban: JSON.stringify({ so_ban: 1, gia_tri: gt }) });

(async () => {
  const pw = require('playwright'), esbuild = require('esbuild');
  const kq = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = doc('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const trinh = await pw.chromium.launch();

  async function ca(rong, { ua, hop = false, luu = {}, clip = true }, duong, lam, ten) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, userAgent: ua, deviceScaleFactor: 2, baseURL: URL_GOC });
    const t = await ctx.newPage();
    await t.addInitScript(({ luu: ls }) => { try { for (const [x, v] of Object.entries(ls)) localStorage.setItem(x, v); } catch { /* about:blank */ } }, { luu: { kh_ngay_man_dau: '2026-12-05', ...luu } });
    await t.addInitScript(({ h, c }) => {
      if (!c) Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
      else Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.resolve() }, configurable: true });
      if (h) { const mo = new MutationObserver(() => { const r = document.getElementById('root'); if (r && r.firstChild) { mo.disconnect(); const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => Promise.resolve(); e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); } }); mo.observe(document, { childList: true, subtree: true }); }
    }, { h: hop, c: clip });
    await t.clock.install({ time: new Date(GIO) });
    await t.route(`${URL_GOC}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname;
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (/^\/(anh|fonts)\//.test(p)) { const f = path.join(GOC, 'public', p); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); }
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
      return r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x","code":"X"}' });
    });
    await t.goto(URL_GOC + duong); await t.waitForSelector('.phone'); await t.waitForTimeout(500);
    if (lam) await lam(t);
    await t.waitForTimeout(400);
    await t.screenshot({ path: path.join(RA, `${ten}_${rong}.png`) });
    await ctx.close();
  }

  const CANH = [
    ['tai_android_ma', { ua: UA.android, hop: true }, '/tai?ma=ABC123', null],
    ['tai_android_khong_ma', { ua: UA.android, hop: true }, '/tai', null],
    ['tai_iphone_link_ma', { ua: UA.ios, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, '/tai?ma=ABC123', null],
    ['tai_iphone_link_da_sao', { ua: UA.ios, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, '/tai?ma=ABC123', (t) => t.locator('.tai-sao').click()],
    ['tai_iphone_link_khong_chep_duoc', { ua: UA.ios, clip: false, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, '/tai?ma=ABC123', (t) => t.locator('.tai-sao').click()],
    ['tai_iphone_chua_link_ma', { ua: UA.ios }, '/tai?ma=ABC123', null],
    ['tai_iphone_link_khong_ma', { ua: UA.ios, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, '/tai', null],
    ['tai_may_khac_ma', { ua: UA.zalo }, '/tai?ma=ABC123', null],
    ['tai_android_bang_huong_dan', { ua: UA.android }, '/tai?ma=ABC123', (t) => t.locator('.tai-nut').click()],
    ['caiapp_android', { ua: UA.android, hop: true }, '/cai-app', null], // trang đã duyệt (mau.html cảnh 6) — để so kiểu
  ];
  for (const w of [360, 390, 430]) for (const [ten, o, duong, lam] of CANH) await ca(w, o, duong, lam, ten);
  await ca(1280, { ua: UA.may }, '/tai?ma=ABC123', null, 'tai_may_tinh_ma'); // màn rộng (máy tính)

  // Ghép trang đã duyệt /cai-app | /tai ở 390 (cùng kiểu thẻ, nút, cỡ chữ).
  const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(RA, f + '.png')).toString('base64');
  const gh = await trinh.newPage({ viewport: { width: 1300, height: 900 } });
  for (const a of ['tai_android_ma', 'tai_iphone_link_ma', 'tai_iphone_link_khong_chep_duoc']) {
    await gh.setContent(`<body style="margin:0;background:#fff;display:flex;gap:16px;align-items:flex-start;padding:12px"><div><div style="font:12px sans-serif">/cai-app đã duyệt (mau.html cảnh 6)</div><img src="${b64('caiapp_android_390')}" style="height:760px"></div><div><div style="font:12px sans-serif">/tai — ${a}</div><img src="${b64(a + '_390')}" style="height:760px"></div></body>`);
    await gh.screenshot({ path: path.join(RA, `so_sanh_${a}.png`), fullPage: true });
  }
  await trinh.close();
  console.log('xong:', fs.readdirSync(RA).length, 'ảnh trong', RA);
})().catch((e) => { console.error(e); process.exit(1); });
