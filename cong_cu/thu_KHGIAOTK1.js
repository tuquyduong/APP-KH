#!/usr/bin/env node
// THỬ KH-GIAO-TK-1 — Tài khoản › Thông tin cá nhân › Giao hàng: nút "Lấy địa chỉ giao hàng bằng vị trí của tôi" (thư POS 08.12 06:30).
// Dùng lại đúng hàm của Giao tận nơi (viTri.js layViTriGiao + diaChiGiao.js dinhVi), cùng chữ gh.gps / gh.viTri.*; mã vị trí vào ĐẦU ô, bỏ mã cũ; khách bấm "Lưu địa chỉ".
// Phần 1: đọc nguồn + danh mục (không trình duyệt) · Phần 2: App thật trong Chromium + POS giả + vị trí giả.
// Chạy: node cong_cu/thu_KHGIAOTK1.js → dòng cuối "n đạt · m hỏng". KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// LUU_ANH_DIR=<thư mục> → lưu ảnh chụp.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };

const MENU = { success: true, data: [{ ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà Đông Y', gia: 30000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [] }] };
const GHD = { success: true, bay_gio: '2026-12-08T07:00:00', dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] };
const KHACH = { sdt: '0909123456', ten: 'Nguyễn Linh', ngay_tao: '2026-01-01T08:00:00', xung_ho: 'chi', dia_chi: null, ngay_sinh: null, email: null, gioi_tinh: null, qr: 'QR', hang: null, so_du_vi: 0 };
const VT = { lat: 21.0285, lng: 105.8542 };
const MA_RE = /^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,3}/;

(async () => {
  console.log('Phần 1 — đọc nguồn + danh mục');
  const hs = doc('src/pages/HoSo.jsx');
  const { maPlus } = await nap('src/plusCode.js');
  const MA = maPlus(VT.lat, VT.lng);
  await thu('A1', async () => {
    k('A1 HoSo.jsx gọi layViTriGiao (viTri.js) + dinhVi (diaChiGiao.js) — không gọi vị trí lần thứ hai', /from '\.\.\/viTri\.js'/.test(hs) && /layViTriGiao\(\)/.test(hs) && /dinhVi\(v\)\.ma/.test(hs) && !/navigator\.geolocation/.test(hs));
    k('A1 cùng chữ với Giao tận nơi: gh.gps, gh.gps.dang, gh.viTri.tuChoi, gh.viTri.loi; cùng công tắc hien.gh.gps; cùng biểu tượng NgamGps',
      ['gh.gps', 'gh.gps.dang', 'gh.viTri.tuChoi', 'gh.viTri.loi', 'hien.gh.gps'].every((x) => hs.includes(`'${x}'`)) && /import \{ NgamGps \} from '\.\.\/components\/KhoiGiao\.jsx'/.test(hs) && /export const NgamGps/.test(doc('src/components/KhoiGiao.jsx')));
    k('A1 lấy được vị trí → chỉ điền ô (mã ĐẦU, bỏ mã cũ), KHÔNG tự lưu', /\[ma, boMa\(dc\)\]\.filter\(Boolean\)\.join\(', '\)/.test(hs) && !/layViTriGiao\(\)\.then\([^]*?s\.luu\(/.test(hs.slice(hs.indexOf('const layViTri'), hs.indexOf('const kBao'))));
    const { DANH_MUC } = await nap('src/noiDung/nd/index.js');
    const m = DANH_MUC.find((x) => x.khoa === 'hs.dc.ma') || {};
    k('A2 mục mới hs.dc.ma (màn Hồ sơ) đúng chữ đề xuất của POS', m.man === 'Hồ sơ' && /7PG7XRXQ\+RC/.test(m.macDinh || '') && /data-nd|Chu k="hs\.dc\.ma"/.test(hs), JSON.stringify(m));
    k('A2 tuyến thongtin gắn nhóm "Thanh toán" (chữ gh.* tới được ở /admin › Chữ của màn này)', /thongtin: \['Hồ sơ', 'Thanh toán'\]/.test(doc('src/noiDung/manNhom.js')));
    k('A3 mã mẫu đúng dạng Plus Code', MA_RE.test(MA), MA);
  });

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw, MA).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw, MA) {
  const esbuild = require('esbuild');
  const goiApp = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles[0].text;
  const cssTron = (f) => doc(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const css = [...doc('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => cssTron('src/' + m[1])).join('\n');
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const URL0 = 'http://kh.test';
  const HTML = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const luuAnh = process.env.LUU_ANH_DIR || '';
  if (luuAnh) fs.mkdirSync(luuAnh, { recursive: true });

  // vt: { lat, lng, saiSo } | { maLoi: 1|2|3 } — vị trí giả thay navigator.geolocation (trang thử chạy http nên đặt cả isSecureContext).
  async function ca(ten, { rong = 390, khach = {}, vt = { ...VT, saiSo: 12 }, tat = false } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    const t = await ctx.newPage();
    const loi = [];
    t.on('pageerror', (e) => loi.push(e.message));
    await t.addInitScript(() => { try { sessionStorage.setItem('kh_da_xem_man_dau', '1'); } catch { /* bỏ qua */ } });
    await t.addInitScript(([tk, nd]) => { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_token', tk); if (nd) localStorage.setItem('kh_nd_ban', nd); } },
      ['tok-A', tat ? JSON.stringify({ so_ban: 9, gia_tri: { 'hien.gh.gps': false } }) : '']);
    await t.addInitScript((v) => {
      Object.defineProperty(window, 'isSecureContext', { value: true });
      window.__goiViTri = 0;
      Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition(ok, sai) {
        window.__goiViTri++;
        setTimeout(() => (v.maLoi ? sai({ code: v.maLoi }) : ok({ coords: { latitude: v.lat, longitude: v.lng, accuracy: v.saiSo } })), 150);
      } } });
    }, vt);
    const S = { goi: [], khach: { ...KHACH, ...khach } };
    await t.route(`${URL0}/**`, async (r) => {
      const u = new URL(r.request().url()), p = u.pathname, auth = r.request().headers().authorization || '';
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const duong = p.slice('/api/kh'.length);
      let than; try { than = r.request().postData() ? JSON.parse(r.request().postData()) : undefined; } catch { than = undefined; }
      S.goi.push({ pt: r.request().method(), duong, than });
      if (duong === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (duong === '/hang') return json(200, { success: true, data: [] });
      if (duong === '/gio-hoat-dong') return json(200, GHD);
      if (duong === '/menu') return json(200, MENU);
      if (duong === '/quan') return json(200, { success: true, ten: 'Tứ Quý Đường', dia_chi: null, dien_thoai: null, zalo: null, email: null });
      if (auth !== 'Bearer tok-A') return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
      if (duong === '/gia-han') return json(200, { success: true, token: 'tok-A', het_han: '2027-01-05T08:00:00' });
      if (duong === '/toi' && r.request().method() === 'PUT') Object.assign(S.khach, than);
      if (duong === '/toi') return json(200, { success: true, khach: S.khach });
      if (duong === '/diem') return json(200, { success: true, points: 0, history: [] });
      if (duong === '/voucher') return json(200, { success: true, data: [], ma_khach_moi: [] });
      if (duong.startsWith('/don')) return json(200, { success: true, data: [], tong: 0, trang: 1 });
      return json(200, { success: true, data: [] });
    });
    t.setDefaultTimeout(5000);
    try { await chay(t, S); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
    if (loi.length) k(`ca ${ten}: trang không báo lỗi JS`, false, loi[0]);
  }
  const mo = async (t) => { await t.goto(URL0 + '/taikhoan/thongtin'); await t.waitForSelector('#dia-chi-toi'); await t.waitForTimeout(400); };
  const the = (t) => t.locator('.pf-card', { has: t.locator('#dia-chi-toi') });
  const nut = (t) => the(t).locator('button.gh-gps');
  const puts = (S) => S.goi.filter((g) => g.pt === 'PUT' && g.duong === '/toi');
  const chup = async (t, ten) => { if (luuAnh) await t.screenshot({ path: path.join(luuAnh, ten + '.png'), fullPage: true }); };

  await ca('o-trong', {}, async (t, S) => {
    await mo(t);
    const chu = (await nut(t).innerText()).trim();
    k('B1 thẻ Giao hàng có nút "Lấy địa chỉ giao hàng bằng vị trí của tôi" (đứng TRÊN ô địa chỉ) + biểu tượng ngắm', chu === 'Lấy địa chỉ giao hàng bằng vị trí của tôi'
      && await nut(t).locator('svg').count() === 1
      && await t.evaluate(() => { const b = document.querySelector('.pf-card button.gh-gps'), o = document.querySelector('#dia-chi-toi'); return !!(b && o && (b.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_FOLLOWING)); }), chu);
    k('B1 dòng nhỏ về mã Google Maps dưới ô (data-nd hs.dc.ma)', /Dán vào ô này ở chỗ nào cũng được/.test(await the(t).locator('[data-nd="hs.dc.ma"]').innerText()));
    await chup(t, 'tk_giao_390');
    await nut(t).click();
    await t.waitForFunction(() => /\+/.test(document.querySelector('#dia-chi-toi').value));
    const v = await t.locator('#dia-chi-toi').inputValue();
    k('B2 lấy được vị trí → ô = đúng mã vị trí (dinhVi), chưa gửi POS (khách bấm Lưu)', v === MA && puts(S).length === 0, `${v} · PUT ${puts(S).length}`);
    await t.locator('#dia-chi-toi').fill(`${v}, Số 12 ngõ 5 Hàng Bông`);
    await the(t).getByRole('button', { name: 'Lưu địa chỉ' }).click();
    await t.waitForTimeout(400);
    const p = puts(S)[0];
    k('B2 bấm "Lưu địa chỉ" → PUT /toi { dia_chi } có mã ở đầu', !!p && p.than.dia_chi === `${MA}, Số 12 ngõ 5 Hàng Bông`, JSON.stringify(p && p.than));
    await chup(t, 'tk_giao_da_lay_390');
  });

  await ca('co-dia-chi-ma-cu', { khach: { dia_chi: 'Số 3 Tràng Tiền, Phường Hoàn Kiếm, Hà Nội, 7PH7V4X2+22' } }, async (t) => {
    await mo(t);
    await nut(t).click();
    await t.waitForFunction((m) => document.querySelector('#dia-chi-toi').value.startsWith(m), MA);
    const v = await t.locator('#dia-chi-toi').inputValue();
    k('B3 ô đã có địa chỉ (mã cũ ở cuối) → mã mới lên ĐẦU, bỏ mã cũ, giữ chữ', v === `${MA}, Số 3 Tràng Tiền, Phường Hoàn Kiếm, Hà Nội`, v);
  });

  await ca('tu-choi', { vt: { maLoi: 1 }, khach: { dia_chi: 'Số 3 Tràng Tiền' } }, async (t, S) => {
    await mo(t);
    await nut(t).click();
    await t.waitForSelector('.pf-card .gh-bao');
    k('B4 khách không cho quyền vị trí → câu gh.viTri.tuChoi (cùng câu Giao tận nơi), ô giữ nguyên, không PUT',
      /chưa cho phép truy cập vị trí/.test(await the(t).locator('[data-nd="gh.viTri.tuChoi"]').innerText()) && await t.locator('#dia-chi-toi').inputValue() === 'Số 3 Tràng Tiền' && puts(S).length === 0);
  });

  await ca('sai-so-lon', { vt: { ...VT, saiSo: 900 } }, async (t) => {
    await mo(t);
    await nut(t).click();
    await t.waitForSelector('.pf-card .gh-bao');
    k('B4 sai số lớn → câu gh.viTri.loi, ô trống', await the(t).locator('[data-nd="gh.viTri.loi"]').count() === 1 && await t.locator('#dia-chi-toi').inputValue() === '');
  });

  await ca('tat', { tat: true }, async (t) => {
    await mo(t);
    k('B5 tắt "hien.gh.gps" ở /admin → không có nút ở Tài khoản (cùng công tắc với Giao tận nơi)', await nut(t).count() === 0);
  });

  for (const rong of [360, 430]) {
    await ca(`rong-${rong}`, { rong }, async (t) => {
      await mo(t);
      const ok = await t.evaluate(() => document.scrollingElement.scrollWidth <= window.innerWidth + 1);
      const h = await nut(t).evaluate((b) => b.getBoundingClientRect().height);
      k(`B6 ${rong}px: không tràn ngang, nút cao ≥ 40px`, ok && h >= 40, `cao ${h}`);
      await chup(t, `tk_giao_${rong}`);
    });
  }

  await trinh.close();
}
