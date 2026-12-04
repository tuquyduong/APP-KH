#!/usr/bin/env node
// KH-TN-1 — chụp ảnh màn kết quả trắc nghiệm ở 390×844 (App thật trong Chromium, POS giả, dữ liệu mẫu cố định) vào viec/KH-TN-1/so_anh/.
// Ảnh: 1 chưa trả lời (có câu hỏi, chưa gợi ý) · 2 sau khi chọn "Dưới 80%" · 3 sau khi chọn "Trên 80%" (có gợi ý) · (cuộn) phần gợi ý của 3.
// Menu: App KHÔNG có khối gợi ý theo thể chất ở Menu / Trang chủ (xem trang_thai.md › Phát hiện) → không có ảnh Menu để chụp.
// Chạy: node viec/KH-TN-1/chup_anh.js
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
const MON = [{ ma: 'a1', ten: 'Canh Đại Bổ', gia: 30000, con_hang: true }, { ma: 'a2', ten: 'Trà Phổ Nhĩ', gia: 35000, con_hang: true }, { ma: 'a3', ten: 'Linh Chi', gia: 45000, con_hang: true }, { ma: 'a4', ten: 'Cà phê đen', gia: 25000, con_hang: true }];
const DIEM = { bh: 40, kh: 62, dh: 45, ah: 20, dt: 20, tn: 20, hu: 20, ku: 20, db: 20 };
const BAN = { gioiTinh: 'nu', ngay: '2026-12-04T10:00:00', diem: DIEM, khiHau: 'deu', anToan: [] };

(async () => {
  const dauVet = (await import(require('url').pathToFileURL(path.join(GOC, 'src/luuMay.js')).href)).dauVet;
  const goi = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.json': 'json', '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles[0].text;
  const css = fs.readdirSync(path.join(GOC, 'src/giaoDien')).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(GOC, 'src/giaoDien', f), 'utf8')).join('\n');
  const trinh = await pw.chromium.launch();
  const W = Number(process.argv[2]) || 390; // độ rộng: 390 (mặc định, tên ảnh gốc), 360, 430 (thêm hậu tố _360 / _430)
  const hauTo = W === 390 ? '' : `_${W}`;
  const ctx = await trinh.newContext({ viewport: { width: W, height: 844 }, deviceScaleFactor: 1 });
  const t = await ctx.newPage();
  await t.addInitScript((g) => { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(g)) localStorage.setItem(x, v); } },
    { kh_tracnghiem: JSON.stringify(BAN), kh_chu: dauVet(SDT), kh_token: 'tok-' + SDT });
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
  await t.goto(URL_GOC + '/trangchu'); await t.waitForSelector('.phone');
  await t.getByText('Xem kết quả').first().click();
  await t.getByText('Bạn cảm thấy kết quả phù hợp với bạn bao nhiêu %?').waitFor({ timeout: 10000 });
  const cuon = async () => { await t.getByText('Bạn cảm thấy kết quả phù hợp với bạn bao nhiêu %?').scrollIntoViewIfNeeded(); await t.waitForTimeout(300); };
  await cuon();
  await t.screenshot({ path: path.join(RA, `1_chua_tra_loi${hauTo}.png`) });
  await t.getByRole('button', { name: 'Dưới 80%' }).click(); await t.waitForTimeout(300);
  await t.getByText('Bạn đã chọn: Dưới 80%').scrollIntoViewIfNeeded(); await t.waitForTimeout(300);
  await t.screenshot({ path: path.join(RA, `2_duoi_80${hauTo}.png`) });
  await t.getByText('Đổi', { exact: true }).click(); await t.getByRole('button', { name: 'Trên 80%' }).click(); await t.waitForTimeout(300);
  await t.getByText('Bạn đã chọn: Trên 80%').scrollIntoViewIfNeeded(); await t.waitForTimeout(300);
  await t.screenshot({ path: path.join(RA, `3_tren_80${hauTo}.png`) }); // khung nhìn tại câu đã chọn (ngay trên phần gợi ý)
  await t.getByText('Thức uống gợi ý tại quán').evaluate((e) => e.scrollIntoView({ block: 'start' })); await t.waitForTimeout(300);
  await t.screenshot({ path: path.join(RA, `3b_tren_80_goi_y${hauTo}.png`) }); // đầu phần gợi ý ở đầu khung nhìn
  await trinh.close();
  console.log('Đã chụp vào ' + RA);
})().catch((e) => { console.error(e); process.exit(1); });
