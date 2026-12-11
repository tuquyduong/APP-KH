#!/usr/bin/env node
// THỬ KH-SUA-NHO-4 — bốn lỗi nhỏ:
// (1) Thanh toán, khối "Voucher chưa dùng được": voucher POS xét `dung_duoc: false` mà không `ly_do` (lời dự phòng voucher_loi) → chữ XÁM như Giỏ (không đỏ); POS cũ → đỏ như Giỏ.
// (2) Kho thẻ món — cờ "menu có nhãn" (thẻ chừa một dòng chip) + danh sách nhu cầu (chip nhu cầu) — ghi từ dữ liệu menu ngay khi có, MỘT chỗ (dungMenu.js → ghiKhoTuMenu):
//     mở thẳng /tracnghiem (kết quả) thẻ có dòng chip nhãn ngay lần vẽ đầu và có chip nhu cầu; `monTheoNhan` bỏ nhãn thiếu tên như `nhanMon`.
// (3) Hộp tin 🔔: tab khác đọc tin / đổi khách / đăng xuất (sự kiện `storage`) → tab này vẽ lại số, quên danh sách của khách trước.
// (4) thu_KHNHAC2 charset — sửa trong chính bài đó (không thử ở đây).
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHSUANHO4.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

// ── localStorage + fetch giả (hộp tin) + window ghi lại trình nghe — đặt TRƯỚC khi nạp src/hopTin.js ──
const khoMay = new Map();
globalThis.localStorage = { getItem: (x) => (khoMay.has(x) ? khoMay.get(x) : null), setItem: (x, v) => khoMay.set(x, String(v)), removeItem: (x) => khoMay.delete(x) };
const NGHE = [];
globalThis.window = { addEventListener: (ev, f) => NGHE.push([ev, f]), removeEventListener: () => {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/120' }, configurable: true, writable: true });
const TREO = []; // lời hỏi /thong-bao đang chờ: [{ auth, tra(dl) }]
globalThis.fetch = (url, o) => {
  const p = String(url).replace(/^.*\/api\/kh/, '');
  if (!p.startsWith('/thong-bao')) return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
  return new Promise((xong) => TREO.push({ auth: (o.headers && o.headers.Authorization) || '', tra: (dl) => xong({ ok: true, status: 200, json: async () => dl }) }));
};
const BAY = '2026-12-09T10:00:00';
const TIN = (id, tieu_de) => ({ id, tieu_de, luc: '2026-12-08T09:00:00', nhom: 'uu_dai', noi_dung: 'x', mo: 'trang_chu' });
const BG = (them = {}) => ({ success: true, dong: [], tam_tinh: 70000, giam: [], phi_giao: 0, tong: 70000, ma_giam_loi: null, voucher_loi: [], ...them });

(async () => {
  console.log('Phần 1 — (1) voucher Thanh toán theo luật Giỏ');
  const DD = await nap('src/datDon.js');
  const VG = await nap('src/voucherGio.js');
  const doc = DD.docBaoGia || (() => null);
  const cd = VG.dsChuaDung || (() => []);
  const moi = doc(BG({ voucher_loi: [{ ma: 'MIN100', code: 'VOUCHER_CHUA_DU_DON', error: 'Đơn chưa đủ tối thiểu 100.000đ' }, { ma: 'LA', code: 'VOUCHER_KHONG_TON_TAI', error: 'Voucher không có trong ví' }],
    vouchers_xet: [{ ma: 'OK', dung_duoc: true, ly_do: null }, { ma: 'MIN100', dung_duoc: false, ly_do: null }, { ma: 'ZERO', dung_duoc: false, ly_do: 'Không giảm được trên đơn này (0đ)' }] }));
  const ra = cd(moi, ['OK', 'MIN100', 'ZERO', 'LA']);
  k('V1 POS xét "chưa dùng được" mà KHÔNG gửi ly_do → lời dự phòng voucher_loi, xet: true (chữ xám như Giỏ, không đỏ)', J(ra.find((x) => x.ma === 'MIN100')) === J({ ma: 'MIN100', loi: 'Đơn chưa đủ tối thiểu 100.000đ', xet: true }), J(ra));
  k('V1 có ly_do → xet: true (như trước); mã POS không xét (chỉ có voucher_loi) → xet: false (đỏ — Giỏ cũng đỏ)', (ra.find((x) => x.ma === 'ZERO') || {}).xet === true && (ra.find((x) => x.ma === 'LA') || {}).xet === false, J(ra));
  const cu = doc(BG({ voucher_loi: [{ ma: 'V1', code: 'VOUCHER_CHUA_DU_DON', error: 'Lời cũ V1' }] }));
  k('V2 POS cũ (không vouchers_xet) → nguyên voucher_loi, xet: false (đỏ như Giỏ)', J(cd(cu, ['V1'])) === J([{ ma: 'V1', loi: 'Lời cũ V1', xet: false }]), J(cd(cu, ['V1'])));
  // Luật của Giỏ (GioHang.jsx VoucherGio): xám khi POS xét dung_duoc false và POS chưa tính giảm mã đó; đỏ khi chỉ có voucher_loi.
  const gioXam = (bg, ma, maGiam) => { const x = VG.xetVoucher && VG.xetVoucher(bg, ma); return !!x && x.dungDuoc === false && VG.trangThaiVoucher(ma, bg, maGiam) !== 'dung'; };
  const caCa = [[moi, ['OK', 'MIN100', 'ZERO', 'LA']], [moi, []], [cu, ['V1']],
    [doc(BG({ voucher_loi: [{ ma: 'Z0', code: 'VOUCHER_KHONG_GIAM', error: 'Voucher Z0: 0đ' }], vouchers_xet: [{ ma: 'Z0', dung_duoc: false, ly_do: null }] })), []]];
  const lech = caCa.flatMap(([bg, gui]) => cd(bg, gui).filter((x) => x.xet !== gioXam(bg, x.ma, '')).map((x) => x.ma));
  k('V3 MỌI dòng "Voucher chưa dùng được" xám / đỏ ĐÚNG như ô cùng mã ở Giỏ (cả khi không gửi mã nào)', lech.length === 0, J(lech));
  const tt = docTho('src/pages/ThanhToan.jsx'), gh = docTho('src/pages/GioHang.jsx'), css = docTho('src/giaoDien/voucher.css');
  k('V4 Thanh toán vẽ theo cờ xet: xám vc-ly + khoá gio.vc.lyDo; đỏ vc-loi + gio.vc.loi — cùng lớp / khoá với Giỏ; .vc-ly màu --muted của demo (không màu mới)',
    /className=\{x\.xet \? 'vc-ly' : 'vc-loi'\}/.test(tt) && /ndDau\(x\.xet \? 'gio\.vc\.lyDo' : 'gio\.vc\.loi'\)/.test(tt) && /className="vc-ly" \{\.\.\.ndDau\('gio\.vc\.lyDo'\)\}/.test(gh)
    && /\.vc-ly\{[^}]*color:var\(--muted\)/.test(css));

  console.log('Phần 1 — (2) kho thẻ món (cờ nhãn + nhu cầu) từ dữ liệu menu');
  const MP = await nap('src/monPos.js');
  const NHAN = (ma, ten) => ({ ma, ten, mau: '#FFF1E0', mau_chu: '#9A4A00' });
  const coNhan = typeof MP.ghiKhoTuMenu === 'function' && typeof MP.layCoNhanMenu === 'function';
  let n1 = null;
  if (coNhan) {
    MP.ghiKhoTuMenu({ data: [{ ma: 'A', nhan: [] }, { ma: 'B', nhan: [NHAN('hot', 'Hot')] }] }); const a = MP.layCoNhanMenu();
    MP.ghiKhoTuMenu({ data: [{ ma: 'A', nhan: [NHAN('hot', ' ')] }] }); const b = MP.layCoNhanMenu();
    MP.ghiKhoTuMenu(null); const c = MP.layCoNhanMenu();
    MP.ghiKhoTuMenu({ data: [{ ma: 'B', nhan: [NHAN(null, 'Món của tuần')] }] }); const d = MP.layCoNhanMenu();
    n1 = [a, b, c, d];
  }
  k('N1 ghiKhoTuMenu(dl) đặt cờ từ dữ liệu /menu (có món mang nhãn có tên → true; nhãn tên trống / không menu → false; nhãn ma null vẫn tính)', coNhan && J(n1) === J([true, false, false, true]), J({ n1, loi: MP.loiNap }));
  const mp = docTho('src/monPos.js'), dm = docTho('src/dungMenu.js');
  const thanNhuCau = (mp.match(/export function dungNhuCauTuMenu[\s\S]*?\n}\n/) || [''])[0];
  const thanGhi = (mp.match(/export function ghiKhoTuMenu[\s\S]*?\n}\n/) || [''])[0];
  k('N2 kho thẻ món KHÔNG còn ghi trong dungNhuCauTuMenu (chỉ Trang chủ / Menu gọi) — chỉ ghiKhoTuMenu ghi kho nhu cầu + kho cờ, mỗi kho một chỗ', thanNhuCau.length > 0 && !/khoCoNhan|khoNhuCauDs|\.dat\(/.test(thanNhuCau)
    && (mp.match(/khoCoNhan\.dat\(/g) || []).length === 1 && (mp.match(/khoNhuCauDs\.dat\(/g) || []).length === 1 && /khoCoNhan\.dat\(/.test(thanGhi) && /khoNhuCauDs\.dat\(/.test(thanGhi), thanNhuCau.slice(0, 200));
  k('N3 dungMenu.js (menu của cả App) ghi kho NGAY khi có dữ liệu: bản lưu lúc mở App, trước datTt ở cả hai đường lấy /menu, và theo bản đang hiện',
    /import \{ ghiKhoTuMenu \} from '\.\/monPos\.js'/.test(dm) && /ban\.current = docMenuLuu\(\); ghiKhoTuMenu\(ban\.current && ban\.current\.dl\)/.test(dm)
    && (dm.match(/ghiKhoTuMenu\(dl\);\n\s*datTt\(/g) || []).length === 2 && /useEffect\(\(\) => \{ ghiKhoTuMenu\(tt\.dl\); \}, \[tt\.dl\]\)/.test(dm));
  let n5 = null;
  if (typeof MP.ghiKhoTuMenu === 'function' && typeof MP.layNhuCauMenu === 'function') {
    MP.ghiKhoTuMenu({ data: [], nhu_cau_ds: [{ id: 'ngu_ngon', ten: 'Ngủ sâu', icon: 'moon' }, { id: '', ten: 'Rác' }, { id: 'am_bung', ten: 'Ấm bụng', icon: 'lạ' }] });
    const a = MP.layNhuCauMenu(); MP.ghiKhoTuMenu({ data: [], nhu_cau_ds: [{ id: 'ngu_ngon', ten: 'Ngủ sâu', icon: 'moon' }, { id: '', ten: 'Rác' }, { id: 'am_bung', ten: 'Ấm bụng', icon: 'lạ' }] });
    const b = MP.layNhuCauMenu();
    n5 = { ds: (a || []).map((n) => [n.ma, n.ten]), giu: a === b };
  }
  k('N5 ghiKhoTuMenu ghi danh sách nhu cầu của quán (nhu_cau_ds POS, cùng luật layNhuCauDs) cho thẻ món; cùng nội dung → giữ nguyên kho (thẻ không vẽ lại)',
    !!n5 && J(n5.ds) === J([['ngu_ngon', 'Ngủ sâu'], ['am_bung', 'Ấm bụng']]) && n5.giu, J(n5));
  const menu = [{ ma: 'A', nhan: [{ ma: 'hot', ten: '' }] }, { ma: 'B', nhan: [NHAN('hot', 'Hot')] }, { ma: 'C', nhan: [{ ma: 'hot' }] }, { ma: 'D', nhan: [{ ma: 'hot', ten: '   ' }, null] }, { ma: 'E', nhan: null }];
  const mt = MP.monTheoNhan ? MP.monTheoNhan(menu, 'hot').map((m) => m.ma) : null;
  k('N4 monTheoNhan bỏ nhãn thiếu tên / tên trống (như nhanMon) — món không có chip "Hot" thì không vào tab / nhóm Hot', J(mt) === J(['B']), J(mt));
  k('N4 monNoiBat theo cùng luật', MP.monNoiBat && J(MP.monNoiBat(menu).hot.map((m) => m.ma)) === J(['B']));

  console.log('Phần 1 — (3) hộp tin nghe tab khác');
  const H = await nap('src/hopTin.js');
  const LM = await nap('src/luuMay.js');
  const nghe = NGHE.filter(([ev]) => ev === 'storage').map(([, f]) => f);
  k('T1 hopTin.js đăng ký nghe sự kiện `storage` (một trình nghe — ngheTabKhac)', typeof H.ngheTabKhac === 'function' && nghe.length === 1 && nghe[0] === H.ngheTabKhac, J({ n: nghe.length, loi: H.loiNap }));
  const phat = (e) => nghe.forEach((f) => f(e));
  const datKho = () => { khoMay.set('kh_token', 'tok-A'); H.khoHopTin.dat({ chu: H.phienHopTin(true), trangThai: 'co', ds: H.docDanhSach({ data: [TIN('1', 'Tin của khách A')] }, BAY), luc: 1, loi: false }); };
  const conTinA = () => H.khoHopTin.lay().ds.some((t) => t.tieuDe === 'Tin của khách A') && H.laCuaPhien(H.khoHopTin.lay(), true);
  const tinhHuong = [
    ['tab kia đổi khách (kh_chu đổi)', { key: 'kh_chu', newValue: 'dau-vet-B', oldValue: 'dau-vet-A' }, false],
    ['tab kia đăng xuất (kh_chu mất)', { key: 'kh_chu', newValue: null, oldValue: 'dau-vet-A' }, false],
    ['tab kia mất token (kh_token mất)', { key: 'kh_token', newValue: null, oldValue: 'tok-A' }, false],
    ['kho bị xoá hết (clear → key null)', { key: null, newValue: null }, false],
    ['token đổi, cùng khách (gia hạn — kh_chu giữ)', { key: 'kh_token', newValue: 'tok-A2', oldValue: 'tok-A' }, true],
    ['khoá khác (giỏ)', { key: 'kh_gio', newValue: '[]' }, true],
  ];
  for (const [ten, e, giu] of tinhHuong) {
    datKho(); phat(e);
    k(`T2 ${ten} → ${giu ? 'GIỮ danh sách' : 'QUÊN danh sách ngay (không còn tin khách trước)'}`, nghe.length === 1 && conTinA() === giu, J(H.khoHopTin.lay()));
  }
  datKho(); const truoc = H.khoHopTin.lay(); phat({ key: LM.KHOA_TIN_DA_DOC || 'kh_tin_da_doc', newValue: '["1"]' });
  k('T3 tab kia đọc tin (kh_tin_da_doc đổi) → kho báo đổi (chuông vẽ lại số), danh sách giữ', nghe.length === 1 && H.khoHopTin.lay() !== truoc && conTinA());
  // T4 — lời hỏi của khách trước về MUỘN sau khi quên (tab kia đổi khách) không được ghi vào kho dù chuỗi phiên trùng (đời phiên của trang này không đổi)
  khoMay.set('kh_token', 'tok-A'); H.quenHopTin(); TREO.length = 0;
  const p1 = H.taiHopTin(true, BAY, true, 1000);
  H.quenHopTin(); khoMay.set('kh_token', 'tok-B');
  const p2 = H.taiHopTin(true, BAY, true, 2000);
  const [h1, h2] = TREO;
  if (h1) h1.tra({ data: [TIN('1', 'Tin của khách A')] });
  await p1;
  const giua = H.khoHopTin.lay().ds.map((t) => t.tieuDe);
  if (h2) h2.tra({ data: [TIN('2', 'Tin của khách B')] });
  await p2;
  const sau = H.khoHopTin.lay().ds.map((t) => t.tieuDe);
  k('T4 lời hỏi gửi bằng token khách A về muộn (sau khi quên) → BỎ, không lúc nào hiện tin của A; lời hỏi mới (token B) → tin của B',
    TREO.length === 2 && h1.auth === 'Bearer tok-A' && h2.auth === 'Bearer tok-B' && J(giua) === '[]' && J(sau) === J(['Tin của khách B']), J({ giua, sau, n: TREO.length }));
  k('T5 cùng đường xoá: quenHopTin vẫn là chỗ duy nhất quên (App.jsx donPhien + ngheTabKhac)', /quenHopTin\(\)/.test(docTho('src/App.jsx')) && /export function ngheTabKhac[\s\S]{0,400}quenHopTin\(\)/.test(docTho('src/hopTin.js')));
  k('T6 khoá nghe lấy từ chỗ khai báo (luuMay KHOA_CHU / KHOA_TIN_DA_DOC, api KHOA_TOKEN) — không viết lại chuỗi khoá', LM.KHOA_CHU === 'kh_chu' && /KHOA_TOKEN/.test(docTho('src/hopTin.js'))
    && !/'kh_chu'|'kh_token'/.test(docTho('src/hopTin.js')));

  console.log('Phần 2 — App thật trong Chromium + POS giả');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  delete globalThis.window; // phần 1 đặt window giả cho hopTin.js — dungApp (esbuild) không cần
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  const LM = await nap('src/luuMay.js');
  const SDT_A = '0912000111', SDT_B = '0909123456';
  const ngayDau = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  async function moCtx(pos, { rong = 390, gieo = {} } = {}) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(({ gieo, ngay }) => {
      if (localStorage.getItem('__gieo')) return; localStorage.setItem('__gieo', '1'); // một lần cho cả ngữ cảnh (hai tab dùng chung kho)
      localStorage.setItem('kh_ngay_man_dau', ngay);
      for (const [x, v] of Object.entries(gieo)) localStorage.setItem(x, v);
    }, { gieo, ngay: ngayDau() });
    await PG.ganVao(ctx, pos);
    return ctx;
  }
  const trang = async (ctx) => { const t = await ctx.newPage(); t.setDefaultTimeout(10000); const loi = []; t.on('pageerror', (e) => loi.push(e.message)); return { t, loi }; };
  const tran = (t) => t.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1).catch(() => true);

  // ── (1) Thanh toán: POS xét voucher không dùng được, không ly_do → dòng XÁM như Giỏ ──
  {
    const pos = PG.taoPos(); pos.tinh.vcXet = true; pos.tinh.vcXetKhongLy = true;
    const kh = pos.khach.get(SDT_A);
    kh.vc = [['VC20K', 'Giảm 20.000đ', 'tien', 20000, 0], ['MIN100', 'Giảm 15.000đ cho đơn từ 100.000đ', 'tien', 15000, 100000]].map(([code, moTa, kieu, gt, min]) => ({
      code, mo_ta: moTa, nguon: 'doi_diem', kieu, min_order: min, giam_ship: 0, ap_dung: 'tat_ca', chinh_chu: 1, status: 'available', discount_type: 'fixed', discount_value: gt, expires_at: '2026-12-20T23:59:59' }));
    const ctx = await moCtx(pos, { gieo: { kh_token: pos.capToken(SDT_A), kh_chu: LM.dauVet(SDT_A), kh_gio: '[{"ma":"TLB","so_luong":2,"ghi_chu":""}]' } });
    const { t, loi } = await trang(ctx);
    try {
      await t.goto(PG.URL0 + '/giohang'); await t.locator('#cart .vc-chon', { hasText: 'MIN100' }).waitFor();
      let gio = null;
      for (let i = 0; i < 40 && !(gio && gio.tat); i++) { gio = await t.locator('#cart .vc-chon', { hasText: 'MIN100' }).evaluate((e) => ({ tat: e.classList.contains('vc-tat'), ly: !!e.querySelector('.vc-ly'), loi: !!e.querySelector('.vc-loi'), mau: e.querySelector('.vc-ly, .vc-loi') ? getComputedStyle(e.querySelector('.vc-ly, .vc-loi')).color : '' })); await t.waitForTimeout(150); }
      await t.goto(PG.URL0 + '/thanhtoan'); await t.locator('.vc-chua').waitFor();
      const ds = await t.locator('.vc-chua > div:not(.vc-chua-t)').evaluateAll((es) => es.map((e) => ({ lop: e.className, chu: e.textContent.trim(), khoa: (e.querySelector('[data-nd-khoa]') || {}).getAttribute ? e.querySelector('[data-nd-khoa]').getAttribute('data-nd') : '', mau: getComputedStyle(e).color })));
      const min = ds.find((x) => x.chu.startsWith('MIN100')) || {};
      k('C1 [390] Giỏ: MIN100 (POS xét không dùng được, không ly_do) mờ, chữ xám vc-ly', !!gio && gio.tat && gio.ly && !gio.loi, J(gio));
      k('C1 [390] Thanh toán: dòng MIN100 trong "Voucher chưa dùng được" XÁM (vc-ly, khoá gio.vc.lyDo, CÙNG màu chữ với Giỏ) — không đỏ vc-loi', min.lop === 'vc-ly' && min.khoa === 'gio.vc.lyDo' && !!gio && min.mau === gio.mau && min.mau !== 'rgb(198, 40, 40)', J({ ds, gio }));
      k('C1 [390] không tràn ngang, không lỗi JS', !(await tran(t)) && loi.length === 0, loi[0]);
      if (luu) { await t.locator('.vc-chua').scrollIntoViewIfNeeded(); await t.waitForTimeout(150); await t.screenshot({ path: path.join(luu, 'thanh_toan_vc_xam_390.png') }); }
    } catch (e) { k('C1 chạy hết luồng', false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
  }

  // ── (2) Mở thẳng /tracnghiem → kết quả: mọi thẻ món chừa dòng chip NGAY lần vẽ đầu, tên / giá thẳng hàng ──
  const G = ['bh', 'kh', 'dh', 'ah', 'dt', 'tn', 'hu', 'ku', 'db'];
  const diem = Object.fromEntries(G.map((g) => [g, 10])); diem.kh = 62;
  const TN = J({ gioiTinh: 'nu', ngay: '2026-12-04T10:00:00', diem, khiHau: 'deu', phuHop: 'tren80' });
  for (const [rong, banLuu] of [[390, false], [360, false], [390, true]]) {
    const ten = `${rong}${banLuu ? ' · menu từ bản lưu trên máy' : ' · menu lấy từ POS'}`;
    const pos = PG.taoPos();
    for (const m of pos.menu.data) if (m.ma === 'THH') m.the_chat = ['khi_hu']; // Tàu hũ Gừng (KHÔNG nhãn) cùng hợp Khí hư → cùng hàng lưới với Trà Lục Bảo (có nhãn)
    pos.menu.nhu_cau_ds = pos.menu.nhu_cau_ds.map((n) => (n.id === 'ngu_ngon' ? { ...n, ten: 'Ngủ sâu giấc' } : n)); // tên POS khác tên mặc định của App → chip phải lấy từ POS
    const gieo = { kh_token: pos.capToken(SDT_A), kh_chu: LM.dauVet(SDT_A), kh_tracnghiem: TN };
    if (banLuu) gieo.kh_menu = J({ luc: '2026-12-09 09:00:00', at: Date.now(), data: pos.menu.data, topping_toi_da_phan: pos.menu.topping_toi_da_phan });
    const ctx = await moCtx(pos, { rong, gieo });
    await ctx.addInitScript(() => { // ghi lại lúc thẻ món XUẤT HIỆN: đã có dòng chip chưa (lần vẽ đầu, trước mọi lần vẽ lại)
      window.__the = [];
      new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) for (const c of [n, ...n.querySelectorAll('.prod-card')]) if (c.classList && c.classList.contains('prod-card')) window.__the.push(!!c.querySelector('.nhan-the')); })
        .observe(document, { childList: true, subtree: true });
    });
    const { t, loi } = await trang(ctx);
    try {
      await t.goto(PG.URL0 + '/tracnghiem'); await t.locator('.tc-prev').locator('visible=true').first().waitFor();
      await t.evaluate(() => { window.__the = []; });
      await t.locator('.tc-prev').locator('visible=true').first().click(); await t.locator('.grid2 .prod-card').first().waitFor(); await t.waitForTimeout(400);
      const the = await t.locator('.grid2 .prod-card').evaluateAll((es) => es.filter((e) => e.offsetParent).map((e) => {
        const r = (s) => { const x = e.querySelector(s); return x ? Math.round(x.getBoundingClientRect().top) : null; };
        return { y: Math.round(e.getBoundingClientRect().top), dong: !!e.querySelector('.nhan-the'), trong: !!e.querySelector('.nhan-trong'), ten: r('.prod-name'), gia: r('.prod-price, .lad'),
          mon: (e.querySelector('.prod-name') || {}).textContent, nc: [...e.querySelectorAll('.prod-tags .pill')].map((x) => x.textContent.trim()) };
      }));
      const dau = await t.evaluate(() => window.__the);
      k(`C2 [${ten}] lưới "Thức uống gợi ý tại quán" có thẻ món không nhãn (bài có ý nghĩa)`, the.length >= 2 && the.some((x) => x.trong), J(the));
      k(`C2 [${ten}] menu có nhãn → MỌI thẻ chừa đúng một dòng chip (thẻ không nhãn có dòng trống)`, the.length > 0 && the.every((x) => x.dong), J(the));
      k(`C2 [${ten}] ngay lần vẽ ĐẦU mỗi thẻ đã có dòng chip (không nhảy một nhịp)`, dau.length > 0 && dau.every(Boolean), J(dau));
      const hang = Object.values(the.reduce((a, x) => { (a[x.y] = a[x.y] || []).push(x); return a; }, {})).filter((h) => h.length > 1);
      const nc = Object.fromEntries(the.map((x) => [x.mon, x.nc]));
      if (!banLuu) k(`C2 [${ten}] thẻ món có chip nhu cầu theo nhu_cau_ds của POS (Trà Lục Bảo: Ngủ sâu giấc · Giải nhiệt; Tàu hũ Gừng: Ấm bụng)`,
        J(nc['Trà Lục Bảo']) === J(['Ngủ sâu giấc', 'Giải nhiệt']) && J(nc['Tàu hũ Gừng']) === J(['Ấm bụng']), J(nc));
      // bản lưu trên máy (menuLuu.js) không giữ nhu_cau_ds → tên theo danh sách dự phòng của App (layNhuCauDs) — vẫn phải có chip (Phát hiện của phiếu)
      else k(`C2 [${ten}] thẻ món có chip nhu cầu (Trà Lục Bảo 2 chip, Tàu hũ Gừng 1 chip)`, (nc['Trà Lục Bảo'] || []).length === 2 && (nc['Tàu hũ Gừng'] || []).length === 1, J(nc));
      k(`C2 [${ten}] tên, giá thẳng hàng trong từng hàng lưới`, hang.length > 0 && hang.every((h) => h.every((x) => x.ten === h[0].ten && x.gia === h[0].gia)), J(hang));
      k(`C2 [${ten}] không tràn ngang, không lỗi JS`, !(await tran(t)) && loi.length === 0, loi[0]);
      if (luu && !banLuu) { await t.locator('.grid2').first().scrollIntoViewIfNeeded(); await t.waitForTimeout(150); await t.screenshot({ path: path.join(luu, `tracnghiem_the_mon_${rong}.png`) }); }
    } catch (e) { k(`C2 [${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
  }

  // ── (3) Hộp tin, hai tab cùng trình duyệt ──
  {
    const pos = PG.taoPos(); pos.tinh.hopTin = true;
    pos.tinKhach = { [SDT_A]: [TIN('31', 'Tin riêng khách A — một'), TIN('30', 'Tin riêng khách A — hai'), TIN('29', 'Tin riêng khách A — ba')], [SDT_B]: [TIN('40', 'Tin riêng khách B')] };
    const tokB = pos.capToken(SDT_B);
    const ctx = await moCtx(pos, { gieo: { kh_token: pos.capToken(SDT_A), kh_chu: LM.dauVet(SDT_A) } });
    const A = await trang(ctx), B = await trang(ctx);
    const so = async () => { const c = B.t.locator('#home .tin-chuong'); return (await c.count()) ? ((await c.locator('.tin-so').count()) ? await c.locator('.tin-so').innerText() : '') : null; };
    const choSo = async (dk) => { let s; for (let i = 0; i < 40; i++) { s = await so(); if (dk(s)) return s; await B.t.waitForTimeout(100); } return s; };
    try {
      await B.t.goto(PG.URL0 + '/trangchu'); await B.t.locator('#home .tin-chuong').waitFor();
      await A.t.goto(PG.URL0 + '/trangchu'); await A.t.locator('#home').waitFor();
      const s0 = await choSo((s) => s === '3');
      k('C3 tab B (khách A): chuông "3"', s0 === '3', s0);
      await A.t.evaluate(() => localStorage.setItem('kh_tin_da_doc', JSON.stringify(['31'])));
      const s1 = await choSo((s) => s === '2');
      k('C3 tab A đọc một tin → tab B chuông còn "2" (không tải lại trang)', s1 === '2', s1);
      // KH-PHIEN-TAB: tab khác đổi sang khách KHÁC → tab B TẢI LẠI thành khách mới (App.jsx, phienTab.js) — không còn số của khách A, chuông là của khách B
      await B.t.evaluate(() => { window.__tabB = 1; });
      const truoc = pos.goi.filter((g) => g.duong === '/thong-bao').length;
      await A.t.evaluate(({ tok, chu }) => { localStorage.setItem('kh_token', tok); localStorage.setItem('kh_chu', chu); }, { tok: tokB, chu: LM.dauVet(SDT_B) });
      let taiLai = false;
      for (let i = 0; i < 60 && !taiLai; i++) { taiLai = await B.t.evaluate(() => window.__tabB === undefined).catch(() => false); if (!taiLai) await B.t.waitForTimeout(100); }
      k('C3 tab A đổi sang khách B → tab B tải lại trang (không giữ state khách A)', taiLai);
      await B.t.waitForLoadState('load').catch(() => {});
      const s3 = await choSo((s) => s === '1');
      const goiMoi = pos.goi.filter((g) => g.duong === '/thong-bao').slice(truoc);
      k('C3 sau khi tải lại: chuông "1" của khách B, không còn "3" / "2" của khách A; mọi lượt /thong-bao mới bằng token khách B',
        s3 === '1' && goiMoi.length >= 1 && goiMoi.every((g) => pos.token.get((g.auth || '').replace(/^Bearer /, '')) === SDT_B), J({ s3, goi: goiMoi.map((g) => pos.token.get((g.auth || '').replace(/^Bearer /, ''))) }));
      if (luu) { await B.t.bringToFront(); await B.t.screenshot({ path: path.join(luu, 'hop_tin_tab_khac_390.png') }); }
      await A.t.evaluate(() => { localStorage.removeItem('kh_token'); localStorage.removeItem('kh_chu'); });
      const s4 = await choSo((s) => s === null);
      k('C3 tab A đăng xuất → tab B không còn chuông / số của khách B', s4 === null, s4);
      k('C3 hai tab không lỗi JS', A.loi.length === 0 && B.loi.length === 0, A.loi[0] || B.loi[0]);
    } catch (e) { k('C3 chạy hết luồng', false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
  }
  await trinh.close();
}
