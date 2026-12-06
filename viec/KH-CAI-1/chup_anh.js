#!/usr/bin/env node
// Chụp ảnh so mẫu cho KH-CAI-1 (Chromium + Playwright có sẵn ở máy làm việc; không thêm vào package.json).
// Chạy: node viec/KH-CAI-1/chup_anh.js → viec/KH-CAI-1/so_anh/<cảnh>_<rộng>.png (ảnh App) + so_sanh_<cảnh>_<rộng>.png (mẫu | App cạnh nhau) + mau_<cảnh>.png (cảnh của mau.html).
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
const SDT = '0901234567', URL_GOC = 'http://kh.test', GIO = '2026-12-03T02:00:00Z';

(async () => {
  const pw = require('playwright'), esbuild = require('esbuild');
  const LM = await import(pathToFileURL(path.join(GOC, 'src/luuMay.js')).href);
  const kq = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = doc('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const trinh = await pw.chromium.launch();

  async function ca(rong, { ua, hop = false, standalone = false, token = false }, duong, lam, ten) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, userAgent: ua, deviceScaleFactor: 2, baseURL: URL_GOC });
    const t = await ctx.newPage();
    await t.addInitScript(({ luu }) => { for (const [x, v] of Object.entries(luu)) localStorage.setItem(x, v); }, { luu: { kh_ngay_man_dau: '2026-12-03', ...(token ? { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT) } : {}) } });
    await t.addInitScript(({ h, st }) => {
      if (st) { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode:\s*standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q)); }
      if (h) { const mo = new MutationObserver(() => { const r = document.getElementById('root'); if (r && r.firstChild) { mo.disconnect(); const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => Promise.resolve(); e.userChoice = Promise.resolve({ outcome: 'dismissed' }); window.dispatchEvent(e); } }); mo.observe(document, { childList: true, subtree: true }); }
    }, { h: hop, st: standalone });
    await t.clock.install({ time: new Date(GIO) });
    await t.route(`${URL_GOC}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname, json = (o) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
      if (p === '/api/kh/toi') return json({ khach: { sdt: SDT, ten: 'Chị Lan', xung_ho: 'chị', ngay_tao: '2026-01-01 00:00:00', qr: 'QR', hang: { ten: 'Vàng' } } });
      return r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x","code":"X"}' });
    });
    await t.goto(URL_GOC + duong); await t.waitForSelector('.phone'); await t.waitForTimeout(500);
    if (lam) await lam(t);
    await t.waitForTimeout(400);
    await t.screenshot({ path: path.join(RA, `${ten}_${rong}.png`) });
    await ctx.close();
  }

  const CANH = [
    ['dai_android', 1, { ua: UA.android, hop: true }, '/trangchu', null],
    ['dai_ios', 1, { ua: UA.ios }, '/trangchu', null],
    ['bang_ios', 3, { ua: UA.ios }, '/trangchu', (t) => t.locator('.cai-nut').click()],
    ['bang_android', 2, { ua: UA.android }, '/trangchu', (t) => t.locator('.cai-nut').click()],
    ['bang_zalo', 4, { ua: UA.zalo }, '/trangchu', (t) => t.locator('.cai-nut').click()],
    ['taikhoan_dong', 5, { ua: UA.android, hop: true, token: true }, '/taikhoan', null],
    ['taikhoan_da_cai', 5, { ua: UA.android, standalone: true, token: true }, '/taikhoan', null],
    ['dai_da_cai', 1, { ua: UA.android, hop: true }, '/trangchu', (t) => t.evaluate(() => window.dispatchEvent(new Event('appinstalled')))],
    ['caiapp_android', 6, { ua: UA.android, hop: true }, '/cai-app', null],
    ['caiapp_android_som', 6, { ua: UA.android }, '/cai-app', (t) => t.locator('.cai-t-nut').click()],
    ['caiapp_iphone', 6, { ua: UA.ios }, '/cai-app', null],
    ['caiapp_da_cai', 6, { ua: UA.android, standalone: true }, '/cai-app', null],
    ['caiapp_may_tinh', 6, { ua: UA.may }, '/cai-app', null],
  ];
  for (const w of [360, 390, 430]) for (const [ten, , o, duong, lam] of CANH) await ca(w, o, duong, lam, ten);
  await ca(1280, { ua: UA.may }, '/cai-app', null, 'caiapp_may_tinh'); // màn rộng (máy tính)

  // Cảnh của mau.html (mẫu chủ quán duyệt): chụp khung điện thoại `.dt` của từng cảnh 1–5.
  const mau = await trinh.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 2 });
  await mau.goto(pathToFileURL(path.join(__dirname, 'mau.html')).href);
  for (const [i, id] of ['trang-chu', 'android', 'iphone', 'zalo', 'tai-khoan', 'qr'].entries()) {
    await mau.evaluate((x) => { location.hash = x; }, id); await mau.waitForTimeout(250);
    await mau.locator(`#c-${id} .dt`).screenshot({ path: path.join(RA, `mau_canh${i + 1}_${id}.png`) });
  }
  // Ghép mẫu | App ở 390 cho từng cảnh có mẫu tương ứng (dải ↔ cảnh 1, bảng Android ↔ 2 (hộp Android do hệ điều hành vẽ — chỉ có bảng hướng dẫn), bảng iPhone ↔ 3, Zalo ↔ 4, Tài khoản ↔ 5).
  const GHEP = [['dai_android', 'mau_canh1_trang-chu'], ['bang_ios', 'mau_canh3_iphone'], ['bang_zalo', 'mau_canh4_zalo'], ['taikhoan_dong', 'mau_canh5_tai-khoan'], ['caiapp_android', 'mau_canh6_qr']];
  const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(RA, f + '.png')).toString('base64');
  const gh = await trinh.newPage({ viewport: { width: 900, height: 900 } });
  for (const [a, m] of GHEP) {
    await gh.setContent(`<body style="margin:0;background:#fff;display:flex;gap:16px;align-items:flex-start;padding:12px"><div><div style="font:12px sans-serif">Mẫu (mau.html)</div><img src="${b64(m)}" style="height:760px"></div><div><div style="font:12px sans-serif">App (390)</div><img src="${b64(a + '_390')}" style="height:760px"></div></body>`);
    await gh.screenshot({ path: path.join(RA, `so_sanh_${a}.png`), fullPage: true });
  }
  await trinh.close();
  console.log('xong:', fs.readdirSync(RA).length, 'ảnh trong', RA);
})().catch((e) => { console.error(e); process.exit(1); });
