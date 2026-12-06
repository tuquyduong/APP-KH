#!/usr/bin/env node
// THỬ KH-TN-1 — Trắc nghiệm thể trạng: hỏi "kết quả phù hợp với bạn bao nhiêu %?" → chỉ khi chọn "Trên 80%" mới hiện "Gợi ý theo thể chất".
// Câu trả lời `phuHop` (tren80 | duoi80) lưu TRÊN MÁY cùng bản kết quả (khoá `kh_tracnghiem`); KHÔNG gửi gì đi đâu.
// Phần 1 (luôn chạy, cả KHONG_TRINH_DUYET=1): tracNghiemLuu.js nạp thẳng + màn kết quả kết xuất bằng react-dom/server + đọc nguồn.
// Phần 2: App THẬT trong Chromium (Playwright có sẵn ở máy; không có → "BỎ QUA", không tính đạt): làm bài → kết quả → chọn → gợi ý có / không → làm lại → đăng xuất.
// Chạy: node cong_cu/thu_KHTN1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);

// Kho giả: { d, getItem, setItem, removeItem }.
function kho(ban = {}) {
  const d = { ...ban };
  return { d, getItem: (x) => (x in d ? d[x] : null), setItem: (x, v) => { d[x] = String(v); }, removeItem: (x) => { delete d[x]; } };
}

// Dựng một module của app thành CommonJS để chạy trong Node (như thu_KHLUU1).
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
const TREN = 'Trên 80%', DUOI = 'Dưới 80%';
const HOI = 'Bạn cảm thấy kết quả phù hợp với bạn bao nhiêu %?';
const MON_QUAN = 'Thức uống gợi ý tại quán', NEN_CHON = 'Nên chọn', THUC_UONG = 'Thức uống gợi ý:', CHAM_SOC = 'Gợi ý chăm sóc', DAC_DIEM = 'Đặc điểm thường gặp';
// Bản 2 (chủ quán 05.12): không còn cảnh báo mang thai / dị ứng / tình trạng đặc biệt ở đâu cả.
const DAU_AN_TOAN = ['tránh sơn tra', 'sơn tra', 'bác sĩ', 'tình trạng đặc biệt', 'Cà phê, rượu bia', 'rượu bia', 'mang thai', 'cho con bú']; // chữ người dùng nhìn thấy (không chỉ tên khoá): cảnh báo viết lại bằng chữ khác vẫn bị bắt. KHÔNG thêm "dị ứng": thể Đặc bẩm hợp lệ có chữ "Dễ dị ứng"

(async () => {
  console.log('Phần 1 — tracNghiemLuu.js (hàm thuần, kho giả)');
  const luu = await nap('src/tracNghiemLuu.js');
  const { DL, MENU, TU_KHOA_MON, ketLuan, goiYMon, soanGopY, React, renderToStaticMarkup, TracNghiemKetQua, TracNghiemLam, rutGon, datBanNoiDung } = dung(`
    import React from 'react';
    import { renderToStaticMarkup } from 'react-dom/server';
    export { DL, MENU, TU_KHOA_MON } from './noiDung/theChat.js';
    export { ketLuan, goiYMon, soanGopY } from './tracNghiem.js';
    export { default as TracNghiemLam } from './pages/TracNghiemLam.jsx';
    export { rutGon } from './tracNghiemLuu.js';
    export { default as TracNghiemKetQua } from './pages/TracNghiemKetQua.jsx';
    export { datBanNoiDung } from './noiDung/nd.js';
    export { React, renderToStaticMarkup };
  `);
  const diem = Object.fromEntries(Object.keys(DL.groups).map((g) => [g, 20]));
  diem.kh = 62; diem.dh = 45;
  const BAN = { gioiTinh: 'nu', ngay: '2026-12-04T10:00:00', diem, khiHau: 'deu' };
  const TH = { ...BAN, anToan: [] }; // tham số gọi ketLuan kiểu cũ (bản 2 bỏ qua trường anToan)
  const AN_TOAN = DL.safetyChecklist.nu[0];

  const doDoc = (ban) => { const s = kho({ [KHOA]: JSON.stringify(ban) }); return luu.docKetQua(DL, s); };
  const ghiRoiDoc = (ban) => { const s = kho(); const ok = luu.ghiKetQua(ban, s); return { ok, tho: JSON.parse(s.d[KHOA]), doc: luu.docKetQua(DL, s) }; };

  k('A1 PHU_HOP đúng hai giá trị tren80 / duoi80', Array.isArray(luu.PHU_HOP) && luu.PHU_HOP.length === 2 && luu.PHU_HOP.includes('tren80') && luu.PHU_HOP.includes('duoi80'));
  for (const gt of ['tren80', 'duoi80']) {
    const r = ghiRoiDoc({ ...BAN, phuHop: gt });
    k(`A1 ghi "${gt}" → có trên máy và đọc lại đúng, các trường khác không đổi`, r.ok && r.tho.phuHop === gt && r.doc && r.doc.phuHop === gt && r.doc.gioiTinh === 'nu' && r.doc.khiHau === 'deu' && r.doc.ngay === BAN.ngay && r.doc.diem.kh === 62);
  }
  for (const la of ['cao', 'TREN80', 80, 0, true, null, '', {}, ['tren80'], 'tren80 ']) {
    const r = ghiRoiDoc({ ...BAN, phuHop: la });
    k(`A1 ghi giá trị lạ ${JSON.stringify(la)} → KHÔNG ghi trường, đọc = chưa trả lời (null), kết quả vẫn đọc được`, r.ok && !('phuHop' in r.tho) && r.doc && r.doc.phuHop === null && r.doc.diem.kh === 62);
  }
  { const r = ghiRoiDoc({ ...BAN }); k('A1 ghi không có phuHop → không có trường, đọc null', !('phuHop' in r.tho) && r.doc && r.doc.phuHop === null); }
  k('A1 bản CŨ trên máy không có trường phuHop vẫn đọc được (phuHop = null)', (() => { const o = doDoc(BAN); return !!o && o.phuHop === null && o.diem.kh === 62 && o.gioiTinh === 'nu'; })());
  for (const la of ['cao', 80, null, {}, ['tren80'], false]) {
    const o = doDoc({ ...BAN, phuHop: la });
    k(`A1 bản trên máy bị sửa tay phuHop = ${JSON.stringify(la)} → vẫn đọc kết quả, phuHop = null`, !!o && o.phuHop === null && o.diem.kh === 62);
  }
  k('A1 bản hỏng (không phải JSON / sai dạng) vẫn → null như cũ', luu.docKetQua(DL, kho({ [KHOA]: '{xx' })) === null && luu.docKetQua(DL, kho({ [KHOA]: JSON.stringify({ phuHop: 'tren80' }) })) === null);
  k('A1 rutGon(kl, ngày, phuHop) mang phuHop; không đưa phuHop thì không có giá trị', (() => {
    const kl = ketLuan(DL, diem, TH);
    return rutGon(kl, BAN.ngay, 'duoi80').phuHop === 'duoi80' && !rutGon(kl, BAN.ngay).phuHop;
  })());
  k('A1 kho bị chặn → ghiKetQua trả false, không ném lỗi', (() => { const s = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); }, removeItem() { throw new Error('x'); } }; return luu.ghiKetQua({ ...BAN, phuHop: 'tren80' }, s) === false && luu.docKetQua(DL, s) === null; })());
  k('A1 hienGoiYTheChat: CHỈ "tren80" → true; duoi80 / chưa trả lời / giá trị lạ → false', typeof luu.hienGoiYTheChat === 'function'
    && luu.hienGoiYTheChat('tren80') === true && ['duoi80', null, undefined, '', 'TREN80', 80, true, {}].every((x) => luu.hienGoiYTheChat(x) === false));
  k('A4 xoaKetQua xoá hết khoá (kèm phuHop); không có khoá mới trong tracNghiemLuu', (() => {
    const s = kho(); luu.ghiKetQua({ ...BAN, phuHop: 'tren80' }, s); const co = KHOA in s.d; luu.xoaKetQua(s);
    return co && Object.keys(s.d).length === 0 && luu.docKetQua(DL, s) === null && (doc('src/tracNghiemLuu.js').match(/kh_[a-z_]+/g) || []).every((x) => x === KHOA);
  })());

  console.log('Phần 1b — màn kết quả kết xuất (react-dom/server)');
  const klLuu = ketLuan(DL, diem, TH);
  const klAn = ketLuan(DL, diem, { ...TH, anToan: [AN_TOAN] });
  // `menu` có vài món khớp từ khoá để lưới "Thức uống gợi ý tại quán" có chỗ hiện — kết xuất tĩnh: hook / ngữ cảnh giá chưa nạp thì bỏ qua phần lưới.
  const MENU_GIA = { dl: { data: [{ ma: 'a1', ten: 'Canh Đại Bổ', gia: 30000, con_hang: true }, { ma: 'a2', ten: 'Trà Phổ Nhĩ', gia: 35000, con_hang: true }, { ma: 'a3', ten: 'Cà phê đen', gia: 25000, con_hang: true }] } };
  const veMan = (phuHop, { kl = klLuu, menu = MENU_GIA, daLuu = true } = {}) => {
    const tn = { hien: { kl, ds: null, tra: null, daLuu, ngay: BAN.ngay, phuHop }, luuLai: () => true, xoa() {}, datPhuHop: () => true };
    try { return renderToStaticMarkup(React.createElement(TracNghiemKetQua, { tn, menu, lui() {}, lamLai() {}, chonMon() {}, moHoTro: null, veGioiThieu() {} })); } catch (e) { return 'LOI:' + e.message; }
  };
  const gom = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const chua = (h, ...cac) => cac.every((x) => gom(h).includes(x));
  const khong = (h, ...cac) => cac.every((x) => !gom(h).includes(x));
  const hChua = veMan(null), hTren = veMan('tren80'), hDuoi = veMan('duoi80');
  k('A2 màn kết quả kết xuất được (không lỗi)', ![hChua, hTren, hDuoi].some((h) => h.startsWith('LOI:')), hChua.startsWith('LOI:') ? hChua : '');
  k('A2 chưa trả lời: có câu hỏi + hai nút "Trên 80%" / "Dưới 80%"', chua(hChua, HOI, TREN, DUOI) && !gom(hChua).includes('Bạn đã chọn: Trên') && !gom(hChua).includes('Bạn đã chọn: Dưới'));
  k('A2 đã chọn Trên 80%: dòng "Bạn đã chọn: Trên 80% · Đổi", không còn hai nút chọn', chua(hTren, 'Bạn đã chọn: Trên 80%', 'Đổi') && !hTren.includes('aria-pressed') && !/<button[^>]*>\s*Dưới 80%/.test(hTren));
  k('A2 đã chọn Dưới 80%: dòng "Bạn đã chọn: Dưới 80% · Đổi"', chua(hDuoi, 'Bạn đã chọn: Dưới 80%', 'Đổi'));
  k('A3 Trên 80%: HIỆN gợi ý theo thể chất (Nên chọn, Thức uống gợi ý:, Gợi ý chăm sóc, lưu ý) ', chua(hTren, NEN_CHON, THUC_UONG, CHAM_SOC));
  k('A3 Trên 80%: HIỆN lưới "Thức uống gợi ý tại quán" khi quán có món', chua(hTren, MON_QUAN, 'Canh Đại Bổ') && khong(hDuoi, 'Canh Đại Bổ') && khong(hChua, 'Canh Đại Bổ'), gom(hTren).slice(0, 80));
  k('A3 Dưới 80%: KHÔNG có "Nên chọn", "Thức uống gợi ý:", lưới món quán', khong(hDuoi, NEN_CHON, THUC_UONG, MON_QUAN, CHAM_SOC) && chua(hDuoi, DAC_DIEM));
  k('A3 chưa trả lời: KHÔNG tự bật gợi ý (không "Nên chọn", "Thức uống gợi ý:", lưới món quán)', khong(hChua, NEN_CHON, THUC_UONG, MON_QUAN, CHAM_SOC));
  k('A3 dù chọn gì: mô tả thể chất (Đặc điểm thường gặp, Kết luận tổng thể, điểm từng nhóm) vẫn đầy đủ', [hChua, hTren, hDuoi].every((h) => chua(h, DAC_DIEM, 'Kết luận tổng thể', 'Điểm từng nhóm')));
  k('A3 mức "thiên hướng nhẹ": câu gợi ý thức uống (mức nhẹ) cũng ẩn khi Dưới 80% / chưa trả lời, hiện khi Trên 80%', (() => {
    const dn = { ...diem, kh: 33 }; dn.dh = 10; const kn = ketLuan(DL, dn, TH);
    const t = veMan('tren80', { kl: kn }), d = veMan('duoi80', { kl: kn }), c = veMan(null, { kl: kn });
    return kn.kind === 'tend' && chua(t, 'Mức này còn nhẹ') && khong(d, 'Mức này còn nhẹ') && khong(c, 'Mức này còn nhẹ');
  })());
  { // Công tắc /admin "Hiện khối câu hỏi" TẮT → khối hỏi ẩn VÀ gợi ý không bao giờ hiện (kể cả khách đã lưu Trên 80% từ trước); BẬT lại → như thường.
    datBanNoiDung({ so_ban: 1, gia_tri: { 'hien.tnk.phuHop': false } });
    const t = veMan('tren80'), c = veMan(null), d = veMan('duoi80');
    datBanNoiDung(null);
    const lai = veMan('tren80');
    k('A5 công tắc hien.tnk.phuHop TẮT: không có câu hỏi / dòng "Bạn đã chọn", và KHÔNG gợi ý dù đã lưu Trên 80% (hoặc chưa trả lời / Dưới 80%); mô tả thể chất còn', [t, c, d].every((h) => khong(h, HOI, 'Bạn đã chọn: Trên', NEN_CHON, THUC_UONG, MON_QUAN) && chua(h, DAC_DIEM, 'Kết luận tổng thể')));
    k('A5 công tắc BẬT lại (bản nội dung trống): gợi ý hiện lại với Trên 80%', chua(lai, NEN_CHON, MON_QUAN));
  }
  k('A2 kết quả CHƯA lưu (vừa làm xong) vẫn hiện câu hỏi và chọn được (không bắt lưu trước)', chua(veMan(null, { daLuu: false }), HOI, TREN, DUOI));
  k('A2 giá trị lạ từ ngoài vào (phuHop = "cao") → coi như chưa trả lời: có câu hỏi, không gợi ý', (() => { const h = veMan('cao'); return chua(h, HOI) && khong(h, NEN_CHON, THUC_UONG, MON_QUAN, CHAM_SOC); })());

  console.log('Phần 1e — BẢN 2: không còn cảnh báo mang thai / dị ứng, không còn câu hỏi "tình trạng đặc biệt"');
  const hAn = [veMan('duoi80', { kl: klAn }), veMan(null, { kl: klAn }), veMan('tren80', { kl: klAn })];
  k('B1 kết luận có nhắc tình trạng đặc biệt (gọi kiểu cũ): màn kết quả KHÔNG có khung vàng — không tên tình trạng, "sơn tra", "bác sĩ", "tình trạng đặc biệt" (cả Dưới 80% / chưa trả lời / Trên 80%)',
    hAn.every((h) => !h.startsWith('LOI:') && khong(h, AN_TOAN, ...DAU_AN_TOAN) && !h.includes('tc-note warn')), gom(hAn[0]).slice(0, 200));
  k('B1 mô tả thể chất vẫn đầy đủ khi không còn khung vàng', hAn.every((h) => chua(h, DAC_DIEM, 'Kết luận tổng thể', 'Điểm từng nhóm')));
  { const gio = '2026-12-05T10:00:00', mon = MENU_GIA.dl.data;
    const a = goiYMon(DL, MENU, TU_KHOA_MON, klAn, mon, gio), b = goiYMon(DL, MENU, TU_KHOA_MON, klLuu, mon, gio);
    k('B2 goiYMon: cùng kết quả thể thì gợi ý GIỐNG HỆT dù kết luận có nhắc tình trạng đặc biệt hay không (không đổi sang danh sách an toàn)', JSON.stringify(a) === JSON.stringify(b) && !('an' in a) && JSON.stringify(a.nen) !== JSON.stringify(DL.safeSolution.nen));
    const t = veMan('tren80', { kl: klAn });
    k('B2 Trên 80% với kết luận có tình trạng: gợi ý theo thể như mọi khách ("Nên chọn", lưới món), KHÔNG "Nên hạn chế" kiểu an toàn / cà phê rượu bia / "Vì bạn đang có tình trạng đặc biệt"', chua(t, NEN_CHON, MON_QUAN) && khong(t, 'Vì bạn đang có tình trạng đặc biệt', 'rượu bia', 'chỉ gồm món tính bình'));
  }
  { const dong = soanGopY(DL, klAn, null, '');
    k('B5 "Sao chép kết quả và góp ý" không còn dòng "Tình trạng đặc biệt" nhưng giữ giới tính, điểm, chịu nóng / lạnh, góp ý', !/đặc biệt/i.test(dong) && /Giới tính: Nữ/.test(dong) && /Chịu nóng\/lạnh/.test(dong) && /Điểm quy đổi/.test(dong) && /Góp ý:/.test(dong)); }
  { const q = (b) => { try { return renderToStaticMarkup(React.createElement(TracNghiemLam, { tn: { bai: b, lui() { return true; }, datKhiHau() {}, batTatAnToan() {}, xong() {}, chon() {}, tiep() {} }, thoat() {}, xemKetQua() {} })); } catch (e) { return 'LOI:' + e.message; } };
    const cuoiNu = q({ gioiTinh: 'nu', ds: [], tra: [], i: 0, cuoi: true, khiHau: 'deu', anToan: [] }), cuoiNam = q({ gioiTinh: 'nam', ds: [], tra: [], i: 0, cuoi: true, khiHau: 'lanh' });
    k('B3 màn "Câu cuối": chỉ còn câu chịu lạnh / nóng + nút "Xem kết quả" — không "Câu an toàn", không "Đang mang thai" / "Đang cho con bú", không ô chọn nhiều (chkopt)',
      [cuoiNu, cuoiNam].every((h) => !h.startsWith('LOI:') && chua(h, 'Bạn chịu lạnh hay chịu nóng tốt hơn?', 'Xem kết quả') && khong(h, 'Câu an toàn', 'mang thai', 'cho con bú', 'tình trạng nào dưới đây') && !h.includes('chkopt')), gom(cuoiNu).slice(0, 160));
    k('B3 màn cuối ghi "Câu cuối" (không còn "Hai câu cuối" vì chỉ còn một câu) và vẫn chọn được 3 mức nóng / lạnh', chua(cuoiNam, 'Câu cuối') && khong(cuoiNam, 'Hai câu cuối') && chua(cuoiNam, 'Chịu nóng tốt hơn, sợ lạnh', 'Chịu lạnh tốt hơn, sợ nóng')); }
  { const ban = rutGon(klAn, BAN.ngay, 'tren80');
    k('B4 rutGon KHÔNG có trường anToan (dù kết luận có nhắc); vẫn có giới tính, ngày, điểm, khiHau, chinh, phu, phuHop', !('anToan' in ban) && ban.gioiTinh === 'nu' && ban.khiHau === 'deu' && ban.phuHop === 'tren80' && ban.diem.kh === 62 && ban.chinh && 'phu' in ban);
    const cu = doDoc({ ...BAN, anToan: [AN_TOAN, 'khong co trong danh sach'], phuHop: 'tren80' });
    k('B4 bản CŨ trên máy có anToan: vẫn đọc được (điểm, khiHau, phuHop = tren80), trường anToan bị bỏ qua — không vỡ, không hiện', !!cu && !('anToan' in cu) && cu.phuHop === 'tren80' && cu.diem.kh === 62 && cu.khiHau === 'deu');
    k('B4 bản kết luận mở lại từ bản cũ có anToan cũng không còn anToan (ketLuan không mang)', (() => { const kl = ketLuan(DL, diem, cu); return !('anToan' in kl); })());
    const hCu = veMan('tren80', { kl: ketLuan(DL, diem, cu) });
    k('B4 mở lại bản cũ có anToan (Trên 80%): không khung vàng, gợi ý bình thường', khong(hCu, AN_TOAN, ...DAU_AN_TOAN) && chua(hCu, NEN_CHON, MON_QUAN)); }

  console.log('Phần 1c — đọc nguồn (A2, A3, A5, A6)');
  const hook = doc('src/dungTracNghiem.js'), man = doc('src/pages/TracNghiemKetQua.jsx'), khoi = doc('src/components/KhoiTheChat.jsx'), apiNguon = doc('src/api.js');
  k('A2 hook có datPhuHop và trả ra ngoài; luuLai mang moi.phuHop vào bản lưu', /datPhuHop/.test(hook) && /return \{[^}]*datPhuHop/.test(hook) && /rutGon\(moi\.kl, moi\.ngay, moi\.phuHop\)/.test(hook));
  { const xong = (hook.match(/const xong = \(\) => \{[\s\S]*?\n  \};/) || [''])[0], batDau = (hook.match(/const batDau[\s\S]*?\n  \};/) || [''])[0];
    k('K1 làm lại bài: kết quả mới KHÔNG mang phuHop cũ nên luôn hỏi lại (xong() không nhắc phuHop; batDau bỏ kết quả cũ)', xong.length > 40 && !/phuHop/.test(xong) && /datMoi\(null\)/.test(batDau)); }
  k('A2 luuLai đưa phuHop vào state `luu` (lưu xong mở lại bản lưu trong cùng phiên không bị hỏi lại)', /datLuu\(\{[^}]*phuHop: ban\.phuHop \?\? null/.test(hook) && /daLuu: true, phuHop: luu\.phuHop/.test(hook));
  k('A2 datPhuHop chỉ nhận PHU_HOP; kết quả đã lưu → ghi NGAY vào máy (ghiKetQua)', /const datPhuHop[\s\S]*?PHU_HOP\.includes\(gt\)[\s\S]*?ghiKetQua\(l\)/.test(hook) && /may = docKetQua\(DL\)[\s\S]*?!may \|\| may\.ngay !== luu\.ngay[\s\S]*?const l = \{ \.\.\.may, phuHop: gt \}/.test(hook));
  k('A3 màn kết quả dùng MỘT hàm quyết định hienGoiYTheChat (không so chuỗi rải rác)', /hienGoiYTheChat/.test(man) && !/['"]tren80['"]/.test(man.replace(/PHU_HOP/g, '')));
  k('A3 KhoiTheChat nhận cờ goiY (ẩn "Thức uống gợi ý:" và câu mức nhẹ khi không phải Trên 80%)', /goiY/.test(khoi) && /goiY/.test(man));
  k('A3 Menu / Trang chủ / Kế hoạch không dùng thể chất khách để gợi ý món (grep: không nhập tracNghiem.js / goiYMon / TU_KHOA_MON của kết quả)', ['src/pages/Menu.jsx', 'src/menuLoc.js', 'src/pages/TrangChu.jsx'].every((f) => !/goiYMon|ketLuan|\bklLuu\.picks.*mon/.test(doc(f))));
  k('A6 ba tệp trắc nghiệm KHÔNG nhập api.js, KHÔNG fetch / XMLHttpRequest / sendBeacon / WebSocket', ['src/tracNghiemLuu.js', 'src/dungTracNghiem.js', 'src/pages/TracNghiemKetQua.jsx', 'src/components/KhoiTheChat.jsx'].every((f) => {
    const s = doc(f); return !/from ['"][^'"]*api\.js['"]/.test(s) && !/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/.test(s);
  }));
  k('A6 src/api.js không nhắc phuHop / trắc nghiệm (không cửa mới)', !/phuHop|tracnghiem|trac-nghiem|tren80/i.test(apiNguon));
  k('A4 luuMay.js KHÔNG thêm khoá mới (vẫn dùng KHOA_TRAC_NGHIEM; không có kh_phuhop)', /KHOA_TRAC_NGHIEM/.test(doc('src/luuMay.js')) && !/phuhop/i.test(doc('src/luuMay.js')));

  { // B7 — mọi chỗ trong src/ (trừ tracNghiem.json: dữ liệu chép nguyên từ demo, chuyên môn) không còn nhắc tình trạng đặc biệt
    const duyet = (d) => fs.readdirSync(path.join(GOC, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? duyet(path.join(d, e.name)) : [path.join(d, e.name)]));
    const tep = duyet('src').filter((f) => /\.(jsx?|json)$/.test(f) && !/noiDung[\\/]tracNghiem\.json$/.test(f));
    const con = tep.filter((f) => /\banToan\b|safeSolution|safetyChecklist|tnk\.(?:luuYAnToan|anToanTruoc|anToanSau)|tnl\.(?:cauAnToan|hoiAnToan|chuAnToan)|batTatAnToan/.test(doc(f)));
    k('B7 src/ (trừ tracNghiem.json) không còn anToan / safeSolution / safetyChecklist / luuYAnToan / anToanTruoc / anToanSau', con.length === 0, con.join(', '));
    k('B7 hook không còn bai.anToan / batTatAnToan; màn làm bài không còn danh sách tình trạng', !/anToan|AnToan/.test(hook) && !/anToan|safetyChecklist|AnToan|chkopt/.test(doc('src/pages/TracNghiemLam.jsx')));
  }

  console.log('Phần 1d — danh mục /admin (A5)');
  { const ND = await nap('src/noiDung/nd.js'); const nhom = await nap('src/noiDung/manNhom.js'); const { DANH_MUC } = await nap('src/noiDung/nd/index.js');
    const can = ['tnk.phuHopHoi', 'tnk.phuHopPhu', 'tnk.phuHopTren', 'tnk.phuHopDuoi', 'tnk.phuHopDaChon', 'tnk.phuHopDoi', 'hien.tnk.phuHop'];
    const co = can.map((x) => DANH_MUC.find((m) => m.khoa === x));
    k('A5 đủ 7 mục danh mục (6 chữ / nút + công tắc ẩn hiện khối)', co.every(Boolean), can.filter((x, i) => !co[i]).join(', '));
    k('A5 mọi mục thuộc nhóm "Trắc nghiệm" đã gắn 3 tuyến trắc nghiệm ở manNhom.js (tới được ở /admin)', co.every((m) => m && m.man === 'Trắc nghiệm') && ['tracnghiem', 'tracnghiemlam', 'tracnghiemketqua'].every((t) => nhom.NHOM_THEO_TRANG[t].includes('Trắc nghiệm')));
    k('A5 chữ mặc định đúng quyết định chủ quán: câu hỏi, "Trên 80%", "Dưới 80%", "Bạn đã chọn: {lua}", công tắc bật sẵn', (() => { const g = (x) => DANH_MUC.find((m) => m.khoa === x); return !!(g('tnk.phuHopHoi') && g('tnk.phuHopHoi').macDinh === HOI && g('tnk.phuHopTren') && g('tnk.phuHopTren').macDinh === TREN && g('tnk.phuHopDuoi') && g('tnk.phuHopDuoi').macDinh === DUOI
      && g('tnk.phuHopDaChon') && g('tnk.phuHopDaChon').macDinh === 'Bạn đã chọn: {lua}' && g('hien.tnk.phuHop') && g('hien.tnk.phuHop').macDinh === true); })());
    const coKhoa = (x) => man.includes(`'${x}'`) || man.includes(`"${x}"`);
    k('A5 màn kết quả đọc chữ qua nd() / <Chu k> và gắn data-nd (ndDau); không chữ cứng', ['tnk.phuHopHoi', 'tnk.phuHopPhu', 'tnk.phuHopTren', 'tnk.phuHopDuoi', 'tnk.phuHopDaChon', 'tnk.phuHopDoi', 'hien.tnk.phuHop'].every(coKhoa)
      && /ndHien\('hien\.tnk\.phuHop'\)/.test(man) && /ndDau\(NHAN_PHU_HOP\[gt\]\)/.test(man) && /ndDau\('tnk\.phuHopDoi'\)/.test(man) && /<Chu k="tnk\.phuHopHoi"/.test(man));
    const bo = ['tnk.anToanTruoc', 'tnk.anToanSau', 'tnk.luuYAnToan', 'tnl.cauAnToan', 'tnl.hoiAnToan', 'tnl.chuAnToan'];
    const g = (x) => DANH_MUC.find((m) => m.khoa === x);
    k('B6 6 mục danh mục của phần đã bỏ (khung vàng, lưu ý an toàn, câu hỏi tình trạng) KHÔNG còn (không để khoá chết)', bo.every((x) => !g(x)), bo.filter(g).join(', '));
    k('B6 "Nên hạn chế" (tnk.nenHanChe) vẫn còn — vẫn dùng cho gợi ý theo thể; tnk.luuYThuong còn', !!g('tnk.nenHanChe') && !!g('tnk.luuYThuong') && /tnk\.nenHanChe/.test(man));
    k('B6 nhãn tnk.goiYTam đổi chữ cho khớp nội dung (không còn "Gợi ý tạm thời"), ngắn; tnl.cuoi = "Câu cuối"', !!g('tnk.goiYTam') && g('tnk.goiYTam').macDinh !== 'Gợi ý tạm thời' && g('tnk.goiYTam').macDinh.length > 0 && g('tnk.goiYTam').macDinh.length <= 20 && !!g('tnl.cuoi') && g('tnl.cuoi').macDinh === 'Câu cuối');
    k('B6 mô tả mục tnl.cauHoi không còn nhắc "danh sách tình trạng đặc biệt"', !!g('tnl.cauHoi') && !/tình trạng đặc biệt/i.test(JSON.stringify(g('tnl.cauHoi'))));
    ND.datBanNoiDung && ND.datBanNoiDung(null);
  }

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } } // CLAUDE.md §9
  if (!pw) { console.log('  BỎ QUA: không có Playwright ở máy này (hoặc KHONG_TRINH_DUYET=1) — các ca trình duyệt CHƯA chạy'); }
  else await trinhDuyet(pw, luu, BAN);

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw, luu, BAN) {
  const esbuild = require('esbuild');
  const goi = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles[0].text;
  const trinh = await pw.chromium.launch();
  const GOC_URL = 'http://kh.test';
  const SDT = '0901234567';
  const MON = [{ ma: 'a1', ten: 'Canh Đại Bổ', gia: 30000, con_hang: true }, { ma: 'a2', ten: 'Trà Phổ Nhĩ', gia: 35000, con_hang: true }, { ma: 'a3', ten: 'Cà phê đen', gia: 25000, con_hang: true }];

  // Một ca: context mới, POS giả. `mang` ghi lại mọi yêu cầu mạng (để chứng minh KHÔNG gửi câu trả lời đi đâu).
  async function ca(ten, { luu: gieo = {} } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 } });
    const trang = await ctx.newPage();
    const loi = [], mang = [];
    trang.on('pageerror', (e) => loi.push(e.message));
    await trang.addInitScript((g) => { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(g)) localStorage.setItem(x, v); } }, gieo);
    await trang.route(`${GOC_URL}/**`, async (r) => {
      const rq = r.request(), u = new URL(rq.url()), p = u.pathname;
      mang.push({ p, m: rq.method(), body: rq.postData() || '', url: rq.url() });
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="vi"><head><meta charset="utf-8"></head><body><div id="root"></div><script src="/bundle.js"></script></body></html>' });
      const duong = p.slice('/api/kh'.length);
      if (duong === '/toi') return json(200, { khach: { sdt: SDT, ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      if (duong === '/menu') return json(200, { success: true, data: MON });
      if (duong === '/hang' || duong === '/chuong-trinh') return json(200, { success: true, data: [] });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    let kq;
    try { kq = await chay(trang, mang, loi); } catch (e) {
      // Chẩn đoán khi ca vỡ: chữ đang hiện, địa chỉ, lỗi trang, các đường đã gọi.
      console.log(`  ! ca "${ten}" vỡ: ${trang.url()} | lỗi trang: ${loi.join('|') || 'không'} | mạng: ${[...new Set(mang.map((x) => x.p))].join(' ')}`);
      console.log('  ! màn đang hiện: ' + (await trang.locator('body').innerText().catch(() => '?')).replace(/\s+/g, ' ').slice(0, 500));
      throw e;
    } finally { await ctx.close(); }
    return kq;
  }
  const doc_ = (t, x) => t.evaluate((y) => localStorage.getItem(y), x);
  const chu = (t) => t.locator('body').innerText();
  const cho = (t, ms = 500) => t.waitForTimeout(ms);
  const mo = async (t, duong) => { await t.goto(GOC_URL + duong); await t.waitForSelector('.phone'); };
  const dauVet = (await nap('src/luuMay.js')).dauVet;
  const gieo = (ban) => ({ [KHOA]: JSON.stringify(ban), kh_chu: dauVet(SDT), kh_token: 'tok-' + SDT });
  // Vào kết quả như khách: Trang chủ → ô "Xem kết quả" (mở thẳng /tracnghiem/ketqua khi chưa biết khách thì App đưa về /tracnghiem — hành vi có sẵn, không thuộc việc này).
  const vaoKetQua = async (t) => { await mo(t, '/trangchu'); await t.getByText('Xem kết quả').locator('visible=true').first().click(); };

  // Bản đã lưu trước (không / có phuHop) → mở màn kết quả.
  const BAN_LUU = { ...BAN, diem: { ...BAN.diem } };
  await ca('luu-chua-tra-loi', { luu: gieo(BAN_LUU) }, async (t, mang, loi) => {
    await vaoKetQua(t); await t.getByText(HOI).waitFor({ timeout: 8000 });
    const c0 = await chu(t);
    k('A2/A3 (Chromium) bản đã lưu chưa trả lời: có câu hỏi + hai nút; KHÔNG có "Nên chọn", "Thức uống gợi ý tại quán"', c0.includes(TREN) && c0.includes(DUOI) && !c0.includes(NEN_CHON) && !c0.includes(MON_QUAN) && !c0.includes(THUC_UONG) && !c0.includes(CHAM_SOC));
    await t.getByRole('button', { name: DUOI }).click(); await cho(t);
    const cd = await chu(t), kd = JSON.parse(await doc_(t, KHOA));
    k('A2 (Chromium) chọn "Dưới 80%": ghi NGAY vào kh_tracnghiem (phuHop = duoi80), hiện "Bạn đã chọn: Dưới 80% · Đổi", KHÔNG gợi ý', kd.phuHop === 'duoi80' && cd.includes('Bạn đã chọn: Dưới 80%') && cd.includes('Đổi') && !cd.includes(NEN_CHON) && !cd.includes(MON_QUAN) && !cd.includes(THUC_UONG) && !cd.includes(CHAM_SOC));
    k('A3 (Chromium) Dưới 80%: mô tả thể chất và điểm từng nhóm vẫn đầy đủ', cd.includes(DAC_DIEM) && cd.includes('Kết luận tổng thể') && cd.includes('Điểm từng nhóm'));
    await t.reload(); await vaoKetQua(t); await t.getByText('Bạn đã chọn: Dưới 80%').waitFor({ timeout: 8000 });
    k('A3 (Chromium) tải lại trang: vẫn nhớ Dưới 80%, vẫn không gợi ý', !(await chu(t)).includes(NEN_CHON));
    await t.getByText('Đổi', { exact: true }).click(); await t.getByRole('button', { name: TREN }).click(); await cho(t);
    const ct = await chu(t), kt = JSON.parse(await doc_(t, KHOA));
    k('A2/A3 (Chromium) bấm "Đổi" → chọn "Trên 80%": ghi tren80, HIỆN "Thức uống gợi ý tại quán", "Nên chọn", "Thức uống gợi ý:"', kt.phuHop === 'tren80' && ct.includes('Bạn đã chọn: Trên 80%') && ct.includes(MON_QUAN) && ct.includes(NEN_CHON) && ct.includes(THUC_UONG) && ct.includes(CHAM_SOC));
    k('A3 (Chromium) lưới món quán hiện món khớp thể chất từ menu (Canh Đại Bổ, Trà Phổ Nhĩ), không hiện món thuộc nhóm "nên hạn chế" (Cà phê đen)', ct.includes('Canh Đại Bổ') && ct.includes('Trà Phổ Nhĩ') && !ct.includes('Cà phê đen'));
    k('A6 (Chromium) KHÔNG có yêu cầu mạng nào mang phuHop / tren80 / duoi80; không gọi POST nào về trắc nghiệm', !mang.some((x) => /phuHop|tren80|duoi80/.test(x.url + x.body)) && !mang.some((x) => x.m !== 'GET' && /tracnghiem|trac-nghiem/i.test(x.p + x.body)));
    k('(Chromium) không lỗi trang', loi.length === 0, loi.join('|'));
  });

  // Hai tab: tab khác (cùng localStorage) xoá / lưu kết quả mới trong lúc tab này đang xem kết quả cũ → trả lời KHÔNG được ghi lại / gán nhầm.
  await ca('hai-tab-da-xoa', { luu: gieo(BAN_LUU) }, async (t) => {
    await vaoKetQua(t); await t.getByText(HOI).waitFor({ timeout: 8000 });
    await t.evaluate((x) => localStorage.removeItem(x), KHOA); // tab khác bấm "Xoá kết quả" / đăng xuất
    await t.getByRole('button', { name: DUOI }).click(); await cho(t);
    k('K5 (Chromium) tab khác đã xoá kết quả: chọn Dưới 80% KHÔNG ghi lại kết quả đã xoá (kh_tracnghiem vẫn trống)', (await doc_(t, KHOA)) === null);
  });
  await ca('hai-tab-ket-qua-moi', { luu: gieo(BAN_LUU) }, async (t) => {
    await vaoKetQua(t); await t.getByText(HOI).waitFor({ timeout: 8000 });
    const Y = { ...BAN_LUU, ngay: '2026-12-05T09:00:00', diem: { ...BAN_LUU.diem, kh: 10 } };
    await t.evaluate(([x, v]) => localStorage.setItem(x, v), [KHOA, JSON.stringify(Y)]); // tab khác vừa lưu kết quả mới Y
    await t.getByRole('button', { name: DUOI }).click(); await cho(t);
    const sau = JSON.parse(await doc_(t, KHOA));
    k('K5 (Chromium) tab khác vừa lưu kết quả mới: câu trả lời về kết quả cũ KHÔNG gán cho kết quả mới (bản trên máy giữ nguyên, không phuHop)', sau.ngay === Y.ngay && sau.phuHop === undefined && sau.diem.kh === 10);
  });

  // BẢN 2: bản lưu CŨ có anToan (khách làm bài trước 05.12) → mở lại: không khung vàng, không lời nhắc an toàn, gợi ý như mọi khách; đổi câu trả lời → ghi lại KHÔNG còn anToan.
  await ca('ban-cu-co-an-toan', { luu: gieo({ ...BAN_LUU, anToan: ['Đang mang thai'], phuHop: 'tren80' }) }, async (t, mang, loi) => {
    await vaoKetQua(t); await t.getByText('Bạn đã chọn: Trên 80%').waitFor({ timeout: 8000 });
    const c = await chu(t);
    k('B1/B4 (Chromium) bản cũ có anToan: KHÔNG khung vàng / "sơn tra" / "bác sĩ" / "Đang mang thai"; gợi ý theo thể hiện bình thường (Nên chọn, lưới món)', !DAU_AN_TOAN.some((x) => c.includes(x)) && !c.includes('Đang mang thai') && c.includes(NEN_CHON) && c.includes(MON_QUAN));
    await t.getByText('Đổi', { exact: true }).click(); await t.getByRole('button', { name: DUOI }).click(); await cho(t);
    const may = JSON.parse(await doc_(t, KHOA));
    k('B4 (Chromium) đổi câu trả lời → ghi lại bản trên máy: phuHop = duoi80, trường anToan cũ BIẾN MẤT, điểm giữ nguyên', may.phuHop === 'duoi80' && !('anToan' in may) && may.diem.kh === 62 && may.khiHau === 'deu');
    k('(Chromium) không lỗi trang', loi.length === 0, loi.join('|'));
  });

  await ca('luu-tren80', { luu: gieo({ ...BAN_LUU, phuHop: 'tren80' }) }, async (t) => {
    await vaoKetQua(t); await t.getByText('Bạn đã chọn: Trên 80%').waitFor({ timeout: 8000 });
    const c = await chu(t);
    k('A3 (Chromium) bản đã lưu tren80 mở lại → gợi ý hiện ngay, không hỏi lại', c.includes(NEN_CHON) && c.includes(MON_QUAN) && !c.includes(HOI));
  });

  await ca('luu-gia-tri-la', { luu: gieo({ ...BAN_LUU, phuHop: 'cao' }) }, async (t) => {
    await vaoKetQua(t); await t.getByText(HOI).waitFor({ timeout: 8000 });
    k('A1/A3 (Chromium) bản lưu có phuHop lạ → coi như chưa trả lời: hỏi lại, KHÔNG gợi ý', !(await chu(t)).includes(NEN_CHON));
  });

  // Làm bài thật từ đầu: giới thiệu → 60 câu → hai câu cuối → kết quả (chưa lưu) → chọn → lưu → làm lại → hỏi lại → đăng xuất.
  await ca('lam-bai', { luu: { kh_chu: dauVet(SDT), kh_token: 'tok-' + SDT } }, async (t) => {
    await mo(t, '/tracnghiem');
    await t.locator('.sex').nth(1).click();
    await t.getByText('Bắt đầu làm bài', { exact: true }).click();
    for (let i = 0; i < 80; i++) {
      if (await t.getByText('Xem kết quả', { exact: true }).count()) break;
      await t.locator('.tc-opt').first().click(); await cho(t, 230);
    }
    const cuoi = await chu(t);
    k('B3 (Chromium) màn "Câu cuối": chỉ có câu chịu lạnh / nóng — không "Câu an toàn", không "mang thai", không danh sách tình trạng', cuoi.includes('Câu cuối') && cuoi.includes('Bạn chịu lạnh hay chịu nóng tốt hơn?') && !/Câu an toàn|mang thai|cho con bú|tình trạng nào dưới đây/.test(cuoi) && (await t.locator('.chkopt').count()) === 0);
    await t.getByText('Xem kết quả', { exact: true }).click();
    await t.getByText(HOI).waitFor({ timeout: 8000 });
    { const kq = await chu(t); k('B1 (Chromium) kết quả vừa làm xong: không khung vàng / lời nhắc an toàn', !DAU_AN_TOAN.some((x) => kq.includes(x))); }
    k('K1 (Chromium) làm bài xong, kết quả CHƯA lưu: có câu hỏi, chưa gợi ý, chưa có gì trên máy', !(await chu(t)).includes(NEN_CHON) && (await doc_(t, KHOA)) === null);
    await t.getByRole('button', { name: DUOI }).click(); await cho(t);
    k('K1 (Chromium) chọn Dưới 80% khi chưa lưu: dòng "Bạn đã chọn", KHÔNG gợi ý; chưa ghi lên máy (chưa đồng ý lưu)', (await chu(t)).includes('Bạn đã chọn: Dưới 80%') && !(await chu(t)).includes(NEN_CHON) && (await doc_(t, KHOA)) === null);
    await t.getByText('Đồng ý lưu', { exact: true }).click(); await cho(t);
    const l1 = JSON.parse(await doc_(t, KHOA));
    k('K1 (Chromium) bấm "Đồng ý lưu": bản lưu mang phuHop = duoi80', l1 && l1.phuHop === 'duoi80');
    // Lưu xong rồi mở lại bản lưu NGAY TRONG PHIÊN (không tải lại trang): không bị hỏi lại, vẫn nhớ Dưới 80%.
    await t.locator('[data-nd="tab.trangchu"]:visible').first().click(); await t.getByText('Xem kết quả').locator('visible=true').first().click(); // KH-UI-4 thêm thanh trên màn rộng (ẩn ở 390) cũng có chữ 'Trang chủ' → chọn cái đang hiện (chat gộp 05.12)
    await t.getByText('Bạn đã chọn: Dưới 80%').waitFor({ timeout: 8000 });
    k('K1 (Chromium) lưu xong, ra Trang chủ rồi mở lại kết quả trong cùng phiên: vẫn "Bạn đã chọn: Dưới 80%", không hỏi lại, không gợi ý', !(await chu(t)).includes(HOI) && !(await chu(t)).includes(NEN_CHON));
    await t.getByText('Đổi', { exact: true }).click(); await t.getByRole('button', { name: TREN }).click(); await cho(t);
    k('K1 (Chromium) đổi sang Trên 80% sau khi lưu: ghi tren80 và gợi ý hiện', JSON.parse(await doc_(t, KHOA)).phuHop === 'tren80' && (await chu(t)).includes(NEN_CHON));
    // Làm lại → hỏi lại
    await t.getByText('Làm lại trắc nghiệm', { exact: true }).click();
    for (let i = 0; i < 80; i++) {
      if (await t.getByText('Xem kết quả', { exact: true }).count()) break;
      await t.locator('.tc-opt').first().click(); await cho(t, 230);
    }
    await t.getByText('Xem kết quả', { exact: true }).click();
    await t.getByText(HOI).waitFor({ timeout: 8000 });
    k('K1 (Chromium) làm lại bài → kết quả mới HỎI LẠI, không gợi ý cho tới khi trả lời', !(await chu(t)).includes('Bạn đã chọn: Trên') && !(await chu(t)).includes(NEN_CHON));
    // Kết quả làm lại CHƯA lưu: trả lời chỉ ở bộ nhớ, bản đã lưu cũ (tren80) KHÔNG bị đè.
    await t.getByRole('button', { name: DUOI }).click(); await cho(t);
    k('K5 (Chromium) làm lại, kết quả mới chưa lưu, chọn Dưới 80%: bản đã lưu cũ vẫn tren80 (không bị đè)', JSON.parse(await doc_(t, KHOA)).phuHop === 'tren80' && (await chu(t)).includes('Bạn đã chọn: Dưới 80%'));
    await t.getByText('Đổi', { exact: true }).click(); await t.getByRole('button', { name: TREN }).click(); await t.getByText('Đồng ý lưu', { exact: true }).click(); await cho(t);
    k('K1 (Chromium) lưu bản làm lại: phuHop = tren80 (bản mới)', JSON.parse(await doc_(t, KHOA)).phuHop === 'tren80');
    // Xoá kết quả → mất luôn
    await t.getByText('Xoá kết quả', { exact: true }).click(); await cho(t);
    k('K1 (Chromium) bấm "Xoá kết quả" → kh_tracnghiem mất hẳn (kèm phuHop)', (await doc_(t, KHOA)) === null);
  });

  await ca('dang-xuat', { luu: gieo({ ...BAN_LUU, phuHop: 'tren80' }) }, async (t) => {
    await mo(t, '/taikhoan'); await t.getByText('Đăng xuất').click(); await cho(t, 700);
    k('A4 (Chromium) bấm Đăng xuất → kh_tracnghiem (kèm phuHop) bị xoá, không còn khoá nào của trắc nghiệm', (await doc_(t, KHOA)) === null);
  });

  await trinh.close();
}
