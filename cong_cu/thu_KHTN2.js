#!/usr/bin/env node
// THỬ KH-TN-2 — Trắc nghiệm gợi ý món theo thể trạng chủ quán gắn ở POS (`the_chat[]` của /menu, hợp đồng v4), không ghép theo TÊN món.
// Phần 1 (luôn chạy, cả KHONG_TRINH_DUYET=1): goiYMon nạp thẳng (esbuild) + màn kết quả kết xuất bằng react-dom/server + đọc nguồn.
// Phần 2: màn kết quả THẬT trong Chromium với POS giả có `the_chat` (Playwright có sẵn ở máy; không có → "BỎ QUA", không tính đạt).
// Chạy: node cong_cu/thu_KHTN2.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const J = (x) => JSON.stringify(x);

// Dựng một module của app thành CommonJS để chạy trong Node (như thu_KHTN1).
function dung(xuat) {
  const esbuild = require('esbuild');
  const kq = esbuild.buildSync({
    stdin: { contents: xuat, resolveDir: path.join(GOC, 'src'), loader: 'jsx' }, bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'silent',
    jsx: 'automatic', loader: { '.json': 'json', '.css': 'empty' },
  });
  const m = { exports: {} };
  new vm.Script(`(function (module, exports, require) {${kq.outputFiles[0].text}\n})`, { filename: 'dung.js' }).runInThisContext()(m, m.exports, require);
  return m.exports;
}

const KHOA = 'kh_tracnghiem';
// Menu POS giả theo hợp đồng v4: tên món cố ý KHÔNG theo từ khoá cũ (TU_KHOA_MON) — trừ những món dùng làm bẫy.
const M = (ma, ten, them = {}) => ({ ma, ten, nhom: 'tea', gia: 30000, con_hang: true, the_chat: [], ...them });
const DS = [
  M('m1', 'Nước Nắng Mai', { the_chat: ['khi_hu'] }),                       // tên lạ hẳn, gắn Khí hư
  M('m2', 'Canh Đại Bổ', { the_chat: ['am_hu'] }),                          // bẫy: tên nằm trong "nên chọn" của Khí hư (cách cũ gợi ý), nhưng chủ quán gắn Âm hư
  M('m3', 'Cà phê đen'),                                                    // bẫy: không gắn thể
  M('m4', 'Nước Sương Sớm', { the_chat: ['duong_hu', 'khi_hu'] }),          // nhiều thể
  M('m5', 'Trà Đã Hết', { the_chat: ['khi_hu'], con_hang: false }),         // hết hàng
  M('m6', 'Combo Khí Hư', { the_chat: ['khi_hu'] }),                        // combo
  M('m7', 'Trà Mã Lạ', { the_chat: ['constructor', 'khong_co', 'toString'] }), // mã lạ
  M('m8', 'Nước Cân Bằng', { the_chat: ['binh_hoa'] }),                     // Bình hòa
  M('m9', 'Nước Trùng Mã', { the_chat: ['khi_hu', 'khi_hu'] }),             // mã trùng
  M('m10', 'Nước Dương Ấm', { the_chat: ['duong_hu'] }),                    // chỉ Dương hư
];
const ma = (r) => r.mon.map((m) => m.ma);

(async () => {
  console.log('Phần 1 — goiYMon (hàm thuần) + màn kết quả kết xuất tĩnh');
  const T = dung(`
    import React from 'react';
    import { renderToStaticMarkup } from 'react-dom/server';
    export { DL, MENU, TU_KHOA_MON } from './noiDung/theChat.js';
    export { ketLuan, goiYMon, ghepMon } from './tracNghiem.js';
    export { TERM_TIPS, tietKhiNgay } from './lich.js';
    export { default as TracNghiemKetQua } from './pages/TracNghiemKetQua.jsx';
    export { React, renderToStaticMarkup };
  `);
  const { DL, MENU, TU_KHOA_MON, ketLuan, goiYMon, ghepMon, TERM_TIPS, tietKhiNgay } = T;
  const klTu = (d, khiHau = 'deu') => ketLuan(DL, { ...Object.fromEntries(Object.keys(DL.groups).map((g) => [g, 10])), ...d }, { gioiTinh: 'nu', khiHau });
  const KH = klTu({ kh: 62 }), KH_DH = klTu({ kh: 62, dh: 45 }), BH = klTu({ bh: 100, kh: 0, dh: 0, ah: 0, dt: 0, tn: 0, hu: 0, ku: 0, db: 0 });
  const GIO = '2026-12-06T10:00:00';
  const goi = (kl, ds, gio = GIO) => goiYMon(DL, MENU, TU_KHOA_MON, kl, ds, gio);

  // Hàm cũ (ghép tên) chép từ goiYMon trước KH-TN-2 — chuẩn đối chứng cho A2.
  const monCu = (kl, ds, gio = GIO) => {
    const mNen = []; kl.picks.forEach((g) => MENU.nhom[g].nen.forEach((x) => mNen.push(x)));
    const mon = ghepMon(ds, mNen, TU_KHOA_MON);
    const tiet = kl.picks[0] === 'bh' ? tietKhiNgay(gio) : null;
    if (tiet) TERM_TIPS[tiet.idx][1].forEach((id) => ghepMon(ds, [TU_KHOA_MON[id]], TU_KHOA_MON).forEach((m) => mon.includes(m) || mon.unshift(m)));
    return mon.map((m) => m.ma);
  };
  k('(nền) kết luận mẫu: Khí hư · Khí hư + Dương hư · Bình hòa', J(KH.picks) === '["kh"]' && J(KH_DH.picks) === '["kh","dh"]' && BH.picks[0] === 'bh', J([KH.picks, KH_DH.picks, BH.picks]));

  // ---- A1: menu có the_chat → gợi ý theo thể chủ quán gắn ----
  console.log('— A1 menu có the_chat');
  k('A1 một thể (Khí hư): đúng món gắn khi_hu (cả tên lạ hẳn), giữ thứ tự menu, mã trùng không nhân đôi', J(ma(goi(KH, DS))) === '["m1","m4","m9"]', J(ma(goi(KH, DS))));
  k('A1 tên món đổi khác hẳn từ khoá cũ vẫn được gợi ý ("Nước Nắng Mai")', ma(goi(KH, DS)).includes('m1'));
  k('A1 món có tên khớp "nên chọn" cũ nhưng chủ quán gắn thể khác (Canh Đại Bổ = Âm hư) / không gắn thể (Cà phê đen) → KHÔNG gợi ý', !ma(goi(KH, DS)).some((x) => x === 'm2' || x === 'm3'));
  k('A1 nhiều thể (Khí hư + Dương hư): hợp các thể, món hai thể chỉ một lần, giữ thứ tự menu', J(ma(goi(KH_DH, DS))) === '["m1","m4","m9","m10"]', J(ma(goi(KH_DH, DS))));
  k('A1 bỏ món hết (con_hang false), bỏ combo', !ma(goi(KH, DS)).some((x) => x === 'm5' || x === 'm6'));
  k('A1 con_hang null / thiếu vẫn là còn bán (chỉ false mới bỏ)', J(ma(goi(KH, [M('a', 'Nước A', { the_chat: ['khi_hu'], con_hang: null }), { ma: 'b', ten: 'Nước B', the_chat: ['khi_hu'] }]))) === '["a","b"]');
  k('A1 mã lạ trong the_chat (constructor / khong_co / toString) bỏ qua: món chỉ có mã lạ không được gợi ý, không nổ', (() => { const r = goi(KH, DS); return !ma(r).includes('m7') && Array.isArray(r.mon); })());
  k('A1 Bình hòa: món gắn binh_hoa (giờ không có tiết khí khớp món)', J(ma(goi(BH, DS))) === '["m8"]', J(ma(goi(BH, DS))));
  k('A1 mảng the_chat không phải mảng (chuỗi / số / null) không nổ, coi như không gắn', (() => { const r = goi(KH, [...DS, M('x', 'Nước X', { the_chat: 'khi_hu' }), M('y', 'Nước Y', { the_chat: 5 }), M('z', 'Nước Z', { the_chat: null })]); return J(ma(r)) === '["m1","m4","m9"]'; })());
  // Tiết khí khi Bình hòa: chọn một ngày mà lời tiết khí có mã món → món ghép TÊN theo tiết đứng đầu (giữ cách cũ), món theo thể nối sau.
  let ngayTiet = null, idTiet = null;
  for (let d = 0; d < 366 && !ngayTiet; d++) {
    const gio = new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10) + 'T10:00:00';
    const t = tietKhiNgay(gio);
    const id = t && TERM_TIPS[t.idx][1].find((x) => TU_KHOA_MON[x]);
    if (id) { ngayTiet = gio; idTiet = id; }
  }
  k('(nền) tìm được một ngày có tiết khí kèm mã món', !!ngayTiet, String(ngayTiet));
  if (ngayTiet) {
    const monTiet = M('t1', 'Nước ' + TU_KHOA_MON[idTiet], { the_chat: [] });
    const ds = [DS[7], monTiet];
    const r = goi(BH, ds, ngayTiet);
    k('A1 Bình hòa + tiết khí hôm nay: món hợp tiết (khớp từ khoá, giữ cách cũ) đưa lên đầu, món binh_hoa nối sau, không trùng', ma(r)[0] === 't1' && ma(r).includes('m8') && new Set(ma(r)).size === ma(r).length, J(ma(r)));
    k('A1 tiết khí chỉ áp khi Bình hòa: Khí hư cùng ngày không đưa món tiết lên', !ma(goi(KH, [DS[0], monTiet], ngayTiet)).includes('t1'));
  }
  const r1 = goi(KH, DS);
  k('A1 chữ "nên / tránh" (Luật 80%, chữ cũ) không đổi', r1.nen.length > 0 && J(r1.nen) === J(goi(KH, [M('q', 'Q')]).nen) && J(r1.tranh) === J(goi(KH, [M('q', 'Q')]).tranh));

  // ---- A2: không món nào có the_chat → giống cách cũ ----
  console.log('— A2 dự phòng khi POS chưa gắn thể');
  const TEN_CU = [M('c1', 'Canh Đại Bổ'), M('c2', 'Linh Chi Ấm'), M('c3', 'Trà Phổ Nhĩ'), M('c4', 'Cà phê đen'), M('c5', 'Combo Phổ Nhĩ'), M('c6', 'Trà Phổ Nhĩ Hết', { con_hang: false }), M('c7', 'Hồng Tân Sinh'), M('c8', 'Món Lạ')];
  const bienThe = {
    'không có trường the_chat': TEN_CU.map(({ the_chat, ...m }) => m),
    'the_chat = []': TEN_CU,
    'the_chat = null': TEN_CU.map((m) => ({ ...m, the_chat: null })),
    'toàn mã lạ': TEN_CU.map((m) => ({ ...m, the_chat: ['khong_co', 'constructor'] })),
  };
  for (const [ten, ds] of Object.entries(bienThe)) {
    const kqTen = [KH, KH_DH, BH, klTu({ dh: 70 })].every((kl) => J(ma(goi(kl, ds))) === J(monCu(kl, ds)));
    k(`A2 (${ten}): kết quả GIỐNG cách ghép tên cũ (Khí hư, Khí hư + Dương hư, Bình hòa, Dương hư)`, kqTen);
  }
  k('A2 (đối chứng không rỗng): cách cũ trên menu này có món — Khí hư ra Canh Đại Bổ, Linh Chi, Trà Phổ Nhĩ (không Cà phê đen, combo, món hết)', J(ma(goi(KH, TEN_CU))) === J(['c1', 'c2', 'c3']), J(ma(goi(KH, TEN_CU))));
  // Chat chốt 06.12 khi gộp: dự phòng theo KẾT QUẢ (không món còn bán nào hợp thể → ghép tên cũ), không theo "cả menu" — POS nhập dần không làm lưới rỗng.
  { const ds = [...TEN_CU, M('h1', 'Nước Hết', { the_chat: ['khi_hu'], con_hang: false })];
    k('A2 dự phòng theo kết quả: món gắn thể duy nhất đang HẾT → ghép tên cũ (không rỗng)', ma(goi(KH, ds)).length > 0 && J(ma(goi(KH, ds))) === J(monCu(KH, ds)), J(ma(goi(KH, ds)))); }
  { const ds = [...TEN_CU, M('d1', 'Nước Dương', { the_chat: ['duong_hu'] })];
    k('A2 dự phòng theo kết quả: POS mới gắn thể cho món của thể KHÁC → khách Khí hư vẫn thấy món ghép tên cũ', ma(goi(KH, ds)).length > 0 && !ma(goi(KH, ds)).includes('d1') && J(ma(goi(KH, ds))) === J(monCu(KH, ds)), J(ma(goi(KH, ds)))); }
  k('A2 Bình hòa + tiết khí: dự phòng giữ đúng cách cũ', ngayTiet ? J(ma(goi(BH, [...TEN_CU, M('t1', 'Nước ' + TU_KHOA_MON[idTiet])], ngayTiet))) === J(monCu(BH, [...TEN_CU, M('t1', 'Nước ' + TU_KHOA_MON[idTiet])], ngayTiet)) : false);
  k('A2 không có menu (null / undefined / rỗng): mon = [] nhưng vẫn có chữ nên / tránh, không món giả', [null, undefined, []].every((ds) => { const r = goi(KH, ds); return r.mon.length === 0 && r.nen.length > 0; }));
  // Chỉ cần MỘT món có the_chat là chuyển sang the_chat: món không gắn thể không còn được gợi ý theo tên.
  k('K5 chỉ MỘT món gắn thể (Khí hư) trong menu còn lại là tên cũ: chỉ dùng the_chat → không gợi ý theo tên nữa (quyết định 2 của phiếu)', J(ma(goi(KH, [...TEN_CU, M('p1', 'Nước Một Mình', { the_chat: ['khi_hu'] })]))) === '["p1"]', J(ma(goi(KH, [...TEN_CU, M('p1', 'Nước Một Mình', { the_chat: ['khi_hu'] })]))));
  { const dh = klTu({ dh: 70 }), ds = [M('p1', 'Canh Đại Bổ', { the_chat: ['khi_hu'] })];
    k('K5 có the_chat nhưng KHÔNG món nào hợp thể của khách (vd Dương hư) → rơi về ghép tên cũ (chat chốt 06.12; tên không khớp thì mới rỗng → "hỏi nhân viên")', J(ma(goi(dh, ds))) === J(monCu(dh, ds)), J([ma(goi(dh, ds)), monCu(dh, ds)])); }
  k('K5 không đổi dsMenu đầu vào (không sắp xếp / xoá tại chỗ)', (() => { const cp = J(DS); goi(KH_DH, DS); goi(BH, DS, ngayTiet || GIO); return J(DS) === cp; })());

  // ---- A3 (tĩnh): màn kết quả ----
  console.log('— A3 màn kết quả (kết xuất tĩnh)');
  const gom = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const luoi = (h) => { const i = h.indexOf('class="grid2"'); if (i < 0) return ''; const j = h.indexOf('card tcr-sec', i); return gom(h.slice(i, j > 0 ? j : i + 4000)); };
  const veMan = (dsMon, phuHop = 'tren80', kl = KH) => {
    const tn = { hien: { kl, ds: null, tra: null, daLuu: true, ngay: '2026-12-04T10:00:00', phuHop }, luuLai: () => true, xoa() {}, datPhuHop: () => true };
    try { return T.renderToStaticMarkup(T.React.createElement(T.TracNghiemKetQua, { tn, menu: { dl: { data: dsMon } }, lui() {}, lamLai() {}, chonMon() {}, moHoTro: null, veGioiThieu() {} })); } catch (e) { return 'LOI:' + e.message; }
  };
  const h = veMan(DS), g = luoi(h);
  k('A3 màn kết xuất được (không lỗi)', !h.startsWith('LOI:'), h.startsWith('LOI:') ? h : '');
  k('A3 lưới "Thức uống gợi ý tại quán" có món gắn Khí hư (tên lạ) và KHÔNG có món chủ quán gắn thể khác / không gắn / hết / combo', ['Nước Nắng Mai', 'Nước Sương Sớm', 'Nước Trùng Mã'].every((x) => g.includes(x)) && ['Canh Đại Bổ', 'Cà phê đen', 'Trà Đã Hết', 'Combo Khí Hư', 'Trà Mã Lạ', 'Nước Dương Ấm', 'Nước Cân Bằng'].every((x) => !g.includes(x)), g.slice(0, 300));
  k('A3 chưa trả lời Trên / Dưới 80% → không có lưới món (Luật 80% giữ)', luoi(veMan(DS, null)) === '' && luoi(veMan(DS, 'duoi80')) === '');

  // ---- đọc nguồn (K4): đường song song ----
  console.log('— đọc nguồn');
  k('K4 tracNghiem.js lấy thể của món qua theChatMon (src/monPos.js), không đọc `the_chat` / bảng mã POS trực tiếp', /import \{[^}]*theChatMon[^}]*\} from '\.\/monPos\.js'/.test(doc('src/tracNghiem.js')) && !/\.the_chat|THE_CHAT_POS|binh_hoa|khi_hu/.test(doc('src/tracNghiem.js')));
  k('K4 "Theo mùa" (TienIch, KeHoach) vẫn ghép tên bằng ghepMon — ngoài phạm vi, không đổi', /ghepMon\(/.test(doc('src/pages/TienIch.jsx')) && /ghepMon\(/.test(doc('src/pages/KeHoach.jsx')) && !/theChatMon/.test(doc('src/pages/TienIch.jsx') + doc('src/pages/KeHoach.jsx')));
  k('K4 dữ liệu chuyên môn trắc nghiệm không đổi vì việc này: theChat.js vẫn có TU_KHOA_MON (cách dự phòng)', /export const TU_KHOA_MON/.test(doc('src/noiDung/theChat.js')));

  console.log('Phần 2 — màn kết quả thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } } // CLAUDE.md §9
  if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này (hoặc KHONG_TRINH_DUYET=1) — các ca trình duyệt CHƯA chạy');
  else await trinhDuyet(pw, DL);

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw, DL) {
  const esbuild = require('esbuild');
  const goi = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles[0].text;
  const trinh = await pw.chromium.launch();
  const GOC_URL = 'http://kh.test';
  const SDT = '0901234567';
  const { dauVet } = await import(require('url').pathToFileURL(path.join(GOC, 'src/luuMay.js')).href);
  const diem = Object.fromEntries(Object.keys(DL.groups).map((g) => [g, 10])); diem.kh = 62; // Khí hư rõ (> 40), không thể phụ
  const BAN = { gioiTinh: 'nu', ngay: '2026-12-04T10:00:00', diem, khiHau: 'deu', phuHop: 'tren80' };
  const gieo = { [KHOA]: J(BAN), kh_chu: dauVet(SDT), kh_token: 'tok-' + SDT };

  async function ca(ten, menu, chay) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 } });
    const trang = await ctx.newPage();
    const loi = [];
    trang.on('pageerror', (e) => loi.push(e.message));
    await trang.addInitScript((g) => { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(g)) localStorage.setItem(x, v); } }, gieo);
    await trang.route(`${GOC_URL}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname;
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="vi"><head><meta charset="utf-8"></head><body><div id="root"></div><script src="/bundle.js"></script></body></html>' });
      const duong = p.slice('/api/kh'.length);
      if (duong === '/toi') return json(200, { khach: { sdt: SDT, ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      if (duong === '/menu') return json(200, { success: true, data: menu });
      if (duong === '/hang' || duong === '/chuong-trinh') return json(200, { success: true, data: [] });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    try { await chay(trang, loi); } catch (e) {
      console.log(`  ! ca "${ten}" vỡ: ${trang.url()} | lỗi trang: ${loi.join('|') || 'không'}`);
      console.log('  ! màn đang hiện: ' + (await trang.locator('body').innerText().catch(() => '?')).replace(/\s+/g, ' ').slice(0, 400));
      throw e;
    } finally { await ctx.close(); }
  }
  const vao = async (t) => {
    await t.goto(GOC_URL + '/trangchu'); await t.waitForSelector('.phone');
    await t.getByText('Xem kết quả').locator('visible=true').first().click();
    await t.getByText('Bạn đã chọn: Trên 80%').waitFor({ timeout: 8000 });
  };
  const luoiTen = (t) => t.locator('.grid2').first().innerText();

  await ca('the-chat', DS, async (t, loi) => {
    await vao(t); await t.waitForTimeout(400);
    const g = await luoiTen(t);
    k('A3 (Chromium) POS gắn Khí hư: lưới món có "Nước Nắng Mai", "Nước Sương Sớm" (tên không liên quan từ khoá cũ)', g.includes('Nước Nắng Mai') && g.includes('Nước Sương Sớm'), g.replace(/\s+/g, ' ').slice(0, 200));
    k('A3 (Chromium) lưới KHÔNG có món gắn thể khác / không gắn / hết / combo (Canh Đại Bổ, Cà phê đen, Trà Đã Hết, Combo Khí Hư, Nước Dương Ấm)', ['Canh Đại Bổ', 'Cà phê đen', 'Trà Đã Hết', 'Combo Khí Hư', 'Nước Dương Ấm'].every((x) => !g.includes(x)));
    k('A3 (Chromium) không lỗi trang', loi.length === 0, loi.join('|'));
  });
  // POS chưa gắn thể cho món nào → dự phòng theo tên: màn vẫn có món (không trống).
  await ca('du-phong-ten', [M('c1', 'Canh Đại Bổ'), M('c2', 'Cà phê đen'), M('c3', 'Linh Chi Ấm')], async (t, loi) => {
    await vao(t); await t.waitForTimeout(400);
    const g = await luoiTen(t);
    k('A2 (Chromium) POS chưa nhập the_chat: lưới vẫn có món ghép theo tên cũ (Canh Đại Bổ, Linh Chi Ấm), không có Cà phê đen', g.includes('Canh Đại Bổ') && g.includes('Linh Chi Ấm') && !g.includes('Cà phê đen'), g.replace(/\s+/g, ' ').slice(0, 200));
    k('A2 (Chromium) không lỗi trang', loi.length === 0, loi.join('|'));
  });

  await trinh.close();
}
