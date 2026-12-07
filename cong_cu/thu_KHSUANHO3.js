#!/usr/bin/env node
// THỬ KH-SUA-NHO-3 — (A1) thanh "Chế độ sửa" /admin và (A2) lời báo nổi .toast nằm TRÊN thanh tab dưới mới (to hơn từ KH-THANH-DUOI-1), tính theo --thanh-cao;
// (A3) 401 về MUỘN của lệnh gửi bằng token CŨ không xoá phiên mới, không gọi khiHetPhien.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): đọc nguồn CSS + api.js với fetch giả. Phần 2 (Chromium 360 / 390 / 430, vùng an toàn giả 34 px): đo đáy .cms-bar / .toast so với đỉnh .tabbar.
// Chạy: node cong_cu/thu_KHSUANHO3.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };

(async () => {
  console.log('Phần 1 — nguồn CSS + api.js');
  const td = boChuThich(docTho('src/giaoDien/thanh_duoi.css'));
  const sua = boChuThich(docTho('src/giaoDien/che_do_sua.css'));
  const tn = boChuThich(docTho('src/giaoDien/demo_tracnghiem.css'));
  const bien = (ten) => { const m = td.match(new RegExp(`--${ten}\\s*:\\s*([\\d.]+)px;`)); return m ? parseFloat(m[1]) : NaN; };
  k('A1 biến --thanh-khe-sua = 33 px (86 − 52,5, làm tròn) ở thanh_duoi.css', Math.abs(bien('thanh-khe-sua') - 33) <= 1, bien('thanh-khe-sua'));
  k('A2 biến --thanh-khe-toast = 43 px (96 − 52,5, làm tròn) ở thanh_duoi.css', Math.abs(bien('thanh-khe-toast') - 43) <= 1, bien('thanh-khe-toast'));
  const luatBar = (sua.match(/\.cms-bar\s*\{[^}]*\}/) || [''])[0];
  k('A1 .cms-bar đặt bottom theo var(--thanh-cao) + var(--thanh-khe-sua), không số cứng 86px', /bottom\s*:\s*calc\(\s*var\(--thanh-cao[^)]*\)\s*\+\s*var\(--thanh-khe-sua[^)]*\)\s*\)/.test(luatBar) && !/bottom\s*:\s*86px/.test(sua), luatBar.slice(0, 160));
  const luatToast = (tn.match(/(^|\})\s*\.toast\s*\{[^}]*\}/) || [''])[0];
  k('A2 .toast đặt bottom theo var(--thanh-cao) + var(--thanh-khe-toast), không số cứng 96px ngoài @media màn rộng', /bottom\s*:\s*calc\(\s*var\(--thanh-cao[^)]*\)\s*\+\s*var\(--thanh-khe-toast[^)]*\)\s*\)/.test(luatToast), luatToast.slice(0, 160));
  k('A1/A2 Chế độ sửa: đệm cuối màn + .toast cũng theo --thanh-cao (không 170px / 150px ngoài @media màn rộng)',
    /\.cms-on \.screen\s*\{[^}]*var\(--thanh-cao/.test(sua) && /\.cms-on \.toast\s*\{[^}]*var\(--thanh-cao/.test(sua));
  k('A1/A2 màn rộng ≥ 1024 px giữ số cũ (@media min-width:1024px có bottom:96px của .toast và 24px thanh sửa ở man_rong.css)',
    /@media\s*\(min-width:1024px\)\s*\{\s*\.toast\s*\{\s*bottom:96px/.test(tn) && /mr-tren ~ \.cms-bar[^}]*bottom:24px/.test(docTho('src/giaoDien/man_rong.css')));

  // A3 — api.js với fetch giả
  const kho = new Map();
  globalThis.localStorage = { getItem: (x) => (kho.has(x) ? kho.get(x) : null), setItem: (x, v) => kho.set(x, String(v)), removeItem: (x) => kho.delete(x) };
  const API = await import(pathToFileURL(path.join(GOC, 'src/api.js')).href);
  let hetPhien = 0; API.datKhiHetPhien(() => { hetPhien++; });
  const traLoi = (status, body) => ({ ok: status < 400, status, json: async () => body });
  await thu('A3 401 muộn của token CŨ (đã đăng xuất + đăng nhập lại) KHÔNG xoá token mới, KHÔNG gọi khiHetPhien', async () => {
    API.luuToken('tok-CU'); hetPhien = 0;
    let giai; const cho = new Promise((r) => { giai = r; });
    globalThis.fetch = async () => { await cho; return traLoi(401, { error: 'Hết phiên', code: 'HET_PHIEN' }); };
    const lenh = API.layToi().then(() => 'ok', (e) => e.status);
    await new Promise((r) => setTimeout(r, 5));
    API.xoaToken(); API.luuToken('tok-MOI'); // đăng xuất rồi đăng nhập lại trong lúc lệnh cũ còn chờ
    giai(); const kq = await lenh;
    return [kq === 401 && API.docToken() === 'tok-MOI' && hetPhien === 0, JSON.stringify({ kq, token: API.docToken(), hetPhien })];
  });
  await thu('A3 (K5) 401 của token HIỆN TẠI vẫn xoá token + báo hết phiên', async () => {
    API.luuToken('tok-X'); hetPhien = 0;
    globalThis.fetch = async () => traLoi(401, { error: 'Hết phiên', code: 'HET_PHIEN' });
    const kq = await API.layToi().then(() => 'ok', (e) => e.status);
    return [kq === 401 && API.docToken() === '' && hetPhien === 1, JSON.stringify({ kq, token: API.docToken(), hetPhien })];
  });
  await thu('A3 (K5) 401 muộn khi khách ĐÃ đăng xuất (không còn token) không gọi khiHetPhien thêm', async () => {
    API.luuToken('tok-Y'); hetPhien = 0;
    let giai; const cho = new Promise((r) => { giai = r; });
    globalThis.fetch = async () => { await cho; return traLoi(401, { error: 'Hết phiên', code: 'HET_PHIEN' }); };
    const lenh = API.layToi().then(() => 'ok', (e) => e.status);
    await new Promise((r) => setTimeout(r, 5));
    API.xoaToken(); giai(); const kq = await lenh;
    return [kq === 401 && hetPhien === 0, JSON.stringify({ kq, hetPhien })];
  });

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') { console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây'); return; }
  let pw = null;
  try { pw = require('playwright'); } catch { /* không có */ }
  if (!pw) { console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy'); return; }
  await trinhDuyet(pw);
})().then(() => { console.log(`\n${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); })
  .catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { cssNhuApp } = require('./thu_KHMUA1b.js');
  const esbuild = require('esbuild');
  const goiApp = (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const AN_TOAN = 34; // vùng an toàn đáy giả (iPhone có thanh Home)
  const { css } = await cssNhuApp();
  const cssGia = css.split('env(safe-area-inset-bottom, 0px)').join(`${AN_TOAN}px`).split('env(safe-area-inset-bottom)').join(`${AN_TOAN}px`);
  const URL0 = 'http://kh.test', BAY = '2026-12-07T09:00:00';
  const HTML = docTho('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${cssGia}</style></head>`);
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const may = async (rong, chay) => {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: rong < 1024, isMobile: rong < 1024, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', '2026-12-07'); });
    await ctx.route(`${URL0}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname;
      const json = (o) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (p.startsWith('/api/nd/')) return json({ success: true, so_ban: 0, gia_tri: {} });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const d = p.slice('/api/kh'.length);
      if (d === '/gio-hoat-dong') return json({ success: true, bay_gio: BAY, dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
      return json({ success: true, data: [] });
    });
    const t = await ctx.newPage(); t.setDefaultTimeout(5000);
    try { return await chay(t); } finally { await ctx.close(); }
  };
  // Chèn đúng phần tử mà App tự dựng (Thongbao.jsx / CheDoSua.jsx) vào .phone, rồi đo — CSS là thứ được thử.
  const DO = (cms) => {
    const ph = document.querySelector('.phone');
    if (cms) ph.classList.add('cms-on');
    const bar = document.createElement('div'); bar.className = 'cms-bar show'; bar.textContent = 'Chế độ sửa'; ph.appendChild(bar);
    const to = document.createElement('div'); to.className = 'toast show'; to.textContent = 'Đã lưu'; ph.appendChild(to);
    const tb = document.querySelector('.tabbar').getBoundingClientRect(), b = bar.getBoundingClientRect(), g = to.getBoundingClientRect();
    return { tbTop: tb.top, tbCao: tb.height, barDay: b.bottom, barTop: b.top, toastDay: g.bottom, kheBar: tb.top - b.bottom, kheToast: tb.top - g.bottom };
  };
  for (const rong of [360, 390, 430]) {
    await may(rong, async (t) => {
      await t.goto(URL0 + '/trangchu'); await t.waitForSelector('.tabbar'); await t.waitForTimeout(700);
      const o = await t.evaluate(DO, false);
      k(`A1 [${rong}px, an toàn ${AN_TOAN}] thanh sửa nằm TRÊN thanh tab, hở ≈ 33 px (đáy ${Math.round(o.barDay)} ≤ đỉnh thanh tab ${Math.round(o.tbTop)})`, o.kheBar >= 32 && o.kheBar <= 34, JSON.stringify(o));
      k(`A2 [${rong}px, an toàn ${AN_TOAN}] lời báo nổi nằm TRÊN thanh tab, hở ≈ 43 px`, o.kheToast >= 42 && o.kheToast <= 44, JSON.stringify(o));
      k(`A1/A2 [${rong}px] thanh tab = phần nội dung (≥ 53) + vùng an toàn, KHÔNG đệm thêm khi có vùng an toàn (chủ quán chọn C 07.12)`, o.tbCao >= 53 + AN_TOAN - 1 && o.tbCao <= 56 + AN_TOAN, o.tbCao);
    });
    await may(rong, async (t) => {
      await t.goto(URL0 + '/trangchu'); await t.waitForSelector('.tabbar'); await t.waitForTimeout(700);
      const o = await t.evaluate(DO, true);
      k(`A2 [${rong}px] đang Chế độ sửa: lời báo nổi nằm trên thanh sửa (đáy toast ${Math.round(o.toastDay)} ≤ đỉnh thanh sửa ${Math.round(o.barTop)})`, o.toastDay <= o.barTop + 0.5, JSON.stringify(o));
    });
  }
  await may(1280, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.waitForSelector('.mr-tren'); await t.waitForTimeout(700);
    const r = await t.evaluate(() => {
      const ph = document.querySelector('.phone');
      const to = document.createElement('div'); to.className = 'toast show'; to.textContent = 'x'; ph.appendChild(to);
      const bar = document.createElement('div'); bar.className = 'cms-bar show'; ph.appendChild(bar);
      return { toast: getComputedStyle(to).bottom, bar: getComputedStyle(bar).bottom };
    });
    k('A1/A2 [1280px] màn rộng không đổi: .toast bottom 96 px, thanh sửa bottom 24 px', r.toast === '96px' && r.bar === '24px', JSON.stringify(r));
  });
  await trinh.close();
}
