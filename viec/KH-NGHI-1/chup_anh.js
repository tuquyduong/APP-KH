#!/usr/bin/env node
// Chụp ảnh KH-NGHI-1 (K3) bằng Chromium + Playwright có sẵn: Trang chủ 360 / 390 / 430 × 844, CÓ và KHÔNG có `bao_nghi` (POS giả), chưa đăng nhập.
// Lưu viec/KH-NGHI-1/so_anh/<rộng>_trangchu_{co,khong}_bao_nghi.png (phần đầu trang, 560 px cao). Chạy: node viec/KH-NGHI-1/chup_anh.js
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const RA = path.join(__dirname, 'so_anh');
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const CAU = 'Quán nghỉ Tết từ 28/01 đến 03/02 — hẹn gặp lại!';

(async () => {
  const pw = require('playwright'), esbuild = require('esbuild');
  fs.mkdirSync(RA, { recursive: true });
  const kq = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = doc('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const URL0 = 'http://kh.test';
  const GVT = { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] };
  const trinh = await pw.chromium.launch();
  for (const rong of [360, 390, 430]) {
    for (const [ten, baoNghi] of [['co', CAU], ['khong', '']]) {
      const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, deviceScaleFactor: rong === 390 ? 2 : 1 });
      const t = await ctx.newPage();
      await t.clock.install({ time: new Date('2027-01-25T02:00:00Z') }); // 09:00 giờ VN
      await t.route(`${URL0}/**`, async (r) => {
        const p = new URL(r.request().url()).pathname, json = (o) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
        if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
        if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
        if (p.startsWith('/anh/') || p.startsWith('/fonts/')) { const f = path.join(GOC, 'public', p); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 204, body: '' }); }
        if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
        if (p === '/api/kh/gio-hoat-dong') return json({ success: true, bay_gio: '2027-01-25T09:00:00', dang_mo: true, nhan_don: true, hom_nay: { mo: '07:00', dong: '21:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [], bao_nghi: baoNghi });
        if (p === '/api/kh/gio-vang') return json(GVT);
        if (p === '/api/kh/chuong-trinh') return json({ success: true, data: [] });
        return r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'chưa giả', code: 'LOI_GIA' }) });
      });
      await t.goto(URL0 + '/trangchu'); await t.waitForSelector('.phone'); await t.waitForSelector('.topbar h1');
      const boQua = t.getByText('Bỏ qua'); if (await boQua.count()) await boQua.first().click();
      await t.waitForTimeout(700);
      const f = path.join(RA, `${rong}_trangchu_${ten}_bao_nghi.png`);
      await t.screenshot({ path: f, clip: { x: 0, y: 0, width: rong, height: 560 } });
      console.log('đã chụp', path.relative(GOC, f));
      await ctx.close();
    }
  }
  await trinh.close();
})().catch((e) => { console.error(e); process.exit(1); });
