#!/usr/bin/env node
// THỬ KH-VI-2 — Quà chào mừng trong Ví (hợp đồng v32 "Ghi chú v32"): dòng "Trong đó Quà chào mừng … — còn …", lịch sử ví 2 loại mới, dòng nhắc,
// bảng báo lần đầu (cờ kh_qua_bao trong luuMay.js), nhắc ở Thanh toán đơn có thẻ / nạp. App CHỈ HIỆN — số do POS tính.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần + đọc nguồn · Phần 2: App thật trong Chromium, POS giả theo v32
// (không có Playwright / KHONG_TRINH_DUYET=1 → in "BỎ QUA", không tính ca). Chạy: node cong_cu/thu_KHVI2.js → dòng cuối "n đạt · m hỏng".
// Quy tắc làm tròn "còn N ngày M giờ": con = het_han − bay_gio (POS); ngày = floor(con / 1 ngày), giờ = floor(phần dư / 1 giờ) (làm tròn XUỐNG);
// bảng báo dùng CÙNG chữ "còn …" (chuCon) của Ví. con ≤ 0 (đúng mốc het_han) → hết, không hiện.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boChuThich(docTho(f));
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const khoGia = () => { const m = new Map(); return { m, getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x) }; };
const khoChan = { getItem() { throw new Error('chặn'); }, setItem() { throw new Error('chặn'); }, removeItem() { throw new Error('chặn'); } };

const KHOA_MOI = ['vt.qua.dong', 'vt.qua.ngay', 'vt.qua.gio', 'vt.qua.duoi', 'vt.qua.nhac', 'hien.vi.quaChao', 'vt.loai.qua_chao_mung', 'vt.loai.qua_het_han',
  'tt.qua.nhac', 'vt.qua.bang.t', 'vt.qua.bang.p', 'vt.qua.bang.xem', 'vt.qua.bang.sau', 'hien.vi.quaBao'];

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn');
  let Q = {};
  try { Q = await nap('src/quaChaoMung.js'); } catch (e) { k('nạp src/quaChaoMung.js', false, String(e.message).split('\n')[0]); }

  await thu('A1', async () => {
    const d = Q.docQua || (() => 'thiếu');
    k('A1 docQua hợp lệ → { soTien, hetHan }', bang(d({ so_tien: 20000, het_han: '2026-12-31T23:59:59' }), { soTien: 20000, hetHan: '2026-12-31T23:59:59' }));
    const hong1 = [null, undefined, 0, 'x', [], {}, { so_tien: 20000 }, { het_han: '2026-12-31T23:59:59' }, { so_tien: 0, het_han: '2026-12-31T23:59:59' },
      { so_tien: -5000, het_han: '2026-12-31T23:59:59' }, { so_tien: 2000.5, het_han: '2026-12-31T23:59:59' }, { so_tien: '20000', het_han: '2026-12-31T23:59:59' },
      { so_tien: 20000, het_han: '2026-12-31 23:59:59' }, { so_tien: 20000, het_han: '2026-12-31T23:59:59Z' }, { so_tien: 20000, het_han: '2026-12-31T23:59' },
      { so_tien: 20000, het_han: '' }, { so_tien: 20000, het_han: 1767225599000 }];
    k('A1 docQua trường hỏng / thiếu / không nguyên / ≤ 0 / sai dạng giờ VN → null (không số bịa)', hong1.every((q) => d(q) === null), JSON.stringify(hong1.filter((q) => d(q) !== null)));
    const c = Q.conLai || (() => 'thiếu');
    const Q30 = { so_tien: 20000, het_han: '2026-12-31T09:00:00' };
    k('A1 còn đúng 30 ngày → 30 ngày 0 giờ', bang(c(Q30, '2026-12-01T09:00:00'), { soTien: 20000, ngay: 30, gio: 0 }), JSON.stringify(c(Q30, '2026-12-01T09:00:00')));
    k('A1 29 ngày 23 giờ 59 phút → 29 ngày 23 giờ (làm tròn xuống, không hứa nhiều hơn)', bang(c(Q30, '2026-12-01T09:00:01'), { soTien: 20000, ngay: 29, gio: 23 }), JSON.stringify(c(Q30, '2026-12-01T09:00:01')));
    k('A1 3 giờ 30 phút → 0 ngày 3 giờ', bang(c(Q30, '2026-12-31T05:30:00'), { soTien: 20000, ngay: 0, gio: 3 }));
    k('A1 59 phút → 0 ngày 0 giờ', bang(c(Q30, '2026-12-31T08:01:00'), { soTien: 20000, ngay: 0, gio: 0 }));
    k('A1 bay_gio dạng có dấu cách ("YYYY-MM-DD HH:mm:ss" của bayGio()) đọc được', bang(c(Q30, '2026-12-30 09:00:00'), { soTien: 20000, ngay: 1, gio: 0 }));
    k('A1 ĐÚNG mốc het_han → null (đã hết)', c(Q30, '2026-12-31T09:00:00') === null);
    k('A1 quá mốc 1 giây / 1 ngày → null', c(Q30, '2026-12-31T09:00:01') === null && c(Q30, '2027-01-01T09:00:00') === null);
    k('A1 bay_gio hỏng / rỗng → null (không đoán theo đồng hồ máy)', [undefined, '', 'x', null].every((b) => c(Q30, b) === null));
    k('A1 qua null / hỏng → null', c(null, '2026-12-01T09:00:00') === null && c({ so_tien: 0, het_han: '2026-12-31T09:00:00' }, '2026-12-01T09:00:00') === null);
    const src = doc('src/quaChaoMung.js');
    k('A1 quaChaoMung.js không new Date / Date.now (giờ POS, CLAUDE.md §6)', src.length > 0 && !/new Date|Date\.now/.test(src));
    k('A1 quaBayGio: chưa có bay_gio POS (coBayGio) → null; có → theo bayGio()', /coBayGio\(\)/.test(src) && /[^o]bayGio\(/.test(src) && typeof Q.quaBayGio === 'function');
    const B = await nap('src/bayGio.js');
    B.xoaLech();
    k('A1 quaBayGio khi chưa nhận bay_gio POS → null', Q.quaBayGio && Q.quaBayGio({ qua_chao_mung: { so_tien: 20000, het_han: '2099-01-01T00:00:00' } }) === null);
    B.datBayGio('2026-12-02T09:00:00', Date.parse('2026-12-04T13:30:00Z')); // đồng hồ máy chạy NHANH hơn POS 2 ngày 11 giờ 30 phút
    const qb = Q.quaBayGio && Q.quaBayGio({ qua_chao_mung: { so_tien: 20000, het_han: '2026-12-04T12:30:00' } }, Date.parse('2026-12-04T13:30:00Z'));
    k('A1 quaBayGio đếm theo bay_gio POS (2 ngày 3 giờ 30 phút), KHÔNG theo đồng hồ máy (đã quá hạn)', !!qb && qb.ngay === 2 && qb.gio === 3, JSON.stringify(qb));
    k('A1 quaBayGio(khách null / không trường) → null', Q.quaBayGio && Q.quaBayGio(null) === null && Q.quaBayGio({}) === null);
    // A3 / A4 bằng hàm thuần (chạy cả khi KHONG_TRINH_DUYET=1 — cổng GitHub kiểm HÀNH VI, không chỉ dò chữ trong nguồn)
    const may = Date.parse('2026-12-04T13:30:00Z'), coQua = { qua_chao_mung: { so_tien: 20000, het_han: '2026-12-04T12:30:00' } }, khongQua = { qua_chao_mung: null };
    const cb = Q.quaCanBao || (() => 'thiếu');
    k('A3 quaCanBao: chưa báo + còn quà → quà; ĐÃ báo → null; không quà → null', !!cb(coQua, false, may) && cb(coQua, false, may).soTien === 20000 && cb(coQua, true, may) === null && cb(khongQua, false, may) === null);
    const nq = Q.canNhacQua || (() => 'thiếu');
    const THE = { loai: 'the', hang_id: 2, so_thang: 3 }, NAP = { loai: 'nap', ma_goi: 1 }, LY1 = { ma: 'TLB', so_luong: 1 };
    k('A4 canNhacQua: giỏ có thẻ / nạp / lẫn ly + thẻ + có quà → true', nq([THE], coQua, may) === true && nq([NAP], coQua, may) === true && nq([LY1, THE], coQua, may) === true);
    k('A4 canNhacQua: chỉ đồ uống → false; không quà → false; giỏ rỗng / hỏng → false', nq([LY1], coQua, may) === false && nq([THE], khongQua, may) === false && nq([], coQua, may) === false && nq(null, coQua, may) === false);
    // Bản 2 (chủ quán 05.12): PIN bắt buộc ở Ví / Thanh toán chỉ theo số dư KHÔNG kể quà; quà thiếu / hỏng → quà = 0 (giữ hành vi cũ)
    const sd = Q.soDuKhongQua || (() => 'thiếu');
    k('P1 soDuKhongQua: chỉ có quà (so_du_vi = quà) → 0', sd({ so_du_vi: 20000, qua_chao_mung: { so_tien: 20000, het_han: '2026-12-31T09:00:00' } }) === 0);
    k('P1 soDuKhongQua: quà + tiền nạp → phần nạp', sd({ so_du_vi: 120000, qua_chao_mung: { so_tien: 20000, het_han: '2026-12-31T09:00:00' } }) === 100000);
    const hongQ = [null, undefined, {}, { so_tien: '20000', het_han: '2026-12-31T09:00:00' }, { so_tien: 20000 }, { so_tien: 20000, het_han: '2026-12-31 09:00:00' }];
    k('P1 soDuKhongQua: quà null / thiếu / kiểu lạ → coi quà = 0 (= so_du_vi, như cũ)', hongQ.every((x) => sd({ so_du_vi: 20000, qua_chao_mung: x }) === 20000), JSON.stringify(hongQ.map((x) => sd({ so_du_vi: 20000, qua_chao_mung: x }))));
    k('P1 soDuKhongQua: so_du_vi thiếu → không > 0 (không mở bảng, như cũ)', !(sd({ qua_chao_mung: null }) > 0) && !(sd({}) > 0));
    const pb = doc('src/components/PinBatBuoc.jsx');
    k('P1 PinBatBuoc: nhánh Ví / Thanh toán dùng soDuKhongQua(k) > 0; nhánh sauNap GIỮ NGUYÊN coPin !== true', /import \{[^}]*soDuKhongQua[^}]*\} from '\.\.\/quaChaoMung\.js'/.test(pb) && pb.includes('(sauNap ? coPin !== true : coPin === false && soDuKhongQua(k) > 0)'));
    const ND0 = await nap('src/noiDung/nd.js');
    const cc = Q.chuCon || (() => '');
    k('A2 chuCon: "2 ngày 3 giờ" / "3 giờ" / "dưới 1 giờ"', cc({ ngay: 2, gio: 3 }) === '2 ngày 3 giờ' && cc({ ngay: 0, gio: 3 }) === '3 giờ' && cc({ ngay: 0, gio: 0 }) === 'dưới 1 giờ' && typeof ND0.nd === 'function');
    B.xoaLech();
  });

  await thu('A2', async () => {
    const V = await nap('src/viTien.js'), ND = await nap('src/noiDung/nd.js');
    const n = V.nhanLoaiVi;
    k('A2 nhanLoaiVi: qua_chao_mung → "Quà chào mừng", qua_het_han → "Quà chào mừng hết hạn"', ND.nd(n('qua_chao_mung')) === 'Quà chào mừng' && ND.nd(n('qua_het_han')) === 'Quà chào mừng hết hạn');
    k('A2 nhanLoaiVi: loại lạ khác → null (màn hiện ghi_chu)', n('loai_moi_x') === null && n('') === null);
    const vj = doc('src/pages/ViTien.jsx');
    k('A2 ViTien: số dư = so_du_vi NGUYÊN (không cộng / trừ tiền quà)', /dinhDangGia\(toi\.dl\.khach\.so_du_vi\)/.test(vj) && !/so_du_vi\s*[+-]|[+-]\s*\w*\.so_du_vi|soTien\s*\+|\+\s*\w*\.soTien/.test(vj));
    k("A2 ViTien: dòng quà theo quaBayGio + ndHien('hien.vi.quaChao'), gắn data-nd vt.qua.dong", /quaBayGio\(/.test(vj) && /ndHien\('hien\.vi\.quaChao'\)/.test(vj) && /vt\.qua\.dong/.test(vj));
    k('A2 Ví: nhắc "không dùng cho thẻ hạng, nạp tiền, gift card, gói trả trước"', /thẻ hạng, nạp tiền, gift card, gói trả trước/.test(ND.nd('vt.qua.nhac')) && /vt\.qua\.nhac/.test(vj));
    k('A2 chữ "còn": N ngày M giờ / M giờ / dưới 1 giờ', ND.nd('vt.qua.ngay', { ngay: 2, gio: 3 }) === '2 ngày 3 giờ' && ND.nd('vt.qua.gio', { gio: 3 }) === '3 giờ' && ND.nd('vt.qua.duoi') === 'dưới 1 giờ');
    k('A2 dòng quà: "Trong đó Quà chào mừng {so} — còn {con}"', ND.nd('vt.qua.dong', { so: '20.000đ', con: '2 ngày 3 giờ' }) === 'Trong đó Quà chào mừng 20.000đ — còn 2 ngày 3 giờ');
  });

  await thu('A3', async () => {
    const L = await nap('src/luuMay.js');
    k('A3 luuMay: KHOA_QUA_BAO = kh_qua_bao, docQuaBao / ghiQuaBao', L.KHOA_QUA_BAO === 'kh_qua_bao' && typeof L.docQuaBao === 'function' && typeof L.ghiQuaBao === 'function');
    if (typeof L.ghiQuaBao !== 'function') return;
    const kho = khoGia();
    k('A3 chưa ghi → chưa báo', L.docQuaBao(kho) === false);
    L.doiKhach('0909123456', kho); L.ghiQuaBao(kho);
    k('A3 ghi → đã báo ("1")', L.docQuaBao(kho) === true && kho.m.get('kh_qua_bao') === '1');
    L.doiKhach('0909123456', kho);
    k('A3 cùng khách mở lại / đăng nhập lại (401 rồi vào lại) → giữ cờ', L.docQuaBao(kho) === true);
    L.doiKhach('0911222333', kho);
    k('A3 khách KHÁC cùng máy → xoá cờ (được báo)', L.docQuaBao(kho) === false && !kho.m.has('kh_qua_bao'));
    L.ghiQuaBao(kho); L.xoaTatCa(kho);
    k('A3 bấm Đăng xuất → xoá cờ', !kho.m.has('kh_qua_bao'));
    const k2 = khoGia(); k2.setItem('kh_qua_bao', '1'); L.doiKhach('0909123456', k2);
    k('A3 cờ có mà chưa biết của ai (không kh_chu) → xoá (không phải khoá vãng lai)', !k2.m.has('kh_qua_bao'));
    let vo = false; try { L.ghiQuaBao(khoChan); vo = L.docQuaBao(khoChan) === false; } catch { vo = false; }
    k('A3 kho bị chặn: ghi không vỡ, đọc → false', vo);
    const app = doc('src/App.jsx');
    k('A3 App: <BangQuaChao san={daBiet} …> chỉ khi dangNhap (sau doiKhach) và không còn phải hỏi đồng ý (KH-SUA-THU-1 C1)', /\{dangNhap && khachToi && !chuaDongY && !hoiDY && <BangQuaChao san=\{daBiet\}/.test(app));
    const bq = doc('src/components/BangQuaChao.jsx');
    k('A3 BangQuaChao: quaCanBao(…, docQuaBao()), ghi ghiQuaBao, không hiện trong Chế độ sửa', /quaCanBao\([^)]*docQuaBao\(\)\)/.test(bq) && /ghiQuaBao\(\)/.test(bq) && /dangCheDoSua\(\)/.test(bq));
    k("A3 quaCanBao theo công tắc hien.vi.quaBao", /ndHien\('hien\.vi\.quaBao'\)/.test(doc('src/quaChaoMung.js')));
  });

  await thu('A4', async () => {
    const tt = doc('src/pages/ThanhToan.jsx');
    k('A4 ThanhToan: cách trả KHÔNG đổi', tt.includes("const cachTra = !dungVi ? 'qr' : duoc.vi ? 'vi' : duoc.viQr ? 'vi_qr' : 'qr';") && tt.includes('const dungVi = dungViCho(gio, congTac);'));
    k('A4 ThanhToan: nhắc tt.qua.nhac theo canNhacQua(gio, khách)', /tt\.qua\.nhac/.test(tt) && /canNhacQua\(gio, /.test(tt));
    const ND = await nap('src/noiDung/nd.js');
    k('A4 chữ nhắc Thanh toán nói đủ 4 thứ', /thẻ hạng, nạp tiền, gift card, gói trả trước/.test(ND.nd('tt.qua.nhac')));
  });

  await thu('A5', async () => {
    const { DANH_MUC } = await nap('src/noiDung/nd/index.js');
    const ND = await nap('src/noiDung/nd.js');
    const thieu = KHOA_MOI.filter((x) => !DANH_MUC.some((m) => m.khoa === x));
    k('A5 mọi khoá mới có trong danh mục', thieu.length === 0, thieu.join(', '));
    k('A5 kiemDanhMuc sạch', ND.kiemDanhMuc(DANH_MUC).length === 0, ND.kiemDanhMuc(DANH_MUC).slice(0, 3).join(' | '));
    k("A5 hien.vi.quaChao / hien.vi.quaBao là công tắc (battat, mặc định bật)", ['hien.vi.quaChao', 'hien.vi.quaBao'].every((x) => { const m = DANH_MUC.find((y) => y.khoa === x); return m && m.loai === 'battat' && m.macDinh === true; }));
    const { NHOM_THEO_TRANG } = await nap('src/noiDung/manNhom.js');
    const tatCa = new Set(Object.values(NHOM_THEO_TRANG).flat());
    const nhom = [...new Set(KHOA_MOI.map((x) => (DANH_MUC.find((m) => m.khoa === x) || {}).man).filter(Boolean))];
    k('A5 nhóm của mọi khoá mới gắn trong manNhom (tới được ở /admin › Chữ của màn này)', nhom.length > 0 && nhom.every((g) => tatCa.has(g)), nhom.filter((g) => !tatCa.has(g)).join(', '));
    k('A5 nhóm "Bảng Quà chào mừng" gắn ở trangchu + vi', (NHOM_THEO_TRANG.trangchu || []).includes('Bảng Quà chào mừng') && (NHOM_THEO_TRANG.vi || []).includes('Bảng Quà chào mừng'));
    const { CAN_TU_POS } = await nap('src/kiemKhop/canTuPos.js');
    const q = CAN_TU_POS.find((x) => x.ma === 'qua_chao_mung') || {};
    k('A5 canTuPos: GET /toi khach.qua_chao_mung.so_tien/het_han, co: true, VI-QUA-1', q.cua === 'GET /toi' && q.co === true && bang(q.truong, ['khach.qua_chao_mung.so_tien', 'khach.qua_chao_mung.het_han']) && q.viec_pos === 'VI-QUA-1');
    const tatCaChu = KHOA_MOI.map((x) => ND.nd(x)).join(' ');
    k('A6 không chữ "nợ" trong chữ mới', !/(^|[^\p{L}])nợ([^\p{L}]|$)/iu.test(tatCaChu));
  });

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await thu('Chromium', () => trinhDuyet(pw));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ───────────── Phần 2 ─────────────
// Đồng hồ ĐIỆN THOẠI 04.12 20:30 — bay_gio POS 02.12 09:00 (lệch 2 ngày 11 giờ 30 phút): theo POS quà còn 2 ngày 3 giờ 30 phút; theo máy đã hết.
const MAY = '2026-12-04T20:30:00+07:00';
const BAY0 = '2026-12-02T09:00:00';
const QUA = { so_tien: 20000, het_han: '2026-12-04T12:30:00' };
const VI_1 = [
  { ngay: '2026-12-02T08:00:00', loai: 'qua_het_han', so_tien: -5000, thuong: 0, ma_don: null, ghi_chu: 'Quà chào mừng hết hạn' },
  { ngay: '2026-12-01T10:00:00', loai: 'loai_moi_x', so_tien: 3000, thuong: 0, ma_don: null, ghi_chu: 'Ghi chú loại lạ POS' },
  { ngay: '2026-11-30T09:00:00', loai: 'qua_chao_mung', so_tien: 20000, thuong: 0, ma_don: null, ghi_chu: 'Quà chào mừng' },
];
const GOI = [{ ma: 1, ten: 'Gói 100K', tra: 100000, vao: 105000 }];
const LY = { ma: 'TLB', so_luong: 2, ghi_chu: '' };

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const goiApp = (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const cssTron = (f) => docTho(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const dauCss = [...docTho('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => 'src/' + m[1]);
  const conCss = fs.readdirSync(path.join(GOC, 'src/giaoDien')).filter((f) => f.endsWith('.css')).map((f) => 'src/giaoDien/' + f).filter((f) => !dauCss.includes(f));
  const css = dauCss.concat(conCss).map(cssTron).join('\n');
  const HTML = docTho('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const { DANH_MUC } = await nap('src/noiDung/nd/index.js');
  const KHOA_ND = new Set(DANH_MUC.map((m) => m.khoa));
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const URL0 = 'http://kh.test';
  const anhDir = process.env.LUU_ANH_DIR || '';
  const rong = Number(process.env.RONG_MAN) || 390;
  const ndThieu = new Set();
  const { dauVet } = await nap('src/luuMay.js');

  async function may(ten, S0, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    const S = { sdt: '0909123456', vi: 180600, qua: QUA, bay: BAY0, gio: [LY], luu: {}, goi: [], loiTrang: [], ...S0 };
    await ctx.addInitScript(({ gio, luu, chu0 }) => {
      if (location.protocol !== 'http:' || sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-04');
      localStorage.setItem('kh_token', 'tok-A'); localStorage.setItem('kh_chu', chu0);
      localStorage.setItem('kh_gio', JSON.stringify(gio));
      for (const [kh, v] of Object.entries(luu)) localStorage.setItem(kh, v);
    }, { gio: S.gio, luu: S.luu, chu0: dauVet(S.sdt) });
    await ctx.route(`${URL0}/**`, async (r) => {
      const req = r.request(), u = new URL(req.url()), p = u.pathname, pt = req.method();
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const duong = p.slice('/api/kh'.length), auth = req.headers().authorization || '';
      let than = null; try { than = JSON.parse(req.postData()); } catch { /* không thân */ }
      S.goi.push({ pt, duong });
      if (duong === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (duong === '/hang') return json(200, { success: true, data: [{ id: 2, ten: 'Vàng', phan_tram: 3, phan_tram_nhom_dac_biet: 4, chi_cap: false, goi: [{ so_thang: 3, gia: 295000 }], thu_bac: 2, gia_the: 100000, thu_tu: 2, quyen_loi: [] }] });
      if (duong === '/gio-hoat-dong') return json(200, { success: true, bay_gio: S.bay, dang_mo: true, nhan_don: true, hom_nay: { mo: '07:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
      if (duong === '/menu') return json(200, { success: true, data: [{ ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà', gia: 30000, con_hang: true, gia_hang: [] }] });
      if (duong === '/chuong-trinh' || duong === '/quang-cao') return json(200, { success: true, bay_gio: S.bay, data: [] });
      if (duong === '/goi-nap') return json(200, { success: true, data: GOI });
      if (duong === '/giao/cai-dat') return json(200, { success: true, mo: false });
      if (!/tok-A/.test(auth)) return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
      if (duong === '/toi') return json(200, { success: true, khach: { sdt: S.sdt, ten: 'Linh', xung_ho: 'chi', dia_chi: null, qr: 'QR', hang: null, so_du_vi: S.vi, qua_chao_mung: S.qua, co_pin: S.coPin ?? true } });
      if (duong === '/diem') return json(200, { success: true, points: 0, history: [] });
      if (duong === '/voucher') return json(200, { success: true, data: [], ma_khach_moi: [] });
      if (duong === '/gia-han') return json(200, { success: true, token: 'tok-A', het_han: '2027-01-04T08:00:00' });
      if (duong === '/vi') return json(200, { success: true, trang: 1, con_nua: false, qua_chao_mung: S.qua, data: VI_1 });
      if (duong === '/gio/bao-gia') {
        const nap = than.mon.find((m) => m.loai === 'nap');
        const tong = nap ? 100000 : 60000;
        return json(200, { success: true, dong: [], tam_tinh: tong, giam: [], phi_giao: 0, tong, ma_giam_loi: null, voucher_loi: [] });
      }
      if (duong === '/don' && pt === 'GET') return json(200, { success: true, trang: 1, con_nua: false, data: [] });
      return json(500, { error: 'chưa giả', code: 'LOI_MAY_CHU' });
    });
    const t = await ctx.newPage(); t.on('pageerror', (e) => S.loiTrang.push(e.message)); t.setDefaultTimeout(6000);
    await t.clock.install({ time: new Date(MAY) }); await t.clock.resume();
    try { await chay(t, S); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, S.loiTrang.length === 0, S.loiTrang[0]);
    await ctx.close();
  }
  const mo = async (t, duong) => { await t.goto(URL0 + duong); await t.waitForSelector('.phone'); };
  const chu = (t, sel) => t.locator(sel).first().innerText().catch(() => '');
  const co = async (t, sel) => (await t.locator(sel).count()) > 0;
  const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await t.waitForTimeout(40); } return false; };
  const doiChu = (t, sel, mau, ms) => doi(t, async () => mau.test(await chu(t, sel)), ms);
  const duongDan = (t) => new URL(t.url()).pathname + new URL(t.url()).search;
  const chup = async (t, ten) => { if (anhDir) await t.screenshot({ path: path.join(anhDir, `${ten}${rong === 390 ? '' : '_' + rong}.png`) }); };
  const gomNd = async (t) => { for (const kh of await t.evaluate(() => [...document.querySelectorAll('[data-nd]')].map((e) => e.getAttribute('data-nd')))) if (!KHOA_ND.has(kh)) ndThieu.add(kh); };
  const coBang = (t) => co(t, '.bang-noi .bqc');
  const khongNo = async (t) => !/(^|[^\p{L}])nợ([^\p{L}]|$)/iu.test(await t.evaluate(() => document.body.innerText));
  const DA_BAO = { kh_qua_bao: '1' };

  const CA = [];
  const them = (ten, S0, f) => CA.push(() => may(ten, S0, f));

  them('K1 Ví có quà', { luu: DA_BAO }, async (t) => {
    await mo(t, '/uudai/vi'); await doiChu(t, '#wallet .vt-hero', /180\.600đ/);
    const ok = await doiChu(t, '#wallet .vt-hero', /Trong đó Quà chào mừng 20\.000đ — còn 2 ngày 3 giờ/);
    k('A2 dòng "Trong đó Quà chào mừng 20.000đ — còn 2 ngày 3 giờ" (đếm theo bay_gio POS, đồng hồ máy đã quá hạn)', ok, await chu(t, '#wallet .vt-hero'));
    k('A2 ô số dư = so_du_vi NGUYÊN 180.600đ (không cộng thành 200.600đ)', (await chu(t, '#wallet .vt-hero .amt')) === '180.600đ' && !/200\.600/.test(await chu(t, '#wallet')), await chu(t, '#wallet .vt-hero .amt'));
    k('A5 dòng quà gắn data-nd vt.qua.dong', await co(t, '#wallet [data-nd="vt.qua.dong"]'));
    k('A2 nhắc "không dùng cho thẻ hạng, nạp tiền, gift card, gói trả trước"', /thẻ hạng, nạp tiền, gift card, gói trả trước/.test(await chu(t, '#wallet [data-nd="vt.qua.nhac"]')));
    await doi(t, async () => (await t.locator('#wallet .tx-item').count()) === 3);
    const dong = await t.evaluate(() => [...document.querySelectorAll('#wallet .tx-item')].map((e) => ({ t: e.querySelector('.t')?.textContent, so: e.querySelector('.amt')?.textContent, ra: !!e.querySelector('.vt-ic.ra') })));
    k('A2 lịch sử: "Quà chào mừng hết hạn" (−), loại lạ = ghi_chu POS, "Quà chào mừng" (+)', bang(dong.map((x) => x.t), ['Quà chào mừng hết hạn', 'Ghi chú loại lạ POS', 'Quà chào mừng']), JSON.stringify(dong));
    k('A2 lịch sử: số có dấu; dòng hết hạn là dòng ra', bang(dong.map((x) => x.so), ['−5.000đ', '+3.000đ', '+20.000đ']) && dong[0].ra && !dong[2].ra, JSON.stringify(dong));
    await t.waitForTimeout(400);
    k('A3 đã báo (kh_qua_bao) → KHÔNG bảng báo', !(await coBang(t)));
    k('A6 không chữ "nợ"', await khongNo(t));
    await chup(t, 'vi_co_qua');
    await gomNd(t);
  });

  them('K1 sắp hết hạn', { luu: DA_BAO, bay: '2026-12-04T11:50:00' }, async (t, S) => {
    await mo(t, '/uudai/vi'); await doiChu(t, '#wallet .vt-hero', /180\.600đ/);
    k('A2 còn 40 phút → "còn dưới 1 giờ"', await doiChu(t, '#wallet .vt-hero', /Trong đó Quà chào mừng 20\.000đ — còn dưới 1 giờ/), await chu(t, '#wallet .vt-hero'));
    S.bay = '2026-12-04T12:32:00'; // POS thật cũng trôi: App hỏi lại /gio-hoat-dong sau khi đồng hồ nhảy thì nhận giờ mới, không phải giờ cũ
    await t.clock.fastForward('42:00');
    k('A2 qua mốc het_han (đồng hồ trôi 42 phút) → dòng TỰ ẩn', await doi(t, async () => !(await co(t, '#wallet [data-nd="vt.qua.dong"]')), 4000));
    k('A2 hết hạn: App KHÔNG tự trừ số dư (vẫn 180.600đ)', (await chu(t, '#wallet .vt-hero .amt')) === '180.600đ', await chu(t, '#wallet .vt-hero .amt'));
  });

  them('K1 quá hạn đúng mốc', { bay: QUA.het_han }, async (t) => {
    await mo(t, '/uudai/vi'); await doiChu(t, '#wallet .vt-hero', /180\.600đ/);
    await t.waitForTimeout(800);
    k('A2 het_han = bay_gio → không dòng quà, không nhắc', !(await co(t, '#wallet [data-nd="vt.qua.dong"]')) && !(await co(t, '#wallet [data-nd="vt.qua.nhac"]')));
    k('A2 số dư giữ nguyên 180.600đ (không tự trừ 20.000đ)', (await chu(t, '#wallet .vt-hero .amt')) === '180.600đ', await chu(t, '#wallet .vt-hero .amt'));
    k('A3 quà đã hết → KHÔNG bảng báo, không ghi cờ', !(await coBang(t)) && (await t.evaluate(() => localStorage.getItem('kh_qua_bao'))) === null);
  });

  them('K1 không quà', { qua: null }, async (t) => {
    await mo(t, '/uudai/vi'); await doiChu(t, '#wallet .vt-hero', /180\.600đ/);
    await t.waitForTimeout(800);
    k('A6 qua_chao_mung null → không dòng quà, không nhắc, không số bịa', !(await co(t, '#wallet [data-nd="vt.qua.dong"]')) && !(await co(t, '#wallet [data-nd="vt.qua.nhac"]')) && !/Quà chào mừng 20/.test(await chu(t, '#wallet')));
    k('A3 qua null → KHÔNG bảng báo', !(await coBang(t)) && (await t.evaluate(() => localStorage.getItem('kh_qua_bao'))) === null);
    await chup(t, 'vi_het_qua');
  });

  them('K1 trường hỏng', { luu: DA_BAO, qua: { so_tien: '20000', het_han: '2026-12-04 12:30:00' } }, async (t) => {
    await mo(t, '/uudai/vi'); await doiChu(t, '#wallet .vt-hero', /180\.600đ/);
    await t.waitForTimeout(800);
    k('A6 qua_chao_mung hỏng → ẩn dòng', !(await co(t, '#wallet [data-nd="vt.qua.dong"]')));
  });

  them('K1 bảng báo lần đầu, nhiều khách một máy', {}, async (t, S) => {
    await mo(t, '/trangchu');
    k('A3 lần đầu có quà → bảng báo hiện', await doi(t, () => coBang(t)));
    k('A3 bảng: "Bạn được tặng Quà chào mừng 20.000đ", "dùng được trong 2 ngày 3 giờ" (cùng chữ với Ví)', /Bạn được tặng Quà chào mừng 20\.000đ/.test(await chu(t, '.bang-noi:has(.bqc)')) && /dùng được trong 2 ngày 3 giờ/.test(await chu(t, '.bang-noi:has(.bqc)')), await chu(t, '.bang-noi:has(.bqc)'));
    k('A3 cờ kh_qua_bao ghi ngay khi bảng hiện', (await t.evaluate(() => localStorage.getItem('kh_qua_bao'))) === '1');
    k('A6 bảng không chữ "nợ"', await khongNo(t));
    await chup(t, 'bang_qua');
    await gomNd(t);
    await t.locator('.bang-noi .bqc [data-nd="vt.qua.bang.sau"]').click();
    k('A3 "Để sau" → đóng', await doi(t, async () => !(await coBang(t))));
    await t.reload(); await t.waitForSelector('.phone'); await t.waitForTimeout(1200);
    k('A3 tải lại → KHÔNG hiện lại', !(await coBang(t)));
    await mo(t, '/uudai'); await t.waitForTimeout(800);
    k('A3 sang màn khác → KHÔNG hiện lại', !(await coBang(t)));
    S.sdt = '0911222333'; // khách KHÁC đăng nhập trên cùng máy (kh_chu cũ là khách trước)
    await mo(t, '/trangchu');
    k('A3 khách khác cùng máy → được báo', await doi(t, () => coBang(t)));
    await t.locator('.bang-noi .bqc [data-nd="vt.qua.bang.xem"]').click();
    k('A3 "Xem ví" → /uudai/vi, bảng đóng', (await doi(t, async () => duongDan(t) === '/uudai/vi')) && !(await coBang(t)), duongDan(t));
  });

  them('K1 Thanh toán nạp có quà', { luu: DA_BAO }, async (t) => {
    await mo(t, '/uudai/vi/nap?goi=1');
    const ok = await doi(t, () => co(t, '#checkout [data-nd="tt.qua.nhac"]'));
    k('A4 đơn nạp + có quà → nhắc "không dùng cho thẻ hạng, nạp tiền, gift card, gói trả trước"', ok && /thẻ hạng, nạp tiền, gift card, gói trả trước/.test(await chu(t, '#checkout [data-nd="tt.qua.nhac"]')));
    k('A4 cách trả không đổi: nút "Quét QR · 100.000đ"', await doiChu(t, '#checkout .nut-dat', /Quét QR · 100\.000đ/), await chu(t, '#checkout .nut-dat'));
    await chup(t, 'tt_nap_qua');
    await gomNd(t);
    await mo(t, '/thanhtoan'); await doiChu(t, '#checkout .nut-dat', /60\.000đ/);
    await t.waitForTimeout(400);
    k('A4 đơn đồ uống (không thẻ / nạp) + có quà → KHÔNG nhắc', !(await co(t, '#checkout [data-nd="tt.qua.nhac"]')));
  });

  // Giỏ đã lưu không giữ dòng thẻ (gio.docGio — KH-THE-2), thẻ chỉ mua qua Thanh toán thẻ; giỏ lẫn thẻ được canNhacQua (Phần 1) kiểm.
  them('K1 Thanh toán thẻ, có quà', { luu: DA_BAO }, async (t) => {
    await mo(t, '/uudai/hang/thanhtoan?h=2&thang=3');
    k('A4 Thanh toán thẻ + có quà → nhắc', await doi(t, () => co(t, '#checkout [data-nd="tt.qua.nhac"]')), await chu(t, '#checkout'));
  });

  them('K1 Thanh toán nạp không quà', { qua: null }, async (t) => {
    await mo(t, '/uudai/vi/nap?goi=1'); await doiChu(t, '#checkout .nut-dat', /100\.000đ/);
    await t.waitForTimeout(400);
    k('A4 đơn nạp + KHÔNG quà → không nhắc', !(await co(t, '#checkout [data-nd="tt.qua.nhac"]')));
  });

  // Bản 2: chưa có PIN — chỉ có quà → KHÔNG bắt PIN; quà + tiền nạp → bắt như cũ; không quà → như cũ (KH-MK-1)
  for (const [ten, S0, mo1] of [['P1 chỉ có quà', { vi: 20000 }, false], ['P1 quà + tiền nạp', { vi: 120000 }, true], ['P1 không quà', { vi: 120000, qua: null }, true]]) {
    them(ten, { luu: DA_BAO, coPin: false, ...S0 }, async (t) => {
      await mo(t, '/uudai/vi'); await doiChu(t, '#wallet .vt-hero', /\d+\.000đ/);
      const coBangPin = mo1 ? await doi(t, () => co(t, '.pin-sheet')) : (await t.waitForTimeout(900), await co(t, '.pin-sheet'));
      k(`P1 [${ten}] Ví, chưa có PIN → ${mo1 ? 'MỞ' : 'KHÔNG mở'} bảng PIN bắt buộc`, coBangPin === mo1);
      if (ten === 'P1 chỉ có quà') await chup(t, 'vi_chi_qua_khong_pin');
    });
  }

  const chay = async (ds, n) => { for (let i = 0; i < ds.length; i += n) await Promise.all(ds.slice(i, i + n).map((f) => f())); };
  await chay(CA, 4);
  k('A5 mọi data-nd trên các màn có trong danh mục nội dung', ndThieu.size === 0, [...ndThieu].join(', '));
  await trinh.close();
}
