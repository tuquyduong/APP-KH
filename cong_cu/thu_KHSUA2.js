#!/usr/bin/env node
// THỬ KH-SUA-2 — gom lỗi nhỏ (21 mục B1–B23; B11, B12, B20 KHÔNG làm — xem trang_thai.md `## Câu hỏi`). Ca đặt tên theo mục: `B1 …`, `B9 …`.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần nạp thẳng (kehoach, datDon, voucherGio, quangCao, nd) + đọc nguồn + dựng thành phần bằng react-dom/server.
// Phần 2: App thật trong Chromium 390×844 (máy dựng của thu_KHMUA1b.js) cho mục giao diện / thời điểm: B2, B5, B8, B9, B13, B17, B22, B23.
// Chạy: node cong_cu/thu_KHSUA2.js → dòng cuối "n đạt · m hỏng". Không có Playwright / KHONG_TRINH_DUYET=1 → phần 2 BỎ QUA (không tính hỏng).
'use strict';
// Trạng thái chính sách App đang dùng (KH-CS-2-BAT 19:30 12.12: bản 1 → 2, Điều kiện giao dịch chung bật) — ca trình duyệt theo tệp, không ghi cứng trạng thái tắt.
const CS_TT = (() => { try { return require('fs').readFileSync(require('path').join(__dirname, '../src/chinhSach.js'), 'utf8'); } catch { return ''; } })();
const PB = Number((/export const PHIEN_BAN_CHINH_SACH = (\d+);/.exec(CS_TT) || [])[1]) || 1;
const BAT_DK = /export const BAT_DIEU_KIEN = true;/.test(CS_TT);

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boChuThich(docTho(f));
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} chạy không lỗi`, false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e); } };

// Kho giả + trình duyệt giả TRƯỚC khi nạp mô-đun của App.
const khoGia = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
globalThis.localStorage = khoGia();
globalThis.sessionStorage = khoGia();
globalThis.document = { visibilityState: 'visible', addEventListener() {}, querySelector: () => null };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };

// Dựng một thành phần của App ra HTML (react-dom/server) — khuôn của thu_KHUI5b.js.
function thanhPhan(tep) {
  const esbuild = require('esbuild');
  const kq = esbuild.buildSync({
    stdin: { contents: `import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import T from './${tep}'; export const ve = (props) => renderToStaticMarkup(React.createElement(T, props));`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', write: false, logLevel: 'silent', nodePaths: [path.join(GOC, 'node_modules')],
    loader: { '.json': 'json', '.css': 'empty', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"' },
  });
  const m = { exports: {} };
  new vm.Script(`(function (module, exports, require) {${kq.outputFiles[0].text}\n})`, { filename: tep }).runInThisContext()(m, m.exports, require);
  return m.exports;
}

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, thành phần');
  const ND = await nap('src/noiDung/nd.js');
  const KH = await nap('src/kehoach.js');
  const D = await nap('src/datDon.js');
  const VG = await nap('src/voucherGio.js');
  const QC = await nap('src/quangCao.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  k('A0 nạp được các mô-đun cần thử', ![ND, KH, D, VG, QC, IDX].some((m) => m.loiNap), [ND, KH, D, VG, QC, IDX].map((m) => m.loiNap).filter(Boolean).join(' | '));

  // ───────── B1 — ngày lễ khớp theo MÃ, không theo TÊN ─────────
  await thu('B1', async () => {
    const dat0 = () => ND.datBanNoiDung(null);
    const duong = ND.ndDs('kh.leDuong'), am = ND.ndDs('kh.leAmLich');
    const homNay = { d: 1, m: 1, y: 2027 }; // Tết 2027 rơi 06–08/02/2027
    const dsTen = ['Tết Nguyên đán', 'Mùng Hai Tết'];
    const demTet = () => KH.holList(homNay).filter((h) => dsTen.includes(h.n)).length;
    dat0();
    k('B1 bản mặc định: Tết Nguyên đán hiện MỘT lần ở Ngày lễ', demTet() === 1, String(demTet()));
    ND.datBanNoiDung({ so_ban: 1, gia_tri: { 'kh.leAmLich': am.map((x) => (x.ngay === '2/1' ? { ...x, ten: 'Mùng Hai Tết' } : x)) } });
    k('B1 đổi tên MỘT trong ba ngày Tết ở /admin → Ngày lễ vẫn hiện Tết MỘT lần', demTet() === 1, `${demTet()} lần: ${KH.holList(homNay).map((h) => h.n).join(', ')}`);
    k('B1 …và lịch tháng 02/2027 cũng hiện Tết một lần', KH.leTrongThang(2027, 2).filter((h) => dsTen.includes(h.n)).length === 1, KH.leTrongThang(2027, 2).map((h) => h.n).join(', '));
    ND.datBanNoiDung({ so_ban: 2, gia_tri: { 'kh.leDuong': duong.map((x) => (x.ngay === '8/3' ? { ...x, ten: 'Ngày 8/3' } : x)), 'kh.leAmLich': am.map((x) => (x.ngay === '1/1' ? { ...x, ten: 'Tết ta' } : x.ngay === '15/8' ? { ...x, ten: 'Rằm Trung thu' } : x)) } });
    const co = KH.leCoQua();
    k('B1 đổi tên lễ có gợi ý quà (8/3, Tết, Trung thu) → vẫn có gợi ý quà theo tên mới', ['Ngày 8/3', 'Tết ta', 'Rằm Trung thu'].every((t) => co.includes(t)) && !co.includes('Quốc tế Phụ nữ'), co.join(', '));
    k('B1 mọi lễ có quà (6 lễ) vẫn khớp tên trong Ngày lễ sau khi đổi tên', KH.holList(homNay).filter((h) => co.includes(h.n)).length === 6, String(KH.holList(homNay).filter((h) => co.includes(h.n)).length));
    // Nhắc lễ lưu theo MÃ (ra soát vòng 1): bật nhắc trước khi đổi tên → đổi tên xong vẫn bật, tắt được, không bật nhầm lễ khác.
    dat0();
    const ma83 = KH.holList(homNay).find((h) => h.n === 'Quốc tế Phụ nữ')?.ma, maTet = KH.holList(homNay).find((h) => h.n === 'Tết Nguyên đán')?.ma;
    const khoNhac = khoGia();
    KH.ghiKeHoach(KH.doiNhacLe(KH.doiNhacLe(KH.keHoachTrong(), ma83), maTet), khoNhac);
    ND.datBanNoiDung({ so_ban: 3, gia_tri: { 'kh.leDuong': duong.map((x) => (x.ngay === '8/3' ? { ...x, ten: 'Ngày 8/3' } : x)), 'kh.leAmLich': am.map((x) => (x.ngay === '1/1' ? { ...x, ten: 'Tết ta' } : x)) } });
    const nhacSau = KH.docKeHoach(khoNhac), batTen = KH.holList(homNay).filter((h) => nhacSau.leNhac[h.ma]).map((h) => h.n).sort().join();
    k('B1 nhắc lễ đã bật vẫn còn sau khi đổi tên lễ ở /admin (khoá theo mã, không theo tên)', !!ma83 && !!maTet && batTen === 'Ngày 8/3,Tết ta', `${ma83} · ${maTet} → ${batTen}`);
    k('B1 …và tắt / bật lại được bằng mã lễ sau khi đổi tên; mã lạ không ghi', !KH.doiNhacLe(nhacSau, ma83).leNhac[ma83] && KH.doiNhacLe(KH.keHoachTrong(), 'Lễ bịa').leNhac['Lễ bịa'] === undefined && KH.doiNhacLe(KH.keHoachTrong(), ma83).leNhac[ma83] === true);
    const khoCu = khoGia(); khoCu.setItem('kh_kehoach', JSON.stringify({ v: 1, viec: [], leNhac: { 'Ngày 8/3': true, 'Tết ta': true, 'Lễ lạ': true }, nguoi: [], vk: {}, xe: [], thuoc: [], thuocXong: {}, chuKy: {} }));
    const docCu = KH.docKeHoach(khoCu);
    k('B1 (K5) bản lưu CŨ khoá theo TÊN đã đổi ở /admin ("Ngày 8/3", "Tết ta") vẫn đọc được: chuyển thành mã, tên lạ bỏ', bang(Object.keys(docCu.leNhac).sort(), [ma83, maTet].sort()), JSON.stringify(docCu.leNhac));
    const tienIch = doc('src/pages/TienIch.jsx');
    k('B1 TienIch.jsx: nút nhắc lễ và công tắc dùng h.ma, không dùng h.n làm khoá', /leNhac\[h\.ma\]/.test(tienIch) && /doiNhac\(h\.ma\)/.test(tienIch) && !/leNhac\[h\.n\]/.test(tienIch) && !/doiNhac\(h\.n\)/.test(tienIch));
    ND.datBanNoiDung({ so_ban: 4, gia_tri: { 'kh.leDuong': [{ ngay: '8/3', ten: 'Lễ X' }, { ngay: '9/3', ten: 'Lễ Y' }, { ngay: '5/6', ten: 'Lễ mới' }], 'kh.leAmLich': [{ ngay: '1/1', ten: 'Tết A' }, { ngay: '2/1', ten: 'Tết A' }], 'kh.leQua': [{ ten: 'Lễ X' }, { ten: 'Tết A' }, { ten: 'Lễ mới' }, { ten: 'Không có' }] } });
    k('B1 (K5) ngày /admin thêm mới (không có ở mặc định) và tên người dùng tự đặt: khớp theo tên như trước — gợi ý quà đúng, Tết A một lần, lễ lạ giữ nguyên chữ', bang(KH.leCoQua(), ['Lễ X', 'Tết A', 'Lễ mới', 'Không có']) && KH.holList(homNay).filter((h) => h.n === 'Tết A').length === 1 && KH.holList(homNay).some((h) => h.n === 'Lễ mới'), `${KH.leCoQua().join(' | ')} ‖ ${KH.holList(homNay).map((h) => h.n).join(', ')}`);
    dat0();
    k('B1 (K5) mặc định: leCoQua() giữ đúng 6 tên theo thứ tự', bang(KH.leCoQua(), ['Quốc tế Phụ nữ', 'Phụ nữ Việt Nam', 'Nhà giáo Việt Nam', 'Lễ Tình nhân', 'Tết Trung thu', 'Tết Nguyên đán']), KH.leCoQua().join(', '));
    const m = (kh) => IDX.DANH_MUC.find((x) => x.khoa === kh) || {};
    k('B1 (K5) danh mục KHÔNG thêm cột: bản nội dung đã lưu (không có cột mới) vẫn hợp lệ — hopLe nhận dòng { ngay, ten } / { ten }', ['kh.leDuong', 'kh.leAmLich'].every((kh) => Object.keys(m(kh).truong).join() === 'ngay,ten' && ND.hopLe(m(kh), m(kh).macDinh)) && Object.keys(m('kh.leQua').truong).join() === 'ten' && ND.hopLe(m('kh.leQua'), m('kh.leQua').macDinh));
    k('B1 ba ngày Tết (1–3/1 âm) cùng tên mặc định = cùng mã (một lễ)', m('kh.leAmLich').macDinh.filter((x) => /^[123]\/1$/.test(x.ngay)).map((x) => x.ten).filter((t, i, a) => a.indexOf(t) === i).length === 1);
  });

  // ───────── B2, B3, B4, B6, B7 — nguồn ─────────
  const gio = docTho('src/pages/GioHang.jsx');
  k('B2 nút xoá dòng giỏ (.cart-xoa) gắn data-nd bằng khoá có sẵn gio.xoaAria (thu_KHADMIN1 D7: nằm trong nhóm KHÔNG xoá dữ liệu, chờ chủ quán quyết)', (gio.split('\n').find((l) => l.includes('className="cart-xoa"')) || '').includes("ndDau('gio.xoaAria')"));
  const sw = doc('public/sw.js');
  k('B3 sw.js: không còn nhắc /kiemkhop trong mã', !/kiemkhop/i.test(sw), (sw.match(/.*kiemkhop.*/i) || [''])[0].trim());
  k('B3 sw.js: /sw.js và /api vẫn đi thẳng mạng', /\/sw\.js/.test(sw) && /\^\\\/api/.test(sw));
  const qc = docTho('src/quangCao.js');
  k('B4 quangCao.js: không còn ký tự ẩn (U+FE0F, U+200D) trong nguồn', !/[\uFE0F\u200D]/.test(qc));
  const vgSrc = docTho('src/voucherGio.js');
  k('B4 voucherGio.js: không còn ký tự ẩn U+FFFF trong nguồn (dùng mã thoát \\uFFFF)', !vgSrc.includes(String.fromCharCode(0xFFFF)) && /\\uFFFF/.test(vgSrc));
  k('B4 quangCao.js: regex dùng mã thoát \\uFE0F và \\u200D', /\\uFE0F/.test(qc) && /\\u200D/.test(qc));
  k('B4 (K5) tachBieuTuong: "⏰ Giờ vàng" → ⏰ + chữ; "❤\uFE0F Quà" giữ U+FE0F; "👩\u200D⚕\uFE0F Khám" giữ chuỗi ghép ZWJ; không emoji → rỗng', bang(QC.tachBieuTuong('⏰ Giờ vàng'), { bieuTuong: '⏰', chu: 'Giờ vàng' }) && QC.tachBieuTuong('❤\uFE0F Quà').bieuTuong === '❤\uFE0F' && QC.tachBieuTuong('👩\u200D⚕\uFE0F Khám').bieuTuong === '👩\u200D⚕\uFE0F' && bang(QC.tachBieuTuong('Giờ vàng'), { bieuTuong: '', chu: 'Giờ vàng' }));
  const mucDb = IDX.DANH_MUC.find((x) => x.khoa === 'ud.the.chipDb') || {};
  k('B6 ud.the.chipDb: tên mục nói cả thẻ chưa có hạng LẪN có hạng (chip hiện ở cả hai — UuDai.jsx)', (String(mucDb.ten).match(/có hạng/g) || []).length >= 2, mucDb.ten);
  const kkDau = docTho('src/pages/KiemKhop.jsx').split('\n').slice(0, 4).join('\n');
  k('B7 KiemKhop.jsx: chú thích đầu nói đúng đường /admin/kiemkhop, không còn "TRANG TẠM, CÔNG KHAI" / "sẽ chuyển / XOÁ"', /\/admin\/kiemkhop/.test(kkDau) && !/CÔNG KHAI,|Việc KH-ADMIN-1 \(sau khai trương\)/.test(kkDau), kkDau.slice(0, 160));

  // ───────── B10 — mã ở ô mã không đi kèm trong vouchers ─────────
  await thu('B10', async () => {
    const GIO = [{ ma: 'TLB', so_luong: 1, ghi_chu: '' }];
    const tb = (maGiam, vouchers) => D.thanBaoGia(GIO, { maGiam, vouchers });
    k('B10 mã ở ô mã trùng voucher (khác hoa / thường) → bỏ khỏi `vouchers`, giữ ma_giam và các mã khác', bang(tb('km8', ['VC7', 'KM8', 'VC9']).vouchers, ['VC7', 'VC9']) && tb('km8', ['VC7', 'KM8']).ma_giam === 'km8', JSON.stringify(tb('km8', ['VC7', 'KM8', 'VC9'])));
    k('B10 chỉ còn đúng mã trùng → thân KHÔNG có `vouchers` (y như ví trống)', !('vouchers' in tb('KM8', ['KM8'])), JSON.stringify(tb('KM8', ['KM8'])));
    k('B10 (K5) mã khác voucher / không có mã → mảng gửi y nguyên', bang(tb('GIAM10', ['VC7', 'KM8']).vouchers, ['VC7', 'KM8']) && bang(tb('', ['VC7']).vouchers, ['VC7']) && bang(tb(undefined, ['VC7']).vouchers, ['VC7']) && !('vouchers' in tb('KM8', undefined)));
    const dd = D.thanDatDon(GIO, { maGiam: 'km8', vouchers: ['KM8', 'VC7'] }, { cachTra: 'qr', khoaGui: 'k'.repeat(20), tongDaXem: 1000 });
    k('B10 thân đặt đơn cũng bỏ mã trùng (cùng thanBaoGia)', bang(dd.vouchers, ['VC7']) && dd.ma_giam === 'km8');
  });

  // ───────── B15, B16 — voucherGio ─────────
  await thu('B15', async () => {
    const bg = { giam: [{ loai: 'ma_giam', soTien: 5000 }], voucherLoi: [] };
    k('B15 mã ở ô mã trùng voucher + POS báo dòng giảm ma_giam (không có dòng voucher) → ô voucher đó "dung" (không hoa / thường)', VG.trangThaiVoucher('BILL1', bg, 'bill1') === 'dung', String(VG.trangThaiVoucher('BILL1', bg, 'bill1')));
    k('B15 (K5) không truyền maGiam / mã khác / POS không báo ma_giam → "cho" như cũ', VG.trangThaiVoucher('BILL1', bg) === 'cho' && VG.trangThaiVoucher('VC7', bg, 'bill1') === 'cho' && VG.trangThaiVoucher('BILL1', { giam: [], voucherLoi: [] }, 'bill1') === 'cho' && VG.trangThaiVoucher('BILL1', null, 'bill1') === 'cho');
    k('B15 (K5) voucher POS tính / báo lỗi vẫn thắng', VG.trangThaiVoucher('VC7', { giam: [{ loai: 'voucher', ma: 'VC7', soTien: 1 }], voucherLoi: [] }, 'x') === 'dung' && bang(VG.trangThaiVoucher('VC9', { giam: [], voucherLoi: [{ ma: 'VC9', error: 'chưa đủ' }] }, 'vc9'), { loi: 'chưa đủ' }));
    const gh = doc('src/pages/GioHang.jsx');
    k('B15 Giỏ hàng truyền mã đang áp (maGiam) cho trangThaiVoucher', /trangThaiVoucher\(v\.code, bg, maGiam\)/.test(gh));
    k('B15 (nguồn) ô trùng mã đang áp KHÔNG chạm được: `theoMa = tich && coMa([maGiam], v.code)` và nút `disabled={ship || theoMa || khongDung}` (gỡ ở ô mã, không ở ô voucher; v51 KH-VOUCHER-3: voucher POS xét không dùng được cũng khoá)', /const theoMa = tich && coMa\(\[maGiam\], v\.code\)/.test(gh) && /disabled=\{ship \|\| theoMa \|\| khongDung\}/.test(gh));
  });
  await thu('B16', async () => {
    const v = (code, expires_at) => ({ id: code, code, kieu: 'tien', gia_tri: 1000, min_order: 0, giam_ship: 0, expires_at });
    const gui = (ds) => VG.dsGui(ds, { boTay: [], chonTay: [] });
    k('B16 hạn CHỈ NGÀY = hết ngày đó: cùng ngày, voucher có giờ 08:00 đứng TRƯỚC voucher chỉ ngày', bang(gui([v('NGAY', '2026-12-05'), v('GIO', '2026-12-05T08:00:00')]), ['GIO', 'NGAY']), JSON.stringify(gui([v('NGAY', '2026-12-05'), v('GIO', '2026-12-05T08:00:00')])));
    k('B16 hạn chỉ ngày so với ngày khác: sớm hơn đứng trước, muộn hơn đứng sau', bang(gui([v('B', '2026-12-06'), v('A', '2026-12-05'), v('C', '2026-12-06T00:00:00')]), ['A', 'C', 'B']),JSON.stringify(gui([v('B', '2026-12-06'), v('A', '2026-12-05'), v('C', '2026-12-06T00:00:00')])));
    k('B16 (K5) không hạn / hạn sai dạng vẫn đứng cuối; hạn có giờ so theo chuỗi', bang(gui([v('X', ''), v('Y', 'mai'), v('Z', '2026-12-05T08:00:00')]), ['Z', 'X', 'Y']));
    const g = doc('src/voucherGio.js');
    k('B16 §6: hạn đọc bằng chuỗi — voucherGio.js không `new Date` / `Date.parse`', !/new Date|Date\.parse/.test(g));
  });

  // ───────── B18 — DonHuy một cỡ biểu tượng; docDon một biểu thức ─────────
  await thu('B18', async () => {
    const T = thanhPhan('components/DonHuy.jsx');
    const html = T.ve({ lyDo: 'Hết nguyên liệu', hoan: 50000, moVi: () => {} });
    const cỡ = [...html.matchAll(/<svg[^>]*width="(\d+)"/g)].map((m) => m[1]);
    k('B18 DonHuy: biểu tượng cảnh báo và dấu check cùng MỘT cỡ (16 như .nt-state của demo)', cỡ.length === 2 && cỡ.every((x) => x === '16'), cỡ.join(','));
    const dh = doc('src/datDon.js');
    const thanDocDon = /export function docDon[\s\S]*?\n}\n/.exec(dh);
    const soBa = thanDocDon ? (thanDocDon[0].match(/tien_trinh === 'da_huy' \?/g) || []).length : -1;
    k('B18 docDon: điều kiện đơn huỷ viết MỘT lần (không lặp hai biểu thức ba ngôi)', soBa <= 1 && soBa >= 0, String(soBa));
    const huy = D.docDon({ don: { ma: 'A', tien_trinh: 'da_huy', hoan_vao_tai_khoan: 3000, ly_do_huy: ' Hết hàng ' } });
    const khac = D.docDon({ don: { ma: 'A', tien_trinh: 'cho_tra', hoan_vao_tai_khoan: 3000, ly_do_huy: 'x' } });
    k('B18 (K5) docDon: đơn huỷ → hoanVaoTaiKhoan + lyDoHuy đã cắt; đơn khác → null cả hai', huy.hoanVaoTaiKhoan === 3000 && huy.lyDoHuy === 'Hết hàng' && khac.hoanVaoTaiKhoan === null && khac.lyDoHuy === null);
  });

  // ───────── B17 — khoảng cách nút Xem ví ─────────
  const css = doc('src/giaoDien/the_hang.css');
  k('B17 nút "Xem ví" của đơn huỷ có lớp huy-vi và luật margin-bottom:12px (12px = .nt-state của demo)', /className="[^"]*\bhuy-vi\b/.test(docTho('src/components/DonHuy.jsx')) && /\.huy-vi\s*\{[^}]*margin-bottom:\s*12px/.test(css));

  // ───────── B5, B9, B13, B22, B23 — nguồn (phần trình duyệt ở Phần 2) ─────────
  const td = doc('src/pages/TheoDoiDon.jsx');
  k('B5 ChaoMung: chữ hạn thay thẻ chỉ dựng khi hạn đọc được (hetHan !== undefined) — hạn không đọc được đã có dòng chữ riêng dưới thẻ', /thay=\{hetHan !== undefined && han && /.test(td));
  k('B11 (đã đúng — không sửa) đơn chỉ nạp xong KHÔNG có câu td.xong, dù tắt hay bật hien.nap.dn; giống thẻ (!theXong && !chiNap — sau KH-QUA-1 là motDong = chiNap || chiQua)', /tt === 'xong' && !theXong && !(chiNap|motDong) && !giao/.test(td) && /const daNap = napXong && ndHien\('hien\.nap\.dn'\)/.test(td));
  // B19 (phiếu bản 2, chủ quán 03.12 14:51) — bỏ lối đặt / đổi PIN thứ hai ở Hồ sơ; PinSheet và khoá danh mục giữ
  const hsSrc = docTho('src/pages/HoSo.jsx');
  k('B19 HoSo.jsx không còn lối đặt / đổi PIN (PinSheet, hs.pin.*, thẻ Bảo mật hs.bm.*)', !/PinSheet|hs\.pin\.|hs\.bm\./.test(hsSrc));
  k('B19 PinSheet.jsx KHÔNG xoá: Mật khẩu & mã PIN, Thanh toán còn dùng (Đổi quà bỏ PIN ở KH-DOI-2 — gộp 06.12)', fs.existsSync(path.join(GOC, 'src/components/PinSheet.jsx')) && ['src/pages/MatKhauPin.jsx', 'src/pages/ThanhToan.jsx'].every((f) => /<PinSheet\b/.test(docTho(f))));
  ND.datBanNoiDung(null);
  k('B19 tk.thongTin.phu bỏ chữ "mã PIN" (Xưng hô, địa chỉ)', !/PIN/i.test(ND.nd('tk.thongTin.phu')) && /địa chỉ/.test(ND.nd('tk.thongTin.phu')), ND.nd('tk.thongTin.phu'));
  k('B19 hs.phu (dòng dưới tên màn Hồ sơ) không còn nhắc "PIN" mà vẫn nói xưng hô, tên, địa chỉ', !/PIN/i.test(ND.nd('hs.phu')) && /Xưng hô/.test(ND.nd('hs.phu')) && /địa chỉ/.test(ND.nd('hs.phu')), ND.nd('hs.phu'));
  k('B19 mục danh mục không còn dùng (hs.bm.t, hs.pin.*) ghi rõ "KHÔNG CÒN DÙNG" ở tên mục — admin khỏi sửa nhầm', ['hs.bm.t', 'hs.pin.t', 'hs.pin.phu', 'hs.pin.nut', 'hs.pin.ghiChu'].every((x) => /KHÔNG CÒN DÙNG/.test((IDX.DANH_MUC.find((m) => m.khoa === x) || {}).ten || '')));
  k('B19 khoá danh mục chỉ Hồ sơ dùng vẫn GIỮ (bản /admin đã lưu không mất): hs.bm.t, hs.pin.t / phu / nut / ghiChu', ['hs.bm.t', 'hs.pin.t', 'hs.pin.phu', 'hs.pin.nut', 'hs.pin.ghiChu'].every((x) => IDX.DANH_MUC.some((m) => m.khoa === x)));
  k('B22 DaNap (kèm PinBatBuoc) dựng theo napXong, không theo khối hien.nap.dn — đổi khối không gỡ bảng PIN', /\{napXong && <DaNap\b/.test(td) && !/\{daNap && <DaNap\b/.test(td));
  const dung = doc('src/dungDatDon.js');
  k('B9 dungBaoGia: báo giá lỗi → xoá báo giá cũ (cu.current = null)', /cu\.current = null/.test(dung));
  // B8 (nguồn): hai lớp chặn số cũ khi giỏ không còn hỏi POS. KHÔNG thử được qua màn hình: GioHang dựng lại mỗi lần vào tab Giỏ (App.jsx `taiTab('giohang') &&`), bgCu mất → ca Chromium B8 xanh cả khi bỏ vá.
  k('B8 (nguồn) lớp 1 — GioHang: ô voucher chỉ dùng báo giá cũ khi còn hỏi POS và không lỗi (`hoi && !loi ? bgCu`)', /const bgVc = bg \|\| \(hoi && !loi \? bgCu : null\)/.test(gio));
  k('B8 (nguồn) lớp 2 — dungBaoGia: không hỏi POS (bat false) → bgCu trả null (`bgCu: bat ? cu.current : null`)', /bgCu: bat \? cu\.current : null/.test(dung));
  k('B13 dungBaoGia: không hỏi nữa (bat false) → huỷ lượt đuôi đang chờ (gop.current.huy())', /if \(!bat\) \{ gop\.current\.huy\(\);/.test(dung));
  const tt = doc('src/pages/ThanhToan.jsx');
  k('B23 ThanhToan: nút trả khoá khi mở sẵn Giao mà /giao/cai-dat chưa về (chonGiao && caiDat === null)', /chonGiao && !cheDoThe && !cheDoNap && caiDat === null/.test(tt));
  k('B23 (K5) chỉ khoá ở Thanh toán đơn thường: chế độ trả thẻ / nạp ví KHÔNG tải /giao/cai-dat (effect `!cheDoThe && !cheDoNap`) nên không bị khoá chờ nó', /if \(!cheDoThe && !(cheDoNap|motDong)\) taiCaiDat\(\)/.test(tt) && /chonGiao && !cheDoThe && !cheDoNap && caiDat === null/.test(tt));

  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else { console.log('Phần 2 — App thật trong Chromium'); await trinhDuyet(pw); }
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, nut, nutKhoa, chup } = await dungMay(pw, k); // chup: chỉ ghi ảnh khi có LUU_ANH_DIR (ảnh trước / sau của việc)
  const json = (r, st, o) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
  const soBg = (S) => S.goi.filter((x) => x.duong === '/gio/bao-gia').length;
  const toi = (hang, coPin) => ({ success: true, khach: { sdt: '0909123456', ten: 'Linh', ngay_tao: '2026-10-30T08:00:00', xung_ho: 'chi', dia_chi: null, qr: 'QR', hang, so_du_vi: 0, ...(coPin === undefined ? {} : { co_pin: coPin }) } });
  const VANG = { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2026-11-15T23:59:59' };
  const donMau = (ma, tt, mon, them = {}) => ({ success: true, don: { ma, so_hd: ma, ngay: '2026-10-30T20:31:00', tong: 100000, da_tra: 100000, tien_trinh: tt, qr: null, tien_ve_cho_doi_soat: false, mon, cach_tra: 'qr', giu_vi: 0, con_lai: 100000, ...them } });
  const bam = (t, sel, i = 0) => t.locator(sel).nth(i).click();
  const quay = (rong = 390) => ({ rong });

  // B2 — nút xoá dòng giỏ gắn data-nd
  await may('b2', quay(), async ({ t }) => {
    await mo(t, '/giohang');
    await doi(t, async () => (await t.locator('#cart .cart-xoa').count()) === 2);
    const ds = await t.locator('#cart .cart-xoa').evaluateAll((es) => es.map((e) => e.getAttribute('data-nd')));
    k('B2 mỗi nút .cart-xoa mang data-nd="gio.xoaAria" (Chế độ sửa thấy được)', ds.length === 2 && ds.every((x) => x === 'gio.xoaAria'), ds.join(','));
  });

  // B9 — báo giá lỗi rồi tính lại: không thoáng hiện số cũ mờ
  await may('b9', quay(), async ({ t, ctx, S }) => {
    let che = 'ok';
    await ctx.route(/\/api\/kh\/gio\/bao-gia$/, async (r) => {
      if (che === 'loi') return json(r, 500, { error: 'Máy chủ lỗi', code: 'LOI_MAY_CHU' });
      if (che === 'cham') await new Promise((x) => setTimeout(x, 2500));
      return r.fallback();
    });
    await mo(t, '/giohang');
    await doi(t, async () => /\d/.test(await chu(t, '#cart .bang-tien .total')));
    che = 'loi';
    await t.waitForTimeout(700);
    await bam(t, '#cart .qty-ctrl button', 1);
    await doi(t, async () => (await t.locator('#cart .bang-tien .nt-state[role="alert"]').count()) === 1);
    che = 'cham';
    await t.waitForTimeout(700);
    await bam(t, '#cart .qty-ctrl button', 1);
    await t.waitForTimeout(800);
    const mo2 = await t.locator('#cart .bang-tien.cho-mo').count();
    k('B9 sau lỗi báo giá, đang tính lại: KHÔNG hiện số cũ mờ (bgCu đã xoá)', mo2 === 0 && /Đang tính/.test(await chu(t, '#cart .bang-tien')), await chu(t, '#cart .bang-tien'));
    k('B9 (K5) tính lại bình thường (không lỗi) vẫn hiện số cũ mờ trong lúc chờ', await (async () => {
      che = 'ok'; await doi(t, async () => /\d/.test(await chu(t, '#cart .bang-tien .total')), 6000);
      che = 'cham'; await t.waitForTimeout(700); await bam(t, '#cart .qty-ctrl button', 1); await t.waitForTimeout(800);
      return (await t.locator('#cart .bang-tien.cho-mo').count()) === 1;
    })());
  });

  // B13 — xoá món cuối trong 600 ms: không gửi báo giá cho giỏ đã xoá
  await may('b13', { ...quay(), gio: [{ ma: 'TLB', so_luong: 1, ghi_chu: '' }] }, async ({ t, S }) => {
    await mo(t, '/giohang');
    await doi(t, async () => /\d/.test(await chu(t, '#cart .bang-tien .total')));
    await t.waitForTimeout(800);
    const truoc = soBg(S);
    await bam(t, '#cart .qty-ctrl button', 1);
    await bam(t, '#cart .qty-ctrl button', 1);
    await bam(t, '#cart .cart-xoa');
    await t.waitForTimeout(1600);
    k('B13 bấm + hai lần rồi xoá món cuối trong 600 ms → không gửi báo giá nào sau lần xoá (chỉ lượt đầu đã gửi)', soBg(S) - truoc === 1 && (await t.locator('#cart .empty-cart').count()) === 1, `${soBg(S) - truoc} lượt`);
  });

  // B8 — đã báo giá, rồi giỏ không còn hỏi POS được (món hết) → không ô voucher nào tích. Ca này khoá hành vi NHÌN THẤY; hai lớp chặn được khoá ở phần nguồn (B8 lớp 1 / lớp 2) vì màn hình không tới được chúng.
  await may('b8', quay(), async ({ t, ctx, S }) => {
    const VC = [{ id: 7, code: 'VC7', kieu: 'tien', gia_tri: 5000, min_order: 0, giam_ship: 0, expires_at: '2026-11-25T23:59:59', mo_ta: 'Giảm 5.000đ' }];
    let hetMon = false;
    await ctx.route(/\/api\/kh\/voucher/, (r) => json(r, 200, { success: true, data: VC, ma_khach_moi: [] }));
    await ctx.route(/\/api\/kh\/menu$/, (r) => json(r, 200, { success: true, data: [{ ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà Đông Y', gia: 30000, con_hang: !hetMon, ton_cu: false, ton_luc: null, gia_hang: [] }, { ma: 'CFM', ten: 'Cà phê Muối', nhom: 'Cà phê', gia: 39000, con_hang: null, ton_cu: false, ton_luc: null, gia_hang: [] }] }));
    await ctx.route(/\/api\/kh\/gio\/bao-gia$/, (r) => { let than = {}; try { than = JSON.parse(r.request().postData()); } catch { /* */ } return json(r, 200, { success: true, dong: [], tam_tinh: 99000, giam: (than.vouchers || []).includes('VC7') ? [{ loai: 'voucher', ma: 'VC7', so_tien: 5000 }] : [], phi_giao: 0, tong: 94000, ma_giam_loi: null, voucher_loi: [] }); });
    await mo(t, '/giohang');
    const tich = () => t.locator('#cart .vc-chon[aria-pressed="true"]').count();
    k('B8 (nền) có báo giá → ô VC7 tích', await doi(t, async () => (await tich()) === 1));
    hetMon = true;
    await ctx.clock.fastForward(6 * 60 * 1000);
    for (const i of [1, 2, 1, 2]) { await bam(t, '.tabbar .tab', i); await t.waitForTimeout(700); } // lần Menu đầu chỉ dựng màn; lần hai mới hỏi lại menu
    k('B8 giỏ có món hết (không còn hỏi POS) → KHÔNG ô nào tích dù trước đó đã có báo giá', (await t.locator('#cart .vc-chon').count()) === 1 && (await tich()) === 0, `${await tich()} ô tích`);
  });

  // B5 — Chào mừng: thẻ không vẽ được + hạn POS không đọc được → chữ hạn đúng MỘT lần
  for (const [ten, hang, ghiChu, mong] of [['khong-the-han-la', null, 'Hạn mới: sớm thôi', 1], ['khong-the-han-ngay', null, 'Hạn mới: 15/12/2026', 1], ['co-the-han-la', VANG, 'Hạn mới: sớm thôi', 1]]) {
    await may(`b5-${ten}`, quay(), async ({ t, ctx }) => {
      await ctx.route(/\/api\/kh\/toi$/, (r) => json(r, 200, toi(hang)));
      await ctx.route(/\/api\/kh\/don\/TQD90$/, (r) => json(r, 200, donMau('TQD90', 'xong', [{ ma: '', ten: 'Thẻ hội viên', loai: 'the', so_luong: 1, thanh_tien: 100000 }], { hoa_don: [{ loai: 'the', trai: 'Thẻ', phai: '', ghi_chu: ghiChu }] })));
      await mo(t, '/don/TQD90');
      await doi(t, async () => (await t.locator('#tracking .cm-dau').count()) === 1);
      await t.waitForTimeout(500);
      await chup(t, `chaomung-${ten}-390`);
      const n = await t.locator('#tracking .cm-han').count();
      k(`B5 [${ten}] chữ hạn POS hiện đúng ${mong} lần`, n === mong, String(n));
    });
  }

  // B17 — nút "Xem ví" cách các bước bên dưới
  await may('b17', quay(), async ({ t, ctx }) => {
    await ctx.route(/\/api\/kh\/don\/TQD91$/, (r) => json(r, 200, donMau('TQD91', 'da_huy', [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 1, thanh_tien: 30000 }], { ly_do_huy: 'Hết nguyên liệu', hoan_vao_tai_khoan: 20000 })));
    await mo(t, '/don/TQD91');
    await doi(t, async () => (await t.locator('#tracking .huy-vi, #tracking .ghost-btn').count()) >= 1);
    await t.addStyleTag({ content: docTho('src/giaoDien/the_hang.css') }); // máy dựng chỉ nạp CSS của main.jsx; TheoDoiDon.jsx tự import the_hang.css (bản dựng thật có)
    await chup(t, 'theodoi-huy-390');
    const khoang = await t.evaluate(() => { const a = document.querySelector('#tracking .nt-state.on + button'), b = document.querySelector('#tracking .the-buoc'); return a && b ? Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom) : null; });
    k('B17 khoảng cách từ nút "Xem ví" tới khối các bước ≥ 12px', khoang !== null && khoang >= 12, String(khoang));
  });

  // B19 — Hồ sơ không còn dòng "Mã PIN"; PIN vẫn đặt được ở Mật khẩu & mã PIN
  await may('b19', quay(), async ({ t }) => {
    await mo(t, '/taikhoan/thongtin');
    await doi(t, async () => (await t.locator('#profile .pf-card').count()) >= 4);
    await chup(t, 'hoso-390');
    k('B19 Hồ sơ: 4 thẻ, không còn dòng "Mã PIN" (.pf-link)', (await t.locator('#profile .pf-card').count()) === (PB >= 2 ? 5 : 4) /* bản 2: + thẻ Thông tin thêm */ && (await t.locator('#profile .pf-link').count()) === 0 && !(await t.locator('#profile').innerText()).includes('Mã PIN'));
    await mo(t, '/taikhoan/matkhau');
    await doi(t, async () => (await t.locator('.mk-dong', { hasText: 'Đặt mã PIN' }).count()) >= 1);
    await t.locator('.mk-dong', { hasText: 'Đặt mã PIN' }).click();
    k('B19 (K5) Mật khẩu & mã PIN vẫn đặt được PIN: bảng bàn phím mở', await doi(t, async () => (await t.locator('.pin-pad').count()) === 1));
  });

  // B22 — bản nội dung mới tắt khối "Đã nạp" khi bảng PIN đang mở → bảng PIN KHÔNG biến mất
  await may('b22', quay(), async ({ t, ctx }) => {
    await ctx.route(/\/api\/kh\/toi$/, (r) => json(r, 200, toi(VANG, false)));
    await ctx.route(/\/api\/kh\/don\/TQD92$/, (r) => json(r, 200, donMau('TQD92', 'xong', [{ ma: '', ten: 'Nạp ví', loai: 'nap', ma_goi: 'G1', so_luong: 1, thanh_tien: 100000 }])));
    await ctx.route(/\/api\/nd\/ban-dang-chay/, async (r) => { await new Promise((x) => setTimeout(x, 1800)); return json(r, 200, { success: true, so_ban: 9, gia_tri: { 'hien.nap.dn': false } }); });
    await mo(t, '/don/TQD92');
    const sheet = () => t.locator('.pin-sheet .panel').count();
    k('B22 (nền) đơn nạp xong, chưa có PIN → bảng PIN mở', await doi(t, async () => (await sheet()) === 1));
    await t.waitForTimeout(3200);
    k('B22 bản nội dung mới đổi khối (tắt hien.nap.dn) → bảng PIN VẪN mở', (await sheet()) === 1 && (await t.locator('#tracking .cm-dau').count()) === 0, `${await sheet()}`);
  });

  // B23 — Tạo mã mới của đơn giao: nút trả khoá tới khi /giao/cai-dat về
  await may('b23', quay(), async ({ t, ctx }) => {
    const AHA = '12 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh';
    await ctx.route(/\/api\/kh\/giao\/cai-dat$/, async (r) => { await new Promise((x) => setTimeout(x, 2500)); return json(r, 200, { success: true, mo: true, dang_nhan: true, gio_nhan: '', km_toi_da: 10, goi_y: false, chu_khong_hoan: 'x' }); });
    await ctx.route(/\/api\/kh\/don\/TQD93$/, (r) => json(r, 200, donMau('TQD93', 'cho_tra', [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 2, thanh_tien: 60000 }], { qr: { chuoi: '000201', het_han: '2026-10-30T20:20:00' }, da_tra: 0, cach_nhan: 'giao', giao: { trang_thai: 'cho_tra', dia_chi: AHA, phi: 18000, tai_xe: null, cap_nhat_luc: '2026-10-30T20:40:00' } })));
    await ctx.route(/\/api\/kh\/don\/TQD93\/huy$/, (r) => json(r, 200, { success: true, ma_don: 'TQD93', tien_trinh: 'da_huy' }));
    await mo(t, '/don/TQD93');
    await doi(t, async () => (await t.locator('#tracking .checkout-btn', { hasText: 'Tạo mã mới' }).count()) === 1);
    await t.locator('#tracking .checkout-btn', { hasText: 'Tạo mã mới' }).click();
    await doi(t, async () => /\/thanhtoan$/.test(t.url()));
    await t.waitForTimeout(900);
    k('B23 mở sẵn Giao tận nơi, /giao/cai-dat chưa về → nút trả đang KHOÁ (không thoáng bật)', await nutKhoa(t) && (await t.locator('.gh-khoi').count()) === 0, `khoá=${await nutKhoa(t)}`);
    k('B23 /giao/cai-dat về → khối giao hiện (mở sẵn Giao)', await doi(t, async () => (await t.locator('.gh-khoi').count()) === 1, 5000));
  });
}
