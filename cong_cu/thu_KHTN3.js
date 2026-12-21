#!/usr/bin/env node
// THỬ KH-TN-3 — Gợi ý món cho khách dưới 80% / chưa làm trắc nghiệm (màn kết quả) + khối "Gợi ý hôm nay" ở Trang chủ (mọi khách).
// Phần 1 (luôn chạy, cả KHONG_TRINH_DUYET=1): hàm thuần (monPos, tracNghiemLuu), danh mục nội dung, màn kết quả + khối Trang chủ kết xuất bằng react-dom/server, đọc nguồn.
// Phần 2: App THẬT trong Chromium 390×844 với POS giả (Playwright có sẵn ở máy; không có → "BỎ QUA", không tính đạt — CLAUDE.md §9).
// Chạy: node cong_cu/thu_KHTN3.js → dòng cuối "n đạt · m hỏng".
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

// Dựng một module của app thành CommonJS để chạy trong Node (như thu_KHTN2). Lỗi dựng (tệp chưa có) → trả null.
function dung(xuat) {
  const esbuild = require('esbuild');
  try {
    const kq = esbuild.buildSync({
      stdin: { contents: xuat, resolveDir: path.join(GOC, 'src'), loader: 'jsx' }, bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'silent',
      jsx: 'automatic', loader: { '.json': 'json', '.css': 'empty' },
    });
    const m = { exports: {} };
    new vm.Script(`(function (module, exports, require) {${kq.outputFiles[0].text}\n})`, { filename: 'dung.js' }).runInThisContext()(m, m.exports, require);
    return m.exports;
  } catch (e) { console.log('  (không dựng được: ' + String(e.message).split('\n')[0] + ')'); return null; }
}

const KHOA = 'kh_tracnghiem';
const TIEU_DE_KQ = 'Món quán gợi ý cho bạn', TIEU_DE_QUAN = 'Quán gợi ý hôm nay', SEG_QUAN = 'Quán giới thiệu', SEG_BAN = 'Bán chạy nhất', SEG_UU = 'Ưu đãi nhiều nhất';
// Menu POS giả (hợp đồng v4 + gia_hang): m1..m6 để làm danh sách; kh1/kh2 gắn Khí hư; m7 hết hàng.
const M = (ma, ten, them = {}) => ({ ma, ten, nhom: 'tea', gia: 40000, con_hang: true, the_chat: [], gia_hang: [], ...them });
// KH-DOT-CO (chủ quán 22:10 11.12): "Ưu đãi nhiều nhất" theo `uu_dai` v54 (% giảm của khách) — món giảm mang uu_dai, pt = % giảm so với giá gốc.
// Hợp đồng v54: `uu_dai` không `dot` chỉ có thể là Giờ vàng → món giảm của đợt mang `dot` + `gia_dot` (soát KH-GV-TRONG-TAB 21.12).
const GIAM = (ma, ten, gia, giaHang, them = {}) => { const pt = Math.round((gia - giaHang) * 100 / gia);
  return M(ma, ten, { gia, dot: { ten: 'Khai trương', pt, cong_hang: false, den: null }, gia_dot: giaHang, gia_hang: [{ hang_id: 2, gia: giaHang }], uu_dai: { gia: giaHang, pt, hang: [] }, ...them }); };
// v52 (KH-NHAN-MON): Bán chạy = món POS gắn nhãn ma "ban_chay" (danh sách /admin home.banChay đã bỏ). DS0 = cùng menu, POS chưa gắn nhãn nào.
const BAN_CHAY = [{ ma: 'ban_chay', ten: 'Bán chạy', mau: '#8E1B4C', mau_chu: '#FFFFFF' }];
const DS = [
  M('m1', 'Món Một'), M('m2', 'Món Hai'), M('m3', 'Món Ba', { nhan: BAN_CHAY }), M('m4', 'Món Bốn', { nhan: BAN_CHAY }), M('m5', 'Món Năm'), M('m6', 'Món Sáu'),
  M('m7', 'Món Đã Hết', { con_hang: false }),
  GIAM('u1', 'Giảm Nhiều', 50000, 30000), GIAM('u2', 'Giảm Vừa', 50000, 45000),
  M('kh1', 'Nước Nắng Mai', { the_chat: ['khi_hu'] }), M('kh2', 'Nước Sương Sớm', { the_chat: ['khi_hu'] }),
];
const DS0 = DS.map((m) => ({ ...m, nhan: [] }));
const HANG = [{ id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, chi_cap: false, goi: [], thu_bac: 2, gia_the: 100000, thu_tu: 1, quyen_loi: [] }];
const ma = (mon) => mon.map((m) => m.ma);

(async () => {
  console.log('Phần 1 — hàm thuần, danh mục, kết xuất tĩnh, đọc nguồn');
  const GOC_MA = `
    import React from 'react';
    import { renderToStaticMarkup } from 'react-dom/server';
    export { DL, THE_CHAT } from './noiDung/theChat.js';
    export { ketLuan } from './tracNghiem.js';
    import * as ND from './noiDung/nd.js';
    export { ND };
    export { DANH_MUC } from './noiDung/nd/index.js';
    export { NHOM_THEO_TRANG } from './noiDung/manNhom.js';
    import * as MP from './monPos.js';
    export { MP };
    import * as LUU from './tracNghiemLuu.js';
    export { LUU };
    export { NguCanhGia } from './heThong.js';
    export { default as TracNghiemKetQua } from './pages/TracNghiemKetQua.jsx';
    export { React, renderToStaticMarkup };
  `;
  // KhoiGoiYMon.jsx chưa có (code gốc) → dựng lại không có nó, để các ca còn lại vẫn in ✗ rõ ràng
  const T = dung(GOC_MA + `import * as KGY from './components/KhoiGoiYMon.jsx'; export { KGY };`) || dung(GOC_MA);
  const { DL, THE_CHAT, ketLuan, ND, DANH_MUC, NHOM_THEO_TRANG, MP, LUU, NguCanhGia, TracNghiemKetQua, KGY, React, renderToStaticMarkup } = T;
  const muc = (x) => DANH_MUC.find((m) => m.khoa === x);
  const klTu = (d) => ketLuan(DL, { ...Object.fromEntries(Object.keys(DL.groups).map((g) => [g, 10])), ...d }, { gioiTinh: 'nu', khiHau: 'deu' });
  const KH = klTu({ kh: 62 });
  const gom = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const dem = (h, mau) => (h.match(mau) || []).length;
  const datBan = (gt) => ND.datBanNoiDung({ so_ban: 5, gia_tri: gt });
  const NC = (tt = null, maGv = new Set(), dsHang = HANG) => ({ tt, maGv, dsHang, hangToi: null });
  const boc = (nc, node) => React.createElement(NguCanhGia.Provider, { value: nc }, node);

  // ---- A1 + A4: danh mục ----
  console.log('— A1 / A4 danh mục');
  const gy = muc('goiY.mon');
  k('A1 mục "goiY.mon" có thật: loại danhsach, trường { ma }, mặc định rỗng, nhóm "Gợi ý món"', !!gy && gy.loai === 'danhsach' && J(Object.keys(gy.truong || {})) === '["ma"]' && J(gy.macDinh) === '[]' && gy.man === 'Gợi ý món', J(gy));
  k('A3 công tắc hien.home.goiY (Trang chủ) và hien.tnk.goiYChung (màn kết quả): loại battat, bật sẵn', ['hien.home.goiY', 'hien.tnk.goiYChung'].every((x) => muc(x) && muc(x).loai === 'battat' && muc(x).macDinh === true));
  k('A4 chữ mới là mục sửa được: tiêu đề kết quả, tiêu đề Trang chủ (quán / thể có chỗ điền {the}), tên phần "Quán giới thiệu"',
    muc('goiY.kq.tieuDe') && muc('goiY.kq.tieuDe').macDinh === TIEU_DE_KQ && muc('goiY.tieuDe.quan') && muc('goiY.tieuDe.quan').macDinh === TIEU_DE_QUAN
    && muc('goiY.tieuDe.the') && muc('goiY.tieuDe.the').macDinh === 'Hợp với thể {the} của bạn' && J(muc('goiY.tieuDe.the').bien) === '["the"]' && muc('goiY.seg.quan') && muc('goiY.seg.quan').macDinh === SEG_QUAN);
  k('A4 danh mục hợp lệ (kiemDanhMuc không báo lỗi)', ND.kiemDanhMuc(DANH_MUC).length === 0, J(ND.kiemDanhMuc(DANH_MUC).slice(0, 3)));
  k('A4 tới được ở /admin: nhóm "Gợi ý món" gắn cho tuyến trangchu và tracnghiemketqua (manNhom.js)', NHOM_THEO_TRANG.trangchu.includes('Gợi ý món') && NHOM_THEO_TRANG.tracnghiemketqua.includes('Gợi ý món'));
  k('A4 mọi mục mới thuộc nhóm đã gắn (không mục nào mồ côi)', DANH_MUC.filter((m) => /^(goiY\.|hien\.home\.goiY|hien\.tnk\.goiYChung)/.test(m.khoa)).every((m) => Object.values(NHOM_THEO_TRANG).some((ds) => ds.includes(m.man))) && DANH_MUC.some((m) => /^goiY\./.test(m.khoa)));

  // ---- A2: hàm chọn món (thuần) ----
  console.log('— A2 hàm chọn món');
  const uu = () => MP.uuDaiNhieuNhat(DS, 5, null);
  const P = MP.phanGoiYChung;
  k('A2 phanGoiYChung có thật', typeof P === 'function');
  if (typeof P === 'function') {
    const ba = P(DS, { quan: [{ ma: 'm1' }, { ma: 'KHONG_CO' }, { ma: 'm7' }], uuDai: uu() });
    k('A2 thứ tự phần: Quán giới thiệu → Bán chạy nhất → Ưu đãi nhiều nhất; khoá chữ đúng mục danh mục', J(ba.map((p) => p.ma)) === '["quan","ban","uu"]' && J(ba.map((p) => p.khoa)) === '["goiY.seg.quan","home.seg.ban","home.seg.uu"]' && ba.every((p) => muc(p.khoa)), J(ba.map((p) => p.khoa)));
    k('A1 mã không có trong menu bị bỏ; món hết hàng vẫn nằm trong danh sách (thẻ mờ do MonO)', J(ma(ba[0].mon)) === '["m1","m7"]', J(ma(ba[0].mon)));
    k('A2 phần Ưu đãi lấy theo uuDaiNhieuNhat: món % giảm (uu_dai) nhiều đứng trước', J(ma(ba[2].mon)) === '["u1","u2"]', J(ma(ba[2].mon)));
    const chiBan = P(DS, { quan: [], uuDai: [] });
    k('A2 phần nào trống thì ẩn phần đó (chỉ còn Bán chạy — theo nhãn POS ban_chay: Món Ba, Món Bốn)', J(chiBan.map((p) => p.ma)) === '["ban"]' && J(ma(chiBan[0].mon)) === '["m3","m4"]', J(chiBan));
    k('A2 (v52) Bán chạy chỉ theo nhãn POS: tham số danh sách /admin (banChay) không còn tác dụng; POS chưa gắn nhãn → phần Bán chạy ẩn', J(P(DS0, { quan: [], banChay: [{ ma: 'm2' }], uuDai: [] })) === '[]');
    const dsTen = DS0.map((m) => (m.ma === 'm5' ? { ...m, nhan: [{ ma: null, ten: 'Bán chạy' }, { ten: 'Bán chạy' }] } : m));
    k('A2 (v52) nhãn khớp theo `ma` POS, KHÔNG theo tên: nhãn quán tự thêm (ma null / thiếu ma) tên "Bán chạy" không đưa món vào phần Bán chạy', J(P(dsTen, { quan: [], uuDai: [] })) === '[]', J(P(dsTen, { quan: [], uuDai: [] })));
    k('A2 mã trong danh sách đều lạ / cả ba trống → [] (khối ẩn)', J(P(DS0, { quan: [{ ma: 'x' }], uuDai: [] })) === '[]' && J(P([], { quan: [{ ma: 'm1' }], uuDai: [] })) === '[]' && J(P(null, { quan: [{ ma: 'm1' }], uuDai: undefined })) === '[]');
  }
  const kieu = LUU.kieuGoiYHomNay;
  k('A3 kieuGoiYHomNay có thật', typeof kieu === 'function');
  if (typeof kieu === 'function') {
    k('A3 đã đăng nhập + Trên 80% → "the"', kieu(true, { phuHop: 'tren80' }) === 'the');
    k('A3 CHƯA đăng nhập dù máy còn kết quả Trên 80% → "quan" (§8: không đọc kết quả khi chưa đăng nhập)', kieu(false, { phuHop: 'tren80' }) === 'quan');
    k('A3 Dưới 80% / chưa trả lời / chưa làm / giá trị lạ → "quan"', ['duoi80', null, undefined, 'TREN80'].every((x) => kieu(true, { phuHop: x }) === 'quan') && kieu(true, null) === 'quan' && kieu(true, undefined) === 'quan');
  }

  // ---- A2: màn kết quả (kết xuất tĩnh) ----
  console.log('— A2 màn kết quả (tĩnh)');
  const veMan = (phuHop, menu = DS, nc = NC()) => {
    const tn = { hien: { kl: KH, ds: null, tra: null, daLuu: true, ngay: '2026-12-04T10:00:00', phuHop }, luuLai: () => true, xoa() {}, datPhuHop: () => true };
    try { return renderToStaticMarkup(boc(nc, React.createElement(TracNghiemKetQua, { tn, menu: { dl: { data: menu } }, lui() {}, lamLai() {}, chonMon() {}, moHoTro: null, veGioiThieu() {} }))); } catch (e) { return 'LOI:' + e.message; }
  };
  const BAN = { 'goiY.mon': [{ ma: 'm1' }, { ma: 'm2' }] }; // Bán chạy = nhãn POS trong DS (m3, m4)
  datBan(BAN);
  const hD = veMan('duoi80'), hC = veMan(null), hT = veMan('tren80');
  k('A2 màn kết xuất được (không lỗi) cả ba trường hợp', [hD, hC, hT].every((h) => !h.startsWith('LOI:')), [hD, hC, hT].find((h) => h.startsWith('LOI:')) || '');
  k('A2 Dưới 80%: có khối "Món quán gợi ý cho bạn" + ba nút chọn phần + món của phần đầu (Quán giới thiệu), gắn data-nd', gom(hD).includes(TIEU_DE_KQ) && [SEG_QUAN, SEG_BAN, SEG_UU].every((x) => gom(hD).includes(x)) && gom(hD).includes('Món Một') && hD.includes('data-nd="goiY.kq.tieuDe"') && hD.includes('data-nd="goiY.seg.quan"'), gom(hD).slice(0, 200));
  k('A2 chưa trả lời câu %: cũng có khối', gom(hC).includes(TIEU_DE_KQ) && gom(hC).includes('Món Một'));
  k('A2 Dưới 80%: KHÔNG có chữ "theo thể chất", "Nên chọn", "Nên hạn chế", "Thức uống gợi ý tại quán"', ['Nên chọn', 'Nên hạn chế', 'Thức uống gợi ý tại quán'].every((x) => !gom(hD).includes(x)) && !/gợi ý theo thể chất/.test(gom(hD).replace(/Chọn "Trên 80%" để xem gợi ý theo thể chất\./, '')));
  k('K5 Trên 80%: màn như cũ — có "Thức uống gợi ý tại quán" (món gắn Khí hư), KHÔNG có khối mới', gom(hT).includes('Thức uống gợi ý tại quán') && gom(hT).includes('Nước Nắng Mai') && !gom(hT).includes(TIEU_DE_KQ) && !gom(hT).includes(SEG_QUAN));
  datBan({});
  const DS0K = DS0.map(({ uu_dai: _b, ...m }) => m); // KH-DOT-CO: POS chưa có món nào đang đợt / Giờ vàng (không uu_dai)
  k('A2 ba phần đều trống (danh sách mặc định rỗng, không nhãn, không món uu_dai) → ẩn khối, không để chỗ trống', !gom(veMan('duoi80', DS0K, NC(null, new Set(), null))).includes(TIEU_DE_KQ) && !gom(veMan(null, DS0K, NC(null, new Set(), null))).includes(TIEU_DE_KQ));
  datBan({});
  { const h = gom(veMan('duoi80')); k('A2 A1 rỗng, Bán chạy (nhãn POS) có món → vẫn có khối, nhưng KHÔNG có nút "Quán giới thiệu" (phần trống ẩn)', h.includes(TIEU_DE_KQ) && h.includes('Món Ba') && !h.includes(SEG_QUAN)); }
  datBan({ ...BAN, 'hien.tnk.goiYChung': false });
  k('A3 tắt công tắc hien.tnk.goiYChung → màn kết quả không có khối', !gom(veMan('duoi80')).includes(TIEU_DE_KQ));
  datBan(BAN);
  k('A2 menu chưa tải (null) hoặc rỗng → không khối, không lỗi', [null, []].every((m) => { const h = veMan('duoi80', m); return !h.startsWith('LOI:') && !gom(h).includes(TIEU_DE_KQ); }));
  datBan({});
  { const h = veMan('duoi80', DS0, NC()); k('A2 phần Ưu đãi lấy giá hạng POS (chỉ mở được khi bấm nút) — danh sách rỗng ở A1/Bán chạy thì khối đứng bằng Ưu đãi', gom(h).includes(TIEU_DE_KQ) && gom(h).includes('Giảm Nhiều')); }
  // KH-HD64 (luật chủ quán 20.12, KH-GV-TRONG-TAB): giá Giờ vàng chỉ ở tab Giờ vàng → món chỉ giảm nhờ Giờ vàng KHÔNG vào phần Ưu đãi (phần trống thì ẩn như mọi phần).
  { const DSGV = DS0.map(({ dot: _d, gia_dot: _g, ...m }) => m); // cùng món, giảm nhờ Giờ vàng (uu_dai không đợt)
    const h = gom(veMan('duoi80', DSGV, NC({ pha: 'dang', phanTram: 20 }, new Set(['u1', 'u2'])))); k('A2 món chỉ giảm nhờ Giờ vàng (uu_dai, không đợt) KHÔNG ở phần Ưu đãi (giá Giờ vàng chỉ trong tab Giờ vàng): không Giảm Nhiều / Giảm Vừa', !h.includes('Giảm Nhiều') && !h.includes('Giảm Vừa'), h.slice(0, 200)); }

  // ---- A3: khối Trang chủ (kết xuất tĩnh) ----
  console.log('— A3 khối Trang chủ (tĩnh)');
  k('A3 component KhoiGoiYMon.jsx có thật (GoiYHomNay, GoiYKetQua)', !!KGY && typeof KGY.GoiYHomNay === 'function' && typeof KGY.GoiYKetQua === 'function');
  if (KGY && typeof KGY.GoiYHomNay === 'function') {
    const veHome = (p, nc = NC()) => { try { return renderToStaticMarkup(boc(nc, React.createElement(KGY.GoiYHomNay, { dangNhap: false, klLuu: null, ds: DS, chonMon() {}, moKetQua() {}, ...p }))); } catch (e) { return 'LOI:' + e.message; } };
    const A1 = [{ ma: 'm1' }, { ma: 'm2' }, { ma: 'm3' }, { ma: 'm4' }, { ma: 'm5' }, { ma: 'm6' }];
    datBan({ 'goiY.mon': A1 });
    const vl = veHome({}), gvl = gom(vl);
    k('A3 vãng lai + A1 có món: tiêu đề "Quán gợi ý hôm nay", đúng 4 thẻ theo thứ tự A1 (m1..m4), không quá 4', !vl.startsWith('LOI:') && gvl.includes(TIEU_DE_QUAN) && dem(vl, /class="prod-card/g) === 4 && ['Món Một', 'Món Hai', 'Món Ba', 'Món Bốn'].every((x) => gvl.includes(x)) && !gvl.includes('Món Năm'), gvl.slice(0, 160));
    k('A3 khối gắn data-nd (tiêu đề + chú thích) và hiện chú thích "chỉ mang tính gợi ý" dùng lại mục home.disc', vl.includes('data-nd="goiY.tieuDe.quan"') && gvl.includes('Chỉ mang tính gợi ý theo dịp dùng'));
    k('A3 vãng lai KHÔNG có "Xem kết quả ›" và không có chữ "theo thể"', !gvl.includes('Xem kết quả') && !/Hợp với thể/.test(gvl));
    datBan({});
    k('A3 vãng lai + A1 rỗng → ẨN khối (chuỗi rỗng)', veHome({}) === '');
    datBan({ 'goiY.mon': [{ ma: 'khong_co' }] });
    k('A3 A1 chỉ có mã không có trong menu → ẨN khối', veHome({}) === '');
    datBan({ 'goiY.mon': A1 });
    const klTr = Object.assign({}, KH, { phuHop: 'tren80' });
    const th = veHome({ dangNhap: true, klLuu: klTr }), gth = gom(th);
    k('A3 đăng nhập + Trên 80%: tiêu đề "Hợp với thể {tên thể} của bạn" (tên từ THE_CHAT), món theo thể (cùng nguồn màn kết quả), không món A1, có "Xem kết quả ›"',
      gth.includes('Hợp với thể ' + THE_CHAT.kh.ten + ' của bạn') && gth.includes('Nước Nắng Mai') && gth.includes('Nước Sương Sớm') && !gth.includes('Món Một') && gth.includes('Xem kết quả') && !gth.includes(TIEU_DE_QUAN), gth.slice(0, 200));
    k('A3 đăng nhập + Trên 80%: vẫn có chú thích home.disc', gth.includes('Chỉ mang tính gợi ý theo dịp dùng'));
    k('A3 CHƯA đăng nhập nhưng truyền kết quả Trên 80% → vẫn là "Quán gợi ý hôm nay" (không lộ thể)', (() => { const g = gom(veHome({ dangNhap: false, klLuu: klTr })); return g.includes(TIEU_DE_QUAN) && !g.includes('Hợp với thể'); })());
    k('A3 đăng nhập + Dưới 80% / chưa trả lời / chưa làm → "Quán gợi ý hôm nay"', ['duoi80', null].every((x) => { const g = gom(veHome({ dangNhap: true, klLuu: Object.assign({}, KH, { phuHop: x }) })); return g.includes(TIEU_DE_QUAN) && !g.includes('Hợp với thể'); }) && gom(veHome({ dangNhap: true, klLuu: null })).includes(TIEU_DE_QUAN));
    k('A3 Trên 80% mà không món nào hợp thể → dùng danh sách A1 (không để khối rỗng, không đề "Hợp với thể" cho món không hợp)', (() => { const g = gom(veHome({ dangNhap: true, klLuu: klTr, ds: DS.filter((m) => !m.the_chat.length) })); return g.includes(TIEU_DE_QUAN) && g.includes('Món Một') && !g.includes('Hợp với thể'); })());
    datBan({ 'goiY.mon': A1, 'hien.home.goiY': false });
    k('A3 tắt công tắc hien.home.goiY → ẩn khối', veHome({}) === '' && veHome({ dangNhap: true, klLuu: klTr }) === '');
    datBan({});
  }

  // ---- đọc nguồn (K4) ----
  console.log('— đọc nguồn');
  const trangChu = doc('src/pages/TrangChu.jsx');
  const iHb = trangChu.indexOf("ndHien('hien.home.hb')"), iGy = trangChu.indexOf('<GoiYHomNay'), iNhu = trangChu.indexOf("ndHien('hien.home.needs')");
  k('A3 Trang chủ: khối đặt SAU hàng Giờ vàng / Trắc nghiệm, TRƯỚC "Chăm sóc theo nhu cầu"', iHb > 0 && iGy > iHb && iNhu > iGy, J([iHb, iGy, iNhu]));
  const nguon = fs.existsSync(path.join(GOC, 'src/components/KhoiGoiYMon.jsx')) ? doc('src/components/KhoiGoiYMon.jsx') : '';
  k('A3 khối đọc kết quả qua klLuu App truyền vào: không đọc localStorage / docKetQua / khoá kh_tracnghiem', nguon.length > 0 && !/localStorage|docKetQua|kh_tracnghiem|sessionStorage/.test(nguon + trangChu.replace(/kh_trang_chu_seg/g, '').replace(/localStorage\.(get|set)Item\(KHOA_SEG[^)]*\)/g, '')));
  k('A3 klLuu App truyền vào Trang chủ mang phuHop của bản lưu (chat thêm khi gộp 07.12 — không có thì khách Trên 80 % không bao giờ thấy "Hợp với thể")', /phuHop: luu\.phuHop/.test((doc('src/dungTracNghiem.js').match(/const klLuu = [^\n]*/) || [''])[0]));
  k('K4 khối dùng lại thẻ MonO + khuôn đoạn hseg / sec-head / grid2 (không tự vẽ thẻ món)', /import MonO from '\.\/MonO\.jsx'/.test(nguon) && /hseg/.test(nguon) && /grid2/.test(nguon));
  k('K4 App KH không gửi kết quả đi đâu: khối không gọi api.js / fetch', nguon.length > 0 && !/fetch\(|from '\.\.\/api\.js'|from '\.\/api\.js'/.test(nguon));
  k('A4 chữ cho khách trong khối đều qua nd() / <Chu> (không chữ tiếng Việt viết thẳng trong KhoiGoiYMon.jsx)', nguon.length > 0 && !/[À-ỹ]{2}/.test(nguon.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')));

  console.log('Phần 2 — App thật trong Chromium');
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
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const U = 'http://kh.test';
  const SDT = '0901234567';
  const { dauVet } = await import(require('url').pathToFileURL(path.join(GOC, 'src/luuMay.js')).href);
  const diem = Object.fromEntries(Object.keys(DL.groups).map((g) => [g, 10])); diem.kh = 62;
  const BAN = (phuHop) => ({ gioiTinh: 'nu', ngay: '2026-12-04T10:00:00', diem, khiHau: 'deu', ...(phuHop ? { phuHop } : {}) });
  const A1 = [{ ma: 'm1' }, { ma: 'm2' }, { ma: 'm3' }, { ma: 'm4' }, { ma: 'm5' }];

  async function ca(ten, { dn = true, luu = null, nd = {}, menu = DS } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 } });
    const t = await ctx.newPage();
    const loi = [], mang = [];
    t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(8000);
    const gieo = { kh_ngay_man_dau: '2026-12-07', ...(dn ? { kh_chu: dauVet(SDT), kh_token: 'tok-' + SDT } : {}), ...(luu ? { [KHOA]: J(luu) } : {}) };
    await t.addInitScript((g) => { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(g)) localStorage.setItem(x, v); } }, gieo);
    await t.route(`${U}/**`, async (r) => {
      const req = r.request(), p = new URL(req.url()).pathname;
      if (p !== '/bundle.js' && /^\/api\//.test(p)) mang.push({ m: req.method(), p, body: req.postData() || '' });
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: J(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p.startsWith('/api/nd/ban-dang-chay')) return json(200, { success: true, so_ban: 7, gia_tri: nd });
      if (p.startsWith('/api/nd')) return json(200, { success: true, data: [] });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="vi"><head><meta charset="utf-8"></head><body><div id="root"></div><script src="/bundle.js"></script></body></html>' });
      const d = p.slice('/api/kh'.length);
      if (d === '/menu') return json(200, { success: true, data: menu });
      if (d === '/hang') return json(200, { success: true, data: HANG });
      if (d === '/chuong-trinh') return json(200, { success: true, data: [] });
      if (d === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (d === '/toi') return json(200, { success: true, khach: { sdt: SDT, ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      if (d === '/diem') return json(200, { success: true, points: 100, history: [] });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    try { await chay(t, loi, mang); } catch (e) {
      console.log(`  ! ca "${ten}" vỡ: ${t.url()} | lỗi trang: ${loi.join('|') || 'không'}`);
      console.log('  ! màn đang hiện: ' + (await t.locator('body').innerText().catch(() => '?')).replace(/\s+/g, ' ').slice(0, 300));
      hong++; console.log(`  ✗ ca "${ten}" không chạy xong: ${String(e.message).split('\n')[0]}`);
    } finally { await ctx.close(); }
  }
  const vaoHome = async (t) => { await t.goto(U + '/trangchu'); await t.waitForSelector('.phone'); await t.waitForTimeout(500); };
  const khoi = (t, tieuDe) => t.locator('h2', { hasText: tieuDe }).locator('visible=true');
  const chu = (t) => t.locator('body').innerText().then((s) => s.replace(/\s+/g, ' '));

  // ---- Trang chủ ----
  await ca('vang-lai-A1-co', { dn: false, nd: { 'goiY.mon': A1 } }, async (t, loi, mang) => {
    await vaoHome(t);
    const h2 = khoi(t, 'Quán gợi ý hôm nay');
    k('A3 (Chromium) vãng lai + A1 có món: khối "Quán gợi ý hôm nay" hiện, đúng 4 thẻ món', (await h2.count()) === 1 && (await t.locator('[data-nd="goiY.tieuDe.quan"]').locator('xpath=ancestor::div[contains(@class,"sec-head")]/following-sibling::div[contains(@class,"grid2")][1]//div[contains(@class,"prod-card")]').count()) === 4);
    const yHb = await t.locator('.hb-one').boundingBox(), yGy = await h2.boundingBox(), yNhu = await t.getByText('Chăm sóc theo nhu cầu', { exact: true }).locator('visible=true').first().boundingBox().catch(() => null);
    k('A3 (Chromium) vị trí: dưới hàng Giờ vàng / Trắc nghiệm, trên "Chăm sóc theo nhu cầu" (nếu quán có nhu cầu)', yHb && yGy && yGy.y > yHb.y + yHb.height - 1 && (!yNhu || yGy.y < yNhu.y));
    await t.locator('[data-nd="goiY.tieuDe.quan"]').locator('xpath=ancestor::div[contains(@class,"sec-head")]/following-sibling::div[contains(@class,"grid2")][1]//div[contains(@class,"prod-card")]').first().click();
    await t.waitForTimeout(400);
    k('A3 (Chromium) chạm thẻ món → mở Trang món (/mon/…)', /\/mon\//.test(t.url()), t.url());
    k('A3 (Chromium) không có yêu cầu nào ngoài GET (App không gửi gì về POS) và không lỗi trang', mang.every((x) => x.m === 'GET') && loi.length === 0, J(mang.filter((x) => x.m !== 'GET')) + loi.join('|'));
  });
  await ca('vang-lai-A1-rong', { dn: false, nd: {} }, async (t) => {
    await vaoHome(t);
    k('A3 (Chromium) vãng lai + A1 rỗng: KHÔNG có khối, "Bán chạy nhất" của Trang chủ vẫn còn', (await khoi(t, 'Quán gợi ý hôm nay').count()) === 0 && (await chu(t)).includes('Bán chạy nhất'));
  });
  await ca('tat-cong-tac', { dn: false, nd: { 'goiY.mon': A1, 'hien.home.goiY': false } }, async (t) => {
    await vaoHome(t);
    k('A3 (Chromium) tắt hien.home.goiY → không có khối', (await khoi(t, 'Quán gợi ý hôm nay').count()) === 0);
  });
  await ca('dang-nhap-duoi80', { luu: BAN('duoi80'), nd: { 'goiY.mon': A1 } }, async (t) => {
    await vaoHome(t);
    k('A3 (Chromium) đã đăng nhập + Dưới 80%: Trang chủ vẫn "Quán gợi ý hôm nay" (không "Hợp với thể")', (await khoi(t, 'Quán gợi ý hôm nay').count()) === 1 && !(await chu(t)).includes('Hợp với thể'));
  });
  await ca('chua-dang-nhap-may-con-tren80', { dn: false, luu: BAN('tren80'), nd: { 'goiY.mon': A1 } }, async (t) => {
    await vaoHome(t);
    k('A3 (Chromium) CHƯA đăng nhập dù máy còn kết quả Trên 80%: không lộ thể, vẫn "Quán gợi ý hôm nay"', (await khoi(t, 'Quán gợi ý hôm nay').count()) === 1 && !(await chu(t)).includes('Hợp với thể') && !(await chu(t)).includes('Nước Nắng Mai'));
  });

  // ---- Màn kết quả ----
  const vaoKetQua = async (t) => { await vaoHome(t); await t.getByText('Xem kết quả').locator('visible=true').first().click(); await t.waitForSelector('.tcr-hero'); await t.waitForTimeout(400); };
  const luoiKhoi = (t) => t.locator('h2', { hasText: 'Món quán gợi ý cho bạn' }).locator('xpath=ancestor::div[contains(@class,"sec-head")]/following-sibling::div[contains(@class,"grid2")][1]').innerText().then((s) => s.replace(/\s+/g, ' '));
  const ND_KQ = { 'goiY.mon': [{ ma: 'm1' }, { ma: 'm2' }] }; // Bán chạy = nhãn POS m3, m4 (v52)
  await ca('ket-qua-duoi80', { luu: BAN('duoi80'), nd: ND_KQ }, async (t, loi, mang) => {
    await vaoKetQua(t);
    const g1 = await luoiKhoi(t), txt = await chu(t);
    k('A2 (Chromium) Dưới 80%: khối "Món quán gợi ý cho bạn", phần đầu "Quán giới thiệu" hiện Món Một + Món Hai; KHÔNG có "Nên chọn" / "Thức uống gợi ý tại quán"', g1.includes('Món Một') && g1.includes('Món Hai') && !g1.includes('Món Ba') && !txt.includes('Nên chọn') && !txt.includes('Thức uống gợi ý tại quán'), g1);
    await t.getByRole('tab', { name: 'Bán chạy nhất' }).click(); await t.waitForTimeout(150);
    const g2 = await luoiKhoi(t);
    k('A2 (Chromium) bấm "Bán chạy nhất" → lưới đổi sang Món Ba + Món Bốn', g2.includes('Món Ba') && g2.includes('Món Bốn') && !g2.includes('Món Một'), g2);
    await t.getByRole('tab', { name: 'Ưu đãi nhiều nhất' }).click(); await t.waitForTimeout(150);
    const g3 = await luoiKhoi(t);
    k('A2 (Chromium) bấm "Ưu đãi nhiều nhất" → món có giá hạng thấp hơn (Giảm Nhiều trước Giảm Vừa)', g3.includes('Giảm Nhiều') && g3.indexOf('Giảm Nhiều') < g3.indexOf('Giảm Vừa'), g3);
    // đổi sang Trên 80% → khối biến mất, gợi ý theo thể xuất hiện; đổi lại → khối trở lại
    await t.getByText('Đổi', { exact: true }).locator('visible=true').first().click();
    await t.getByRole('button', { name: 'Trên 80%' }).click(); await t.waitForTimeout(300);
    const tTren = await chu(t);
    k('A2 (Chromium) Đổi → Trên 80%: khối mới biến mất NGAY, hiện "Thức uống gợi ý tại quán" theo thể (Nước Nắng Mai)', (await t.locator('h2', { hasText: 'Món quán gợi ý cho bạn' }).count()) === 0 && tTren.includes('Thức uống gợi ý tại quán') && tTren.includes('Nước Nắng Mai'));
    await t.getByText('Đổi', { exact: true }).locator('visible=true').first().click();
    await t.getByRole('button', { name: 'Dưới 80%' }).click(); await t.waitForTimeout(300);
    k('A2 (Chromium) Đổi lại → Dưới 80%: khối "Món quán gợi ý cho bạn" trở lại, hết "Thức uống gợi ý tại quán"', (await t.locator('h2', { hasText: 'Món quán gợi ý cho bạn' }).count()) === 1 && !(await chu(t)).includes('Thức uống gợi ý tại quán'));
    k('A2 (Chromium) không lỗi trang; không có yêu cầu ngoài GET mang phuHop / món gợi ý', loi.length === 0 && mang.every((x) => x.m === 'GET'), loi.join('|'));
  });
  await ca('ket-qua-chua-tra-loi', { luu: BAN(null), nd: ND_KQ }, async (t) => {
    await vaoKetQua(t);
    k('A2 (Chromium) chưa trả lời câu %: có khối "Món quán gợi ý cho bạn" và câu hỏi %', (await t.locator('h2', { hasText: 'Món quán gợi ý cho bạn' }).count()) === 1 && (await chu(t)).includes('Bạn cảm thấy kết quả phù hợp'));
  });
  await ca('ket-qua-trong', { luu: BAN('duoi80'), nd: {}, menu: DS0 }, async (t) => { // POS chưa gắn nhãn Bán chạy (v52)
    await vaoKetQua(t);
    k('A2 (Chromium) Dưới 80% mà quán chưa khai món giới thiệu, POS chưa gắn nhãn Bán chạy (Ưu đãi vẫn còn) → vẫn có khối từ phần Ưu đãi, không để trống', (await t.locator('h2', { hasText: 'Món quán gợi ý cho bạn' }).count()) === 1 && (await luoiKhoi(t)).includes('Giảm Nhiều'));
  });

  await trinh.close();
}
