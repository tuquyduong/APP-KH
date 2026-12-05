#!/usr/bin/env node
// THỬ KH-NGHI-1 — Trang chủ hiện `bao_nghi` của POS (GET /gio-hoat-dong, hợp đồng v27/v32): MỘT dòng chữ nhỏ dưới lời chào.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): baoNghi() hàm thuần, đọc nguồn, danh mục /admin, canTuPos.
// Phần 2: App thật trong Chromium (Playwright; không có / KHONG_TRINH_DUYET=1 → in "BỎ QUA", không tính ca), POS giả, đồng hồ giả.
// Chạy: node cong_cu/thu_KHNGHI1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch(() => null);
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };

const CAU = 'Quán nghỉ Tết từ 28/01 đến 03/02 — hẹn gặp lại!';

(async () => {
  console.log('A1 — baoNghi(gh): hàm thuần');
  const GH = await nap('src/gioHoatDong.js');
  const bn = (gh) => (GH && typeof GH.baoNghi === 'function' ? GH.baoNghi(gh) : undefined);
  k('A1 gioHoatDong.js xuất baoNghi', !!GH && typeof GH.baoNghi === 'function');
  k('A1 có chữ → đúng nguyên văn', bn({ bao_nghi: CAU }) === CAU);
  k('A1 khoảng trắng hai đầu → cắt, chữ giữa không đổi', bn({ bao_nghi: `  ${CAU}\n` }) === CAU && bn({ bao_nghi: 'a   b' }) === 'a   b');
  k("A1 '' → ''", bn({ bao_nghi: '' }) === '');
  k('A1 toàn khoảng trắng → \'\'', bn({ bao_nghi: ' \t\n ' }) === '');
  k('A1 thiếu trường / gh null / undefined → \'\'', bn({}) === '' && bn(null) === '' && bn(undefined) === '' && bn({ dang_mo: true }) === '');
  k('A1 kiểu lạ (số, object, mảng, boolean, null) → \'\'', [12, {}, { a: 1 }, ['x'], true, null].every((v) => bn({ bao_nghi: v }) === ''));
  const d200 = 'x'.repeat(200), d201 = 'y'.repeat(201), d500 = 'z'.repeat(500);
  k('A1 đúng 200 ký tự → giữ nguyên', bn({ bao_nghi: d200 }) === d200);
  k('A1 cắt theo KÝ TỰ, không cắt đôi emoji (199 chữ + 😀 + chữ thừa → 199 chữ + 😀 + …)', bn({ bao_nghi: `${'a'.repeat(199)}😀bbbbbbbbbb` }) === `${'a'.repeat(199)}😀…`);
  k('A1 201 ký tự → cắt gọn (≤ 201 gồm "…"), 200 ký tự đầu nguyên vẹn', typeof bn({ bao_nghi: d201 }) === 'string' && bn({ bao_nghi: d201 }).startsWith('y'.repeat(200)) && bn({ bao_nghi: d201 }).length <= 201 && bn({ bao_nghi: d201 }) !== d201);
  k('A1 500 ký tự → ngắn hơn 500 và bắt đầu bằng chữ gốc', typeof bn({ bao_nghi: d500 }) === 'string' && bn({ bao_nghi: d500 }).length < 500 && bn({ bao_nghi: d500 }).startsWith('z'.repeat(200)));
  k('A1 không đụng `thong_bao`, `ngay_nghi` (App KHÔNG dựng câu): baoNghi chỉ đọc `bao_nghi`', bn({ thong_bao: 'Quán nghỉ', ngay_nghi: [{ ngay: '2027-01-28', ly_do: 'Tết' }] }) === '');

  console.log('A2/A4/K2 — nguồn Trang chủ');
  const tc = doc('src/pages/TrangChu.jsx');
  const iChao = tc.indexOf("ndDau('chao.dau')"), iBn = tc.indexOf("ndDau('home.baoNghi')");
  k('A2 TrangChu.jsx: dòng baoNghi( được gọi và vẽ SAU lời chào chao.dau', iChao > 0 && iBn > iChao && /baoNghi\(gh\)/.test(tc));
  k('A2 đọc từ kho giờ hoạt động có sẵn (khoGioHoatDong), không thêm fetch / api mới', /baoNghi/.test(tc) && /khoGioHoatDong/.test(tc) && !/\bfetch\(|from '\.\.\/api\.js'/.test(tc));
  k('A5 dòng gắn ndDau(\'home.baoNghi\') và công tắc ndHien(\'hien.home.baoNghi\')', /ndDau\('home\.baoNghi'\)/.test(tc) && /ndHien\('hien\.home\.baoNghi'\)/.test(tc));
  k('K2 CHỈ Trang chủ: Giỏ hàng / Thanh toán / Menu không dùng baoNghi', ['GioHang', 'ThanhToan', 'Menu', 'TrangMon'].every((t) => !/baoNghi/.test(doc(`src/pages/${t}.jsx`))));
  k('A3 giaoDien.css giữ luật xuống hàng `.topbar .bao-nghi{ overflow-wrap:anywhere` (phần 1 cũng canh, cổng không trình duyệt thấy)', /\.topbar \.bao-nghi\s*\{\s*overflow-wrap:\s*anywhere/.test(doc('src/giaoDien/giaoDien.css')));
  k('K2 App không dựng câu từ ngay_nghi ở nơi nào trong src/', !/ngay_nghi/.test(doc('src/pages/TrangChu.jsx') + doc('src/gioHoatDong.js')));

  console.log('A5 — danh mục /admin');
  const DM = ((await nap('src/noiDung/nd/index.js')) || {}).DANH_MUC || [];
  const mKhoa = DM.find((m) => m.khoa === 'home.baoNghi'), mHien = DM.find((m) => m.khoa === 'hien.home.baoNghi');
  k('A5 mục khoá home.baoNghi: nhóm Trang chủ, khoá POS, chỉ đường Giờ mở cửa', !!mKhoa && mKhoa.man === 'Trang chủ' && mKhoa.khoaBoi === 'pos' && /POS/.test(mKhoa.chiDuong || '') && /Giờ/.test(mKhoa.chiDuong || ''));
  k('A5 công tắc hien.home.baoNghi: loại battat, mặc định BẬT', !!mHien && mHien.loai === 'battat' && mHien.macDinh === true);
  const KD = await nap('src/noiDung/nd.js');
  k('A5 kiemDanhMuc không báo lỗi', !!KD && KD.kiemDanhMuc(DM).length === 0, KD ? JSON.stringify(KD.kiemDanhMuc(DM)).slice(0, 200) : 'không nạp được');

  console.log('A6 — canTuPos');
  const CT = await nap('src/kiemKhop/canTuPos.js');
  const gh = CT && CT.CAN_TU_POS.find((x) => x.ma === 'gio_hoat_dong');
  k('A6 gio_hoat_dong có trường bao_nghi, co: true', !!gh && gh.truong.includes('bao_nghi') && gh.co === true);

  console.log('Phần 2 — Chromium: App thật + POS giả');
  let pw = null;
  if (!process.env.KHONG_TRINH_DUYET) { try { pw = require('playwright'); } catch { pw = null; } }
  if (!pw) console.log('  BỎ QUA — không có Playwright / KHONG_TRINH_DUYET=1 (không tính ca)');
  else await trinhDuyet(pw);

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const kq = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = doc('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const LM = await nap('src/luuMay.js');
  const SDT = '0901234567', GOC_URL = 'http://kh.test', MOC_GIO = '2026-01-25T02:00:00Z'; // = 09:00 ngày 25.01.2027 giờ VN (mốc giả, POS giả tự báo `bay_gio`)
  const trinh = await pw.chromium.launch();
  const GVT = { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] };

  // `gh` = () → thân /gio-hoat-dong; `tr.lan` đếm lượt hỏi, `tr.dauToken` ghi tiêu đề Authorization của cửa đó.
  async function ca(ten, { gh, token = false, rong = 390 }, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 } });
    const t = await ctx.newPage(), loi = [], tr = { lan: 0, dauToken: [] };
    t.on('pageerror', (e) => loi.push(e.message));
    await t.addInitScript(({ luu }) => { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(luu)) localStorage.setItem(x, v); } }, { luu: token ? { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT) } : {} });
    await t.clock.install({ time: new Date(MOC_GIO) });
    await t.route(`${GOC_URL}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname, json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
      if (p === '/api/kh/toi') return json(200, { khach: { sdt: SDT, ten: 'Anh Linh', xung_ho: 'anh', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      if (p === '/api/kh/gio-vang') return json(200, GVT);
      if (p === '/api/kh/chuong-trinh') return json(200, { success: true, data: [] });
      if (p === '/api/kh/gio-hoat-dong') { tr.lan++; tr.dauToken.push(r.request().headers().authorization || ''); return json(200, gh()); }
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    try { await chay(t, loi, tr); } catch (e) { k(`[${ten}] ca dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
  }
  const POS = (o = {}) => () => ({ success: true, bay_gio: '2027-01-25T09:00:00', dang_mo: true, nhan_don: true, hom_nay: { mo: '07:00', dong: '21:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [], bao_nghi: CAU, ...o });
  const mo = async (t) => { await t.goto(GOC_URL + '/trangchu'); await t.waitForSelector('.phone'); await t.waitForSelector('.topbar h1'); await t.waitForTimeout(400); };
  const dong = (t) => t.evaluate(() => { const e = document.querySelector('.topbar .bao-nghi'); return e ? { chu: e.textContent, truoc: e.previousElementSibling ? e.previousElementSibling.className + '|' + e.previousElementSibling.tagName : '', trongDau: !!e.closest('.topbar'), khoa: e.getAttribute('data-nd'), nd: e.getAttribute('data-nd-khoa') } : null; });
  const tran = (t) => t.evaluate(() => { const e = document.querySelector('.topbar .bao-nghi'); const b = e && e.getBoundingClientRect(); return e ? { sw: e.scrollWidth, cw: e.clientWidth, phai: b.right, mh: window.innerWidth, doc: document.documentElement.scrollWidth, cao: b.height } : null; });

  await ca('có bao_nghi, đã đăng nhập', { gh: POS(), token: true }, async (t, loi, tr) => {
    await mo(t);
    const d = await dong(t);
    k('A2 POS trả bao_nghi → hiện ĐÚNG chữ POS (nguyên văn) trong khối lời chào', !!d && d.chu === CAU && d.trongDau, JSON.stringify(d));
    k('A2 dòng đứng NGAY SAU "Tứ Quý Đường — khẩu hiệu"/dưới lời chào: nằm trong cùng cột với h1', await t.evaluate(() => { const h = document.querySelector('.topbar h1'), e = document.querySelector('.topbar .bao-nghi'); return !!h && !!e && h.parentElement === e.parentElement && !!(h.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING); }));
    k('A5 phần tử có data-nd="home.baoNghi" + data-nd-khoa="pos"', !!d && d.khoa === 'home.baoNghi' && d.nd === 'pos', JSON.stringify(d));
    k('A2 chỉ MỘT dòng bao_nghi', (await t.locator('.bao-nghi').count()) === 1);
    k('A4 cửa gio-hoat-dong không gửi Authorization dù đã đăng nhập', tr.dauToken.length > 0 && tr.dauToken.every((x) => x === ''), JSON.stringify(tr.dauToken));
    k('không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('có bao_nghi, CHƯA đăng nhập', { gh: POS(), token: false }, async (t) => {
    await mo(t);
    const d = await dong(t);
    k('A4 chưa đăng nhập: vẫn hiện đúng chữ', !!d && d.chu === CAU, JSON.stringify(d));
  });
  await ca("bao_nghi = '' (không báo)", { gh: POS({ bao_nghi: '' }), token: true }, async (t) => {
    await mo(t);
    k("K1 '' → KHÔNG có phần tử .bao-nghi (không chỗ trống)", (await t.locator('.bao-nghi').count()) === 0);
  });
  await ca('thiếu trường bao_nghi', { gh: () => { const o = POS()(); delete o.bao_nghi; return o; }, token: true }, async (t) => {
    await mo(t);
    k('K1 thiếu bao_nghi → không có .bao-nghi', (await t.locator('.bao-nghi').count()) === 0);
  });
  await ca('bao_nghi kiểu lạ', { gh: POS({ bao_nghi: { x: 1 } }), token: true }, async (t) => {
    await mo(t);
    k('A1 bao_nghi là object → không có .bao-nghi, không vỡ trang', (await t.locator('.bao-nghi').count()) === 0 && (await t.locator('.topbar h1').count()) === 1);
  });
  await ca('có bao_nghi, đang mở + dải thong_bao nghỉ', { gh: POS({ dang_mo: false, thong_bao: 'Quán đang nghỉ, mở lại 07:00' }), token: true }, async (t) => {
    await mo(t);
    const d = await dong(t);
    const sub = await t.locator('.topbar .sub').allTextContents();
    k('K5 dải "quán đang nghỉ" (thong_bao) GIỮ nguyên và bao_nghi hiện riêng', !!d && d.chu === CAU && sub.some((x) => x.includes('Quán đang nghỉ, mở lại 07:00')), JSON.stringify(sub));
  });
  await ca('đổi chữ giữa hai lượt hỏi', { gh: (() => { let n = 0; return () => POS({ bao_nghi: ++n === 1 ? CAU : 'Quán nghỉ từ 29/01 đến 05/02' })(); })(), token: true }, async (t, loi, tr) => {
    await mo(t);
    k('A2 lượt đầu: chữ 1', (await dong(t)).chu === CAU);
    await t.clock.fastForward('00:01:10'); await t.waitForTimeout(600);
    const d = await dong(t);
    k('A2 làm mới theo nhịp App (PHUT_HOI_LAI): sau 1 phút hỏi lại → chữ mới, không thêm lời gọi ngoài nhịp', !!d && d.chu === 'Quán nghỉ từ 29/01 đến 05/02' && tr.lan === 2, JSON.stringify({ d, lan: tr.lan }));
  });
  await ca('công tắc ẩn ở /admin', { gh: POS(), token: true }, async (t) => {
    await t.addInitScript(() => { localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 9, gia_tri: { 'hien.home.baoNghi': false } })); }); // bản nội dung gần nhất trên máy = công tắc tắt
    await mo(t);
    k('A5 hien.home.baoNghi = false (bản nội dung) → dòng ẩn dù POS vẫn trả bao_nghi', (await t.locator('.bao-nghi').count()) === 0 && (await t.locator('.topbar h1').count()) === 1);
  });

  const DAI = CAU + ' ' + 'Mong quý khách thông cảm và ghé lại sau kỳ nghỉ này ạ, '.repeat(3) + 'Từ Quý Đường xin cảm ơn.';
  for (const rong of [360, 390, 430]) {
    await ca(`dòng dài ${rong}px`, { gh: POS({ bao_nghi: DAI.slice(0, 190) }), token: true, rong }, async (t) => {
      await mo(t);
      const o = await tran(t);
      k(`A3 ${rong}px: dòng dài xuống hàng (cao hơn một dòng), không tràn ngang`, !!o && o.cao > 20 && o.sw <= o.cw + 1 && o.phai <= o.mh + 1 && o.doc <= o.mh + 1, JSON.stringify(o));
    });
  }
  await ca('một từ rất dài 360px', { gh: POS({ bao_nghi: 'N'.repeat(150) }), token: true, rong: 360 }, async (t) => {
    await mo(t);
    const o = await tran(t);
    k('A3 360px: một chuỗi dính liền 150 ký tự cũng không tràn (đo trên chính dòng: scrollWidth ≤ clientWidth)', !!o && o.sw <= o.cw + 1 && o.doc <= o.mh + 1 && o.phai <= o.mh + 1, JSON.stringify(o));
  });
  await ca('chữ to theo cài đặt máy', { gh: POS({ bao_nghi: 'N'.repeat(80) }), token: true, rong: 360 }, async (t) => { // chuỗi dính liền: bỏ luật xuống hàng thì ca này đỏ
    await mo(t);
    await t.addStyleTag({ content: '.topbar .sub{ font-size:24px !important; }' }); // demo đặt cỡ bằng px (12) nên cỡ gốc 200% không tác dụng: gấp đôi thẳng cỡ dòng phụ
    const o = await tran(t);
    k('A3 360px, dòng phụ gấp đôi cỡ (24 px): không tràn ngang', !!o && o.sw <= o.cw + 1 && o.doc <= o.mh + 1 && o.phai <= o.mh + 1, JSON.stringify(o));
  });
  await trinh.close();
}
