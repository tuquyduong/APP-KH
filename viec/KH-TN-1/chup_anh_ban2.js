#!/usr/bin/env node
// KH-TN-1 bản 2 (chủ quán 05.12) — ảnh App thật trong Chromium, POS giả, ở 390×844 (tên gốc), 360, 430 (hậu tố _360 / _430) vào viec/KH-TN-1/so_anh/:
//   4_cau_cuoi        — màn "Câu cuối": chỉ còn câu chịu lạnh / nóng, không câu an toàn (demo `tcq` hai câu cuối có thêm danh sách tình trạng đặc biệt)
//   5_ban_cu_dau_ket_qua — kết quả mở từ bản lưu CŨ có tình trạng "Đang mang thai": KHÔNG còn khung vàng (demo `tcrNotes` có)
//   6_ban_cu_goi_y    — cùng bản cũ, Trên 80%: gợi ý theo thể như mọi khách (không danh sách an toàn / "Nên hạn chế … cà phê, rượu bia")
// Chạy: node viec/KH-TN-1/chup_anh_ban2.js
'use strict';
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const pw = require('playwright');

const GOC = path.join(__dirname, '..', '..');
const RA = path.join(__dirname, 'so_anh');
fs.mkdirSync(RA, { recursive: true });
const URL_GOC = 'http://kh.test';
const SDT = '0901234567';
const MON = [{ ma: 'a1', ten: 'Canh Đại Bổ', gia: 30000, con_hang: true }, { ma: 'a2', ten: 'Trà Phổ Nhĩ', gia: 35000, con_hang: true }, { ma: 'a3', ten: 'Linh Chi', gia: 45000, con_hang: true }];
const DIEM = { bh: 40, kh: 62, dh: 45, ah: 20, dt: 20, tn: 20, hu: 20, ku: 20, db: 20 };
const BAN_CU = { gioiTinh: 'nu', ngay: '2026-12-01T10:00:00', diem: DIEM, khiHau: 'deu', anToan: ['Đang mang thai'], phuHop: 'tren80' }; // bản lưu CŨ (trước 05.12)

(async () => {
  const dauVet = (await import(require('url').pathToFileURL(path.join(GOC, 'src/luuMay.js')).href)).dauVet;
  const goi = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.json': 'json', '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles[0].text;
  const css = fs.readdirSync(path.join(GOC, 'src/giaoDien')).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(GOC, 'src/giaoDien', f), 'utf8')).join('\n');
  const trinh = await pw.chromium.launch();
  for (const W of [390, 360, 430]) {
    const hauTo = W === 390 ? '' : `_${W}`;
    const ctx = await trinh.newContext({ viewport: { width: W, height: 844 }, deviceScaleFactor: 1 });
    const t = await ctx.newPage();
    await t.addInitScript((g) => { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(g)) localStorage.setItem(x, v); } },
      { kh_chu: dauVet(SDT), kh_token: 'tok-' + SDT, kh_tracnghiem: JSON.stringify(BAN_CU) });
    await t.route(`${URL_GOC}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname;
      const json = (o) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/chup.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (p.startsWith('/anh/') || p.startsWith('/fonts/')) { const f = path.join(GOC, 'public', p); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: p.endsWith('.svg') ? 'image/svg+xml' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); }
      if (!p.startsWith('/api/kh')) return r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/chup.css"></head><body><div id="root"></div><script src="/bundle.js"></script></body></html>' });
      const d = p.slice('/api/kh'.length);
      if (d === '/toi') return json({ khach: { sdt: SDT, ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      if (d === '/menu') return json({ success: true, data: MON });
      if (d === '/hang' || d === '/chuong-trinh') return json({ success: true, data: [] });
      return r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'chưa giả', code: 'LOI_GIA' }) });
    });
    // 5 + 6: mở kết quả từ bản lưu cũ có "Đang mang thai"
    await t.goto(URL_GOC + '/trangchu'); await t.waitForSelector('.phone');
    await t.getByText('Xem kết quả').first().click();
    await t.getByText('Kết luận tổng thể').waitFor({ timeout: 10000 });
    await t.evaluate(() => window.scrollTo(0, 0)); await t.locator('.tcr-hero').scrollIntoViewIfNeeded(); await t.waitForTimeout(300);
    await t.screenshot({ path: path.join(RA, `5_ban_cu_dau_ket_qua${hauTo}.png`) });
    await t.getByText('Thức uống gợi ý tại quán').evaluate((e) => e.scrollIntoView({ block: 'start' })); await t.waitForTimeout(300);
    await t.screenshot({ path: path.join(RA, `6_ban_cu_goi_y${hauTo}.png`) });
    // 4: làm bài tới "Câu cuối" (xoá bản cũ để vào được màn giới thiệu như khách mới)
    await t.evaluate(() => localStorage.removeItem('kh_tracnghiem'));
    await t.goto(URL_GOC + '/tracnghiem'); await t.waitForSelector('.phone');
    await t.locator('.sex').nth(1).click();
    await t.getByText('Bắt đầu làm bài', { exact: true }).click();
    for (let i = 0; i < 80; i++) {
      if (await t.getByText('Xem kết quả', { exact: true }).count()) break;
      await t.locator('.tc-opt').first().click(); await t.waitForTimeout(230);
    }
    await t.waitForTimeout(300);
    await t.screenshot({ path: path.join(RA, `4_cau_cuoi${hauTo}.png`) });
    await ctx.close();
  }
  await trinh.close();
  console.log('Đã chụp vào ' + RA);
})().catch((e) => { console.error(e); process.exit(1); });
