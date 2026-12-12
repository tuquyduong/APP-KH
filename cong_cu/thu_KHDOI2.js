#!/usr/bin/env node
// THỬ KH-DOI-2 — đổi điểm lấy quà theo cửa THẬT của POS (hợp đồng v31 DOI-DIEM-1): GET /qua, POST /qua/:id/doi { ma_bam } KHÔNG PIN, GET /qua-da-doi.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần + đọc nguồn · Phần 2: App thật trong Chromium, POS giả dựng TỪ hợp đồng v31
// (không có Playwright / KHONG_TRINH_DUYET=1 → in "BỎ QUA", không tính ca). Chạy: node cong_cu/thu_KHDOI2.js → dòng cuối "n đạt · m hỏng".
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

// Kho quà POS giả (GET /qua v31 — rẻ trước). Cố ý: quà 2 cần 1.800 điểm (> 1.250) mà POS nói du_diem TRUE; quà 4 cần 300 (< 1.250) mà POS nói FALSE → App phải theo POS.
const Q = (id, ten, loai, diem, du_diem, them = {}) => ({ id, ten, loai, diem, du_diem, con: loai === 'voucher' ? null : 4, mo_ta: null, doi_o: loai === 'voucher' ? 'app' : 'quay', ...them });
const KHO = [
  Q(1, 'Voucher giảm 20.000đ', 'voucher', 500, true, { mo_ta: 'Giảm 20.000đ cho đơn từ 50.000đ · dùng trong 30 ngày' }),
  Q(2, 'Voucher giảm 10%', 'voucher', 1800, true, { mo_ta: 'Giảm 10% tối đa 30.000đ · dùng trong 30 ngày' }),
  Q(3, 'Tặng 1 ly Cà phê Muối', 'hien_vat', 1200, true),
  Q(4, 'Miễn phí giao hàng', 'voucher', 300, false, { mo_ta: 'Miễn phí giao Ahamove · dùng trong 30 ngày' }),
  Q(5, 'Túi tote Tứ Quý Đường', 'hien_vat', 2500, false, { con: 2 }),
];
const R = (id, ten, loai, ma, trang_thai, them = {}) => ({ id, ten, loai, diem: 1200, ma, het_han: '2026-12-11', tao_luc: '2026-11-27T09:00:00', nhan_luc: null, hoan_luc: null, trang_thai, ...them });
const DA_DOI = [
  R(11, 'Tặng 1 ly Cà phê Muối', 'hien_vat', 'PQ7K2QX9', 'cho_nhan'),
  R(12, 'Voucher giảm 20.000đ', 'voucher', 'DD5ABC', 'chua_dung', { diem: 500, het_han: '2026-12-27' }),
  R(13, 'Hộp trà Lục Bảo', 'hien_vat', 'PQ3TRA', 'da_nhan', { nhan_luc: '2026-11-20T15:00:00' }),
  R(14, 'Voucher giảm 10%', 'voucher', 'DD1XYZ', 'da_dung'),
  R(15, 'Túi tote Tứ Quý Đường', 'hien_vat', 'PQ4TUI', 'hoan_diem', { het_han: '2026-11-10', hoan_luc: '2026-11-11T00:00:00' }),
];

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn');
  let D = {};
  try { D = await nap('src/doiQua.js'); } catch (e) { k('nạp src/doiQua.js', false, String(e.message).split('\n')[0]); }

  await thu('A2 docKhoQua', async () => {
    const f = D.docKhoQua || (() => ({}));
    const r = f({ diem: 1250, data: KHO }) || {};
    const ds = r.ds || [];
    k('A2 docKhoQua → { diem (của POS), ds } đủ 5 quà, ĐÚNG thứ tự POS', r.diem === 1250 && bang(ds.map((q) => q.id), [1, 2, 3, 4, 5]), JSON.stringify(r).slice(0, 200));
    k('A2 nút theo POS: voucher du_diem true → doi (kể cả điểm < quà) · hiện vật → quay · du_diem false → thieu (kể cả điểm > quà)',
      bang(ds.map((q) => q.nut), ['doi', 'doi', 'quay', 'thieu', 'thieu']), JSON.stringify(ds.map((q) => q.nut)));
    k('A2 trường đọc: ten, loai, diem, moTa NGUYÊN chữ POS, con (null với voucher)', ds[0] && ds[0].ten === KHO[0].ten && ds[0].loai === 'voucher' && ds[0].diem === 500
      && ds[0].moTa === KHO[0].mo_ta && ds[0].con === null && ds[2].con === 4 && ds[2].moTa === '');
    k('A2 App KHÔNG tự so điểm: không có diem ở thân / điểm 0 vẫn theo du_diem', (f({ diem: 0, data: [KHO[1]] }).ds[0] || {}).nut === 'doi' && (f({ diem: 99999, data: [KHO[3]] }).ds[0] || {}).nut === 'thieu');
    k('A2 du_diem thiếu / không phải boolean → thieu (không cho đổi khi POS chưa nói đủ)', ['__x', 'true', 1, null].every((v) => (f({ diem: 9999, data: [{ ...KHO[0], du_diem: v === '__x' ? undefined : v }] }).ds[0] || {}).nut === 'thieu'));
    k('A2 doi_o "quay" ở voucher → quay (không nút đổi)', (f({ data: [{ ...KHO[0], doi_o: 'quay' }] }).ds[0] || {}).nut === 'quay');
    const hongDs = f({ diem: 1, data: [null, 'x', { ...KHO[0], id: null }, { ...KHO[0], id: '' }, { ...KHO[0], ten: '  ' }, { ...KHO[0], loai: 'the' }, { ...KHO[0], diem: 0 }, { ...KHO[0], diem: 1.5 }, { ...KHO[0], diem: '500' }, { ...KHO[1], la: 'trường lạ' }] }).ds || [];
    k('A2 thiếu trường bắt buộc (id, ten, loai, diem nguyên dương) → bỏ; trường lạ bỏ qua', bang(hongDs.map((q) => q.id), [2]) && !('la' in (hongDs[0] || {})), JSON.stringify(hongDs));
    k('A2 diem POS không phải số nguyên → null (không số bịa); data hỏng → ds []', f({ diem: '1250', data: [] }).diem === null && bang(f(null).ds, []) && bang(f({ data: 'x' }).ds, []));
  });

  await thu('A2 docKetQuaDoi', async () => {
    const f = D.docKetQuaDoi || (() => 'x');
    const v = f({ success: true, data: { ma: 'DD7K2Q', loai: 'voucher', ten: 'Voucher giảm 20.000đ', het_han: '2027-01-03', diem_da_tru: 500, diem_con: 760, la: 1 } });
    k('A2 trả lời POST → { ma, ten, hetHan, diemDaTru, diemCon } (số POS, không tự tính)', v && v.ma === 'DD7K2Q' && v.ten === 'Voucher giảm 20.000đ' && v.hetHan === '2027-01-03' && v.diemDaTru === 500 && v.diemCon === 760 && !('la' in v), JSON.stringify(v));
    k('A2 thiếu / sai → null ("chưa rõ" → gửi lại CÙNG ma_bam): ma rỗng, diem_con chuỗi, diem_da_tru thiếu, không data, null',
      [{ data: { ma: '', diem_con: 1, diem_da_tru: 1 } }, { data: { ma: 'A', diem_con: '1', diem_da_tru: 1 } }, { data: { ma: 'A', diem_con: 1 } }, { ma: 'A', diem_con: 1, diem_da_tru: 1 }, null, 'x'].every((x) => f(x) === null));
  });

  await thu('A2 docQuaDaDoi', async () => {
    const f = D.docQuaDaDoi || (() => []);
    const ds = f({ data: DA_DOI });
    k('A2 đủ 5 dòng ĐÚNG thứ tự POS (mới trước) + trạng thái', bang(ds.map((p) => p.trangThai), ['cho_nhan', 'chua_dung', 'da_nhan', 'da_dung', 'hoan_diem']), JSON.stringify(ds.map((p) => p.trangThai)));
    k('A2 trường: ma, ten, loai, diem, hetHan, nhanLuc', ds[0] && ds[0].ma === 'PQ7K2QX9' && ds[1].loai === 'voucher' && ds[1].diem === 500 && ds[1].hetHan === '2026-12-27' && ds[2].nhanLuc === '2026-11-20T15:00:00');
    const hongDs = f({ data: [null, { ...DA_DOI[0], ma: '' }, { ...DA_DOI[0], ten: '' }, { ...DA_DOI[0], trang_thai: 'het_han' }, { ...DA_DOI[0], loai: 'x' }, { ...DA_DOI[4], diem: 'x', qr: 'QR' }] });
    k('A2 thiếu trường bắt buộc / trạng thái lạ → bỏ; số hỏng → null; trường lạ (qr) bỏ qua', hongDs.length === 1 && hongDs[0].diem === null && !('qr' in hongDs[0]), JSON.stringify(hongDs));
    k('A2 data không phải mảng → []', bang(f(null), []) && bang(f({ data: {} }), []));
  });

  await thu('A1 api', async () => {
    const api = doc('src/api.js');
    k("A1 layKhoQua → GET /qua; layQuaDaDoi → GET /qua-da-doi", /export const layKhoQua = \(\) => goi\('GET', '\/qua'\)/.test(api) && /export const layQuaDaDoi = \(\) => goi\('GET', '\/qua-da-doi'\)/.test(api));
    k('A1 doiDiemApp(id, maBam) → POST /qua/<id>/doi, thân CHỈ { ma_bam }, giờ chờ như POST /don',
      /export const doiDiemApp = \(id, maBam\) => goi\('POST', `\/qua\/\$\{encodeURIComponent\(id\)\}\/doi`, \{ ma_bam: maBam \}, MS_CHO_DAT_DON\)/.test(api));
    k('A1 bỏ 3 cửa hẹn cũ + CUA_401_GIU_PHIEN (v31 cả 3 cửa có token → 401 thoát phiên như mọi cửa khách)', !/kho-qua|qua-cua-toi|doi-diem|CUA_401_GIU_PHIEN|layQuaCuaToi/.test(api));
    k('A1 không thêm lối fetch ngoài api.js', ['src/doiQua.js', 'src/pages/DoiQua.jsx', 'src/pages/QuaCuaToi.jsx', 'src/pages/PhieuQua.jsx'].every((f) => docTho(f) && !/\bfetch\(/.test(doc(f))));
    const dq = doc('src/pages/DoiQua.jsx');
    k('A3 DoiQua: KHÔNG PIN, KHÔNG khoa_gui; ma_bam từ taoKhoaGui; vẫn guiDonAnToan + khoaGui (chặn bấm đôi)', !/PinSheet|pin|khoa_gui|ChoRo/.test(dq) && /taoKhoaGui\(\)/.test(dq) && /guiDonAnToan\(/.test(dq) && /khoaGui\(/.test(dq) && !/localStorage|sessionStorage/.test(dq));
    k("A3 DA_DOI_ROI được bắt ở bộ bọc gửi (coi như đã đổi), không lan thành lỗi", /'DA_DOI_ROI'/.test(dq));
    const ph = doc('src/pages/PhieuQua.jsx') + doc('src/pages/QuaCuaToi.jsx');
    k('A4 Quà đã đổi / Phiếu quà không vẽ QR (không VeQR), đọc cuaQuaDaDoi', !/VeQR|qrcode/.test(ph) && /cuaQuaDaDoi/.test(ph));
    const app = doc('src/App.jsx'), kk = doc('src/pages/KiemKhop.jsx');
    k('A6(1) App.jsx không còn xoaChoRo (khoá "chưa rõ" đã bỏ); doiQua.js không còn hàm đó', !/xoaChoRo/.test(app) && !/xoaChoRo/.test(doc('src/doiQua.js')));
    k('A3 App truyền moQR cho DoiQua ("Đổi tại quầy" đi /mathanhvien thật — Back đóng được); DoiQua không tự vẽ ManQR', /<DoiQua [^\n]*moQR=\{moQR\} \/>/.test(app) && !/ManQR/.test(dq));
    k("A7 /admin/kiemkhop có hàm gọi 'GET /qua': layKhoQua, 'GET /qua-da-doi': layQuaDaDoi", kk.includes("'GET /qua': layKhoQua") && kk.includes("'GET /qua-da-doi': layQuaDaDoi"));
  });

  await thu('A5 kho dữ liệu khách', async () => {
    const K = await nap('src/duLieuKhach.js');
    k('A5 cuaQuaDaDoi có, KHÔNG trong CUA_KHACH (làm mới ngầm không gọi khi công tắc tắt); bỏ cuaQuaToi / gopPhieuQua / khachDangGiu', !!K.cuaQuaDaDoi && !K.CUA_KHACH.includes(K.cuaQuaDaDoi) && !K.cuaQuaToi && !K.gopPhieuQua && !K.khachDangGiu);
    if (K.cuaQuaDaDoi) { K.cuaQuaDaDoi.kho.dat({ dl: { data: [] }, luc: 1, loi: '' }); K.xoaKhoKhach(); }
    k('A5 xoaKhoKhach (đăng xuất / đổi khách) xoá cả cuaQuaDaDoi', !!K.cuaQuaDaDoi && K.cuaQuaDaDoi.kho.lay().dl === null);
    const dq = doc('src/pages/DoiQua.jsx');
    k('A5 đổi xong / đã đổi rồi → layMoi cuaDiem, cuaVoucher, cuaQuaDaDoi', /\[cuaDiem, cuaVoucher, cuaQuaDaDoi\]\.forEach\(\(c\) => c\.layMoi\(\)\)/.test(dq));
  });

  await thu('A7 canTuPos', async () => {
    const { CAN_TU_POS } = await nap('src/kiemKhop/canTuPos.js');
    const m = (cua) => CAN_TU_POS.find((x) => x.cua === cua) || {};
    k('A7 3 cửa thật co:true, token true: GET /qua, POST /qua/:id/doi, GET /qua-da-doi; không còn tên cũ',
      ['GET /qua', 'POST /qua/:id/doi', 'GET /qua-da-doi'].every((c) => m(c).co === true && m(c).token === true) && !CAN_TU_POS.some((x) => /kho-qua|doi-diem|qua-cua-toi/.test(x.cua)));
    k('A7 trường theo v31', bang(m('GET /qua').truong, ['diem', 'data[].id', 'data[].ten', 'data[].loai', 'data[].diem', 'data[].du_diem', 'data[].con', 'data[].mo_ta', 'data[].doi_o'])
      && bang(m('GET /qua-da-doi').truong, ['data[].id', 'data[].ten', 'data[].loai', 'data[].diem', 'data[].ma', 'data[].het_han', 'data[].trang_thai']) && bang(m('POST /qua/:id/doi').truong, []));
  });

  await thu('A8 danh mục', async () => {
    const ND = await nap('src/noiDung/nd.js'), IDX = await nap('src/noiDung/nd/index.js'), MN = await nap('src/noiDung/manNhom.js');
    const DQ = (await nap('src/noiDung/nd/doiQua.js')).DOI_QUA;
    const tat = IDX.DANH_MUC.find((x) => x.khoa === 'hien.dq');
    k('A8 công tắc hien.dq macDinh TRUE (KH-DQ-LOI 12.12 — trước: giữ FALSE tới khi chủ quán bật)', !!tat && tat.loai === 'battat' && tat.macDinh === true && ND.ndHien('hien.dq') === true);
    k('A8 kiemDanhMuc sạch', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' · '));
    const can = ['dq.chip', 'dq.nut.quay', 'dq.nut.chuaDu', 'dq.hop.hoi', 'dq.hop.co', 'dq.hop.doi', 'dq.hop.huy', 'dq.xong.daRoi', 'dq.tt.cho_nhan', 'dq.tt.da_nhan', 'dq.tt.chua_dung', 'dq.tt.da_dung', 'dq.tt.hoan_diem',
      'dq.qt.huongDan', 'dq.qt.hoanDiem', 'dq.loi.KHONG_DU_DIEM', 'dq.loi.QUA_KHONG_CO', 'dq.loi.QUA_DOI_O_QUAY', 'dq.loi.HET_QUA'];
    const coKhoa = new Set(DQ.map((x) => x.khoa));
    k('A8 chữ mới là mục danh mục nd/doiQua.js', can.every((x) => coKhoa.has(x)), can.filter((x) => !coKhoa.has(x)).join(', '));
    k('A8 bỏ chữ PIN / hết lượt / "Cần thêm" / nhắc hạn của hợp đồng hẹn cũ', !['dq.pin.t', 'dq.pin.tru', 'dq.pin.con', 'dq.datPin', 'dq.nut.luot', 'dq.nut.het', 'dq.nut.thieu', 'dq.nhac', 'dq.qt.sapHet'].some((x) => coKhoa.has(x)));
    k('A8 chữ "Chờ nhận", "Đã hoàn điểm", "Quà tại quầy", "Đổi tại quầy", lỗi đổi tại quầy đúng phiếu', ND.nd('dq.tt.cho_nhan') === 'Chờ nhận' && ND.nd('dq.tt.hoan_diem') === 'Đã hoàn điểm'
      && ND.nd('dq.chip') === 'Quà tại quầy' && ND.nd('dq.nut.quay') === 'Đổi tại quầy' && ND.nd('dq.loi.QUA_DOI_O_QUAY') === 'Quà này đổi tại quầy' && /quá hạn/i.test(ND.nd('dq.qt.hoanDiem')));
    const nhom = new Set([...MN.NHOM_THEO_TRANG.doiqua, ...MN.NHOM_THEO_TRANG.quatoi, ...MN.NHOM_THEO_TRANG.phieuqua, ...MN.NHOM_THEO_TRANG.uudai]);
    k('A8 mọi mục đổi quà TỚI ĐƯỢC ở /admin (man thuộc nhóm của 3 tuyến / Ưu đãi)', DQ.every((x) => nhom.has(x.man)), DQ.filter((x) => !nhom.has(x.man)).map((x) => x.khoa).join(', '));
    const tatCa = DQ.map((x) => `${x.ten} ${x.macDinh || ''}`).join(' ') + doc('src/pages/DoiQua.jsx') + doc('src/pages/QuaCuaToi.jsx') + doc('src/pages/PhieuQua.jsx');
    k('A9 không chữ "nợ"', !/(^|[^\p{L}])nợ([^\p{L}]|$)/iu.test(tatCa));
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
const BAT = JSON.stringify({ so_ban: 7, gia_tri: { 'hien.dq': true } });
const SDT_A = '0909123456';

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
  const ndThieu = new Set();
  const chu0 = (await nap('src/luuMay.js')).dauVet(SDT_A);

  // POS giả theo v31. S.kich: hàng đợi cách xử lý POST lần lượt — { mat } mất mạng TRƯỚC khi POS nhận; { xongRoiMat } POS ĐÃ trừ rồi mất trả lời; { cham } trả chậm; { st, o } trả lỗi.
  async function may(ten, S0, chay, { trang = 1 } = {}) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-04T10:30:00+07:00') }); await ctx.clock.resume();
    const AI = { 'tok-A': SDT_A, 'tok-A2': SDT_A, 'tok-B': '0909999999' }; // tok-A2 = token MỚI của CÙNG khách A (gia hạn / đổi mật khẩu)
    const S = { kho: KHO.map((q) => ({ ...q })), daDoi: [...DA_DOI], diem: 1250, vc: [], kich: [], goi: [], post: [], daBam: new Set(), tru: 0, loiTrang: [], nd: BAT, token: 'tok-A', ...S0 };
    await ctx.addInitScript(({ chu0, nd, token }) => {
      if (location.protocol !== 'http:' || sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-04');
      if (token) { localStorage.setItem('kh_token', token); localStorage.setItem('kh_chu', chu0); }
      if (nd) localStorage.setItem('kh_nd_ban', nd);
    }, { chu0, nd: S.nd, token: S.token });
    await ctx.route(`${URL0}/**`, async (r) => {
      const req = r.request(), u = new URL(req.url()), p = u.pathname, pt = req.method();
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) || p.startsWith('/api/') ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const duong = p.slice('/api/kh'.length), auth = req.headers().authorization || '';
      let than = null; try { than = JSON.parse(req.postData()); } catch { /* không thân */ }
      S.goi.push({ pt, duong, auth, luc: S.goi.length });
      if (duong === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (duong === '/hang') return json(200, { success: true, data: [] });
      if (duong === '/gio-hoat-dong') return json(200, { success: true, bay_gio: '2026-12-04T10:30:00', dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
      if (duong === '/menu') return json(200, { success: true, data: [{ ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà', gia: 30000, con_hang: true, gia_hang: [] }] });
      if (duong === '/chuong-trinh' || duong === '/quang-cao') return json(200, { success: true, bay_gio: '2026-12-04T10:30:00', data: [] });
      if (duong === '/goi-nap') return json(200, { success: true, data: [] });
      if (duong === '/dang-nhap/xin-ma') return json(200, { success: true });
      const ai = AI[auth.replace(/^Bearer /, '')];
      if (S.qua401 && duong === '/qua') return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
      if (S.het401 && pt === 'GET') return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
      if (!ai) return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
      if (duong === '/toi') return json(200, { success: true, khach: { sdt: ai, ten: 'Linh', xung_ho: 'chi', dia_chi: null, qr: 'QR-KHACH-A', hang: null, so_du_vi: 180600 } });
      if (duong === '/diem') return json(200, { success: true, points: S.diem, history: [] });
      if (duong === '/voucher') return json(200, { success: true, data: S.vc, ma_khach_moi: [] });
      if (duong === '/gia-han') return json(200, { success: true, token: auth.replace(/^Bearer /, ''), het_han: '2027-01-03T08:00:00' });
      if (duong === '/qua') return json(200, { success: true, diem: S.diem, data: S.kho });
      if (duong === '/qua-da-doi') {
        const ban = ai === SDT_A ? [...S.daDoi] : []; // chụp LÚC NHẬN yêu cầu
        if (S.chamDaDoiDau && !S.post.length) await new Promise((x) => setTimeout(x, S.chamDaDoiDau));
        return json(200, { success: true, data: ban });
      }
      const mDoi = /^\/qua\/([^/]+)\/doi$/.exec(duong);
      if (mDoi && pt === 'POST') {
        S.post.push({ id: mDoi[1], than, ai });
        const x = S.kich.shift();
        if (x && x.mat) return r.abort('internetdisconnected');
        if (x && x.cham) await new Promise((v) => setTimeout(v, x.cham));
        if (x && x.st) return json(x.st, x.o);
        if (than && than.ma_bam && S.daBam.has(than.ma_bam)) return json(409, { error: 'Quà này đã được đổi', code: 'DA_DOI_ROI' });
        const q = S.kho.find((y) => String(y.id) === mDoi[1]);
        if (!q) return json(404, { error: 'Quà không còn', code: 'QUA_KHONG_CO' });
        if (q.loai !== 'voucher') return json(403, { error: 'Quà này đổi tại quầy', code: 'QUA_DOI_O_QUAY' });
        if (S.diem < q.diem) return json(400, { error: 'Bạn chưa đủ điểm', code: 'KHONG_DU_DIEM' });
        S.diem -= q.diem; S.tru++;
        if (than && than.ma_bam) S.daBam.add(than.ma_bam);
        S.vc = [{ id: 'DD7K2Q', code: 'DD7K2Q', reward_name: q.ten, discount_type: 'fixed', discount_value: 20000, expires_at: '2027-01-03T23:59:59', status: 'available', mo_ta: 'Giảm 20.000đ · HSD 03/01/2027', nguon: 'doi_diem', kieu: 'tien', min_order: 50000, giam_ship: 0 }, ...S.vc];
        S.daDoi = [R(99, q.ten, 'voucher', 'DD7K2Q', 'chua_dung', { diem: q.diem, het_han: '2027-01-03' }), ...S.daDoi];
        if (x && x.xongRoiMat) return r.abort('internetdisconnected');
        return json(200, { success: true, data: { ma: 'DD7K2Q', loai: 'voucher', ten: q.ten, het_han: '2027-01-03', diem_da_tru: q.diem, diem_con: S.diem + 10 } }); // diem_con CỐ Ý ≠ phép trừ
      }
      if (duong === '/don' && pt === 'GET') return json(200, { success: true, trang: 1, con_nua: false, data: [] });
      return json(500, { error: 'chưa giả', code: 'LOI_MAY_CHU' });
    });
    const tabs = [];
    for (let i = 0; i < trang; i++) { const t = await ctx.newPage(); t.on('pageerror', (e) => S.loiTrang.push(e.message)); t.setDefaultTimeout(6000); tabs.push(t); }
    try { await chay(tabs[0], S, tabs); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n').slice(0, 6).join(' / ')); }
    k(`[${ten}] trang không báo lỗi JS`, S.loiTrang.length === 0, S.loiTrang[0]);
    await ctx.close();
  }
  const mo = async (t, duong) => { await t.goto(URL0 + duong); await t.waitForSelector('.phone'); };
  const chu = (t, sel) => t.locator(sel).first().innerText().catch(() => '');
  const co = async (t, sel) => (await t.locator(sel).count()) > 0;
  const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await t.waitForTimeout(40); } return false; };
  const doiChu = (t, sel, mau, ms) => doi(t, async () => mau.test(await chu(t, sel)), ms);
  const duongDan = (t) => new URL(t.url()).pathname + new URL(t.url()).search;
  const doiUrl = (t, mau) => doi(t, async () => mau.test(duongDan(t)));
  const chup = async (t, ten, cao) => {
    if (!anhDir) return;
    if (cao) await t.setViewportSize({ width: 390, height: cao });
    await t.waitForTimeout(250);
    await t.screenshot({ path: path.join(anhDir, ten + '.png') });
    if (cao) await t.setViewportSize({ width: 390, height: 844 });
  };
  const gomNd = async (t) => { for (const kh of await t.evaluate(() => [...document.querySelectorAll('[data-nd]')].map((e) => e.getAttribute('data-nd')))) if (!KHOA_ND.has(kh)) ndThieu.add(kh); };
  const tran = (t) => t.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  const goiDen = (S, d) => S.goi.filter((x) => x.duong === d);
  const vaoKho = async (t) => { await mo(t, '/uudai/doi-qua'); await doi(t, async () => (await t.locator('#doiqua .dq-the').count()) === 5, 8000); await doiChu(t, '#doiqua .dq-hero', /1\.250 điểm/); };
  const moHop = async (t, n = 0) => { await t.locator('#doiqua .dq-the').nth(n).locator('.dq-doi').click(); await t.waitForSelector('.dq-hop .panel'); };
  const bamDoi = (t) => t.locator('.dq-hop .checkout-btn').click();
  const thes = (t) => t.evaluate(() => [...document.querySelectorAll('#doiqua .dq-the')].map((e) => ({ t: e.querySelector('.t')?.childNodes[0]?.textContent, m: e.querySelector('.m')?.textContent || '', nut: e.querySelector('.dq-doi')?.textContent, mo: e.classList.contains('mo'), chip: !!e.querySelector('.dq-chip'), vien: !!e.querySelector('.dq-doi.vien'), tat: e.querySelector('.dq-doi')?.disabled })));

  const CA = [];
  const them = (ten, S0, f, o) => CA.push(() => may(ten, S0, f, o));

  them('công tắc TẮT ở /admin (KH-DQ-LOI: mặc định bật — tắt là bản nội dung ghi hien.dq false)', { nd: JSON.stringify({ so_ban: 7, gia_tri: { 'hien.dq': false } }) }, async (t, S) => {
    await mo(t, '/uudai'); await doiChu(t, '#rewards .ud-thanh-cot', /1\.250/); // KH-UUDAI-GON: 3 thanh thay hàng ô
    for (const d of ['/uudai/doi-qua', '/uudai/qua', '/uudai/qua/PQ7K2QX9']) { await mo(t, d); k(`A8 tắt: mở thẳng ${d} → về /uudai`, await doiUrl(t, /^\/uudai$/), duongDan(t)); }
    await t.waitForTimeout(300);
    k('A8 tắt: POS giả KHÔNG nhận /qua, /qua-da-doi, POST đổi', !S.goi.some((x) => /^\/qua(\/|-da-doi|$)/.test(x.duong)), JSON.stringify(S.goi.map((x) => x.duong)));
  });

  them('chưa đăng nhập → Đăng nhập rồi quay lại', { token: null }, async (t) => {
    await mo(t, '/uudai/doi-qua');
    k('A1 chưa đăng nhập mở /uudai/doi-qua → /dangnhap?tiep=/uudai/doi-qua', await doiUrl(t, /^\/dangnhap\?tiep=%2Fuudai%2Fdoi-qua$/), duongDan(t));
  });

  them('Kho quà', {}, async (t, S) => {
    await vaoKho(t);
    const ds = await thes(t);
    k('A2 5 thẻ ĐÚNG thứ tự POS, mo_ta voucher NGUYÊN văn, hiện vật không mô tả', bang(ds.map((x) => x.t), KHO.map((q) => q.ten)) && bang(ds.map((x) => x.m), KHO.map((q) => q.mo_ta || '')), JSON.stringify(ds));
    k('A3 nút: Đổi ngay · Đổi ngay (du_diem POS dù 1.800 > 1.250) · Đổi tại quầy · Chưa đủ điểm (du_diem false dù 300 < 1.250) · Chưa đủ điểm',
      bang(ds.map((x) => x.nut), ['Đổi ngay', 'Đổi ngay', 'Đổi tại quầy', 'Chưa đủ điểm', 'Chưa đủ điểm']), JSON.stringify(ds.map((x) => x.nut)));
    k('A3 quà chưa đủ điểm: thẻ MỜ + nút không bấm được; quà đủ / tại quầy: không mờ', bang(ds.map((x) => x.mo), [false, false, false, true, true]) && bang(ds.map((x) => x.tat), [false, false, false, true, true]));
    k('A3 hiện vật: chip "Quà tại quầy" + nút viền "Đổi tại quầy"; voucher không chip', bang(ds.map((x) => x.chip), [false, false, true, false, true]) && bang(ds.map((x) => x.vien), [false, false, true, false, false]));
    k('A1 GET /qua gửi token khách', goiDen(S, '/qua').length > 0 && goiDen(S, '/qua').every((x) => /tok-A/.test(x.auth)));
    k('A4 ô "Quà đã đổi" + "1 chờ nhận" (đếm cho_nhan)', await doiChu(t, '#doiqua .dq-cua', /Quà đã đổi[\s\S]*1 chờ nhận/), await chu(t, '#doiqua .dq-cua'));
    await chup(t, 'd1_kho');
    await gomNd(t);
    for (const w of [360, 430]) { await t.setViewportSize({ width: w, height: 844 }); await t.waitForTimeout(150); k(`K3 Kho quà ${w}px không tràn ngang`, !(await tran(t))); }
    await t.setViewportSize({ width: 390, height: 844 });
    await t.locator('#doiqua .dq-the').nth(3).locator('.dq-doi').evaluate((e) => e.click());
    await t.waitForTimeout(200);
    k('A3 chưa đủ điểm: bấm không mở hộp', !(await co(t, '.dq-hop')));
    await t.locator('#doiqua .dq-the').nth(2).locator('.dq-doi').click();
    k('A3 "Đổi tại quầy" → /mathanhvien (Mã thành viên — quầy quét thẻ), KHÔNG gửi lệnh đổi', await doiUrl(t, /^\/mathanhvien$/) && await doi(t, async () => co(t, '#member svg')) && S.post.length === 0 && !(await co(t, '.dq-hop')), duongDan(t));
    await gomNd(t);
    await t.goBack();
    k('A3 nút Back của trình duyệt từ Mã thành viên → lại Kho quà', await doiUrl(t, /^\/uudai\/doi-qua$/) && await doi(t, async () => (await t.locator('#doiqua .dq-the').count()) === 5), duongDan(t));
  });

  them('đổi voucher: mất mạng lần 1, bấm đôi → CÙNG ma_bam, trừ 1 lần', { kich: [{ mat: true }] }, async (t, S) => {
    await vaoKho(t); await moHop(t, 0);
    k('A3 hộp xác nhận: "Đổi 500 điểm lấy Voucher giảm 20.000đ?" + "Bạn đang có 1.250 điểm", KHÔNG bàn phím PIN',
      /Đổi 500 điểm lấy Voucher giảm 20\.000đ\?/.test(await chu(t, '.dq-hop h3')) && /Bạn đang có 1\.250 điểm/.test(await chu(t, '.dq-hop .dq-hop-co')) && !(await co(t, '.pin-pad, .pin-sheet')), await chu(t, '.dq-hop'));
    await chup(t, 'd2_hop');
    await gomNd(t);
    await t.locator('.dq-hop .checkout-btn').dblclick();
    k('A3 đang gửi: nút Đổi không bấm được', await doi(t, async () => t.locator('.dq-hop .checkout-btn').isDisabled(), 1500));
    await doiChu(t, '#doiqua', /Đã đổi quà!/, 9000);
    k('K1 đúng HAI POST (lần 1 mất mạng, lần 2 tự gửi lại) — bấm đôi không thêm', S.post.length === 2, JSON.stringify(S.post));
    k('A1 POST /qua/1/doi, thân CHỈ { ma_bam } (≤ 100 ký tự), KHÔNG pin', S.post[0] && S.post[0].id === '1' && bang(Object.keys(S.post[0].than || {}), ['ma_bam']) && /^.{8,100}$/.test(S.post[0].than.ma_bam));
    k('A3 tự gửi lại CÙNG ma_bam', S.post.length === 2 && S.post[0].than.ma_bam === S.post[1].than.ma_bam);
    k('K1 POS trừ đúng MỘT lần', S.tru === 1);
    k('A3 kết quả: mã voucher DD7K2Q + điểm còn lại = diem_con POS (760, không tự tính 750)', /DD7K2Q/.test(await chu(t, '#doiqua .dq-ma')) && /760 điểm/.test(await chu(t, '#doiqua .dq-hero .amt')) && !/750/.test(await chu(t, '#doiqua .cm-dau')));
    await chup(t, 'd3_xong');
    await gomNd(t);
    const sau = (d) => S.goi.some((x) => x.duong === d && x.luc > S.goi.findIndex((y) => /^\/qua\/.*\/doi$/.test(y.duong)));
    k('A5 đổi xong → lấy lại /diem, /voucher, /qua-da-doi', await doi(t, async () => sau('/diem') && sau('/voucher') && sau('/qua-da-doi')));
    k('A3 nút "Xem trong Ví voucher"', /Xem trong Ví voucher/.test(await chu(t, '#doiqua .cm-nut')));
    await t.locator('#doiqua .cm-nut').click();
    k('A3 "Xem trong Ví voucher" → Ưu đãi, Ví voucher có voucher mới', await doiUrl(t, /^\/uudai$/) && await doiChu(t, '#rewards', /DD7K2Q/), duongDan(t));
  });

  them('DA_DOI_ROI: POS đã trừ mà mất trả lời → gửi lại → 409 → App coi như đã đổi', { kich: [{ xongRoiMat: true }] }, async (t, S) => {
    await vaoKho(t); await moHop(t, 0); await bamDoi(t);
    await doiChu(t, '#doiqua', /Đã đổi quà!/, 9000);
    k('A3 lần 2 cùng ma_bam → POS trả DA_DOI_ROI, chỉ MỘT lần trừ', S.post.length === 2 && S.post[0].than.ma_bam === S.post[1].than.ma_bam && S.tru === 1, JSON.stringify(S.post));
    k('A3 DA_DOI_ROI KHÔNG báo lỗi: màn "Đã đổi quà!" + câu đã đổi, không hộp lỗi', !(await co(t, '.dq-hop')) && /đã đổi/i.test(await chu(t, '#doiqua .cm-dau p')), await chu(t, '#doiqua .cm-dau'));
    const sau = (d) => S.goi.filter((x) => x.duong === d && x.luc > S.goi.findIndex((y) => /^\/qua\/.*\/doi$/.test(y.duong))).length > 0;
    k('A5 DA_DOI_ROI → lấy lại /diem, /voucher, /qua-da-doi', await doi(t, async () => sau('/diem') && sau('/voucher') && sau('/qua-da-doi')));
    await gomNd(t);
  });

  them('lỗi POS + đóng / mở hộp → ma_bam MỚI', { kich: [{ st: 403, o: { error: 'Quà này đổi tại quầy', code: 'QUA_DOI_O_QUAY' } }, { st: 400, o: { code: 'KHONG_DU_DIEM' } }, { st: 404, o: { code: 'QUA_KHONG_CO' } }] }, async (t, S) => {
    await vaoKho(t); await moHop(t, 0); await bamDoi(t);
    k('K1 QUA_DOI_O_QUAY 403 → hộp báo "Quà này đổi tại quầy", không trừ', await doiChu(t, '.dq-hop [role=alert]', /Quà này đổi tại quầy/) && S.tru === 0, await chu(t, '.dq-hop'));
    await bamDoi(t);
    k('K1 KHONG_DU_DIEM 400 (POS không gửi lời) → chữ danh mục dq.loi.KHONG_DU_DIEM', await doiChu(t, '.dq-hop [role=alert]', /chưa đủ điểm/i), await chu(t, '.dq-hop [role=alert]'));
    k('A3 bấm lại trong CÙNG hộp → CÙNG ma_bam', S.post.length === 2 && S.post[0].than.ma_bam === S.post[1].than.ma_bam);
    await t.locator('.dq-hop .ghost-btn').click();
    k('A3 Huỷ đóng hộp', await doi(t, async () => !(await co(t, '.dq-hop'))));
    await moHop(t, 0); await bamDoi(t);
    k('K1 QUA_KHONG_CO 404 → chữ dq.loi.QUA_KHONG_CO', await doiChu(t, '.dq-hop [role=alert]', /không còn/i), await chu(t, '.dq-hop [role=alert]'));
    k('A3 đóng hộp rồi mở lại → ma_bam MỚI', S.post.length === 3 && S.post[2].than.ma_bam !== S.post[0].than.ma_bam);
    await gomNd(t);
  });

  them('hai tab: tab khác đăng nhập khách khác → tab cũ không đổi bằng phiên lạ', {}, async (t, S, tabs) => {
    await vaoKho(t); await moHop(t, 0);
    await tabs[1].goto(URL0 + '/trangchu'); await tabs[1].evaluate(() => { localStorage.setItem('kh_token', 'tok-B'); localStorage.setItem('kh_chu', 'dau-vet-khach-B'); }); // tab 2: khách B đăng nhập (đăng nhập ghi token + kh_chu cùng lúc)
    // KH-PHIEN-TAB (sau bài này): tab 1 nhận sự kiện `storage` → nạp lại như khách mới → hộp đổi của khách A đóng, không còn nút để bấm.
    k('A6(5) tab 2 đổi khách → tab 1 tự nạp lại, hộp đổi của khách A đóng', await doi(t, async () => !(await co(t, '.dq-hop'))), await chu(t, '.dq-hop'));
    await t.waitForTimeout(800);
    k('A6(5) tab 1 sau khi tab 2 đổi khách → KHÔNG POST nào bằng phiên B, không màn "Đã đổi"', S.post.length === 0 && !/Đã đổi quà!/.test(await chu(t, '#doiqua')), JSON.stringify(S.post.map((x) => x.ai)));
    // Chốt chặn trong luồng đổi (tab lỡ sự kiện storage — vd tab đóng băng): đổi khách NGAY trong tab đang mở hộp (cùng tab: không có sự kiện) → bấm Đổi → hộp báo, không POST.
    await tabs[1].goto('about:blank'); // tab 2 thôi chạy App: không còn ghi kho chung → tab 1 không nhận sự kiện storage nào (soát DON-4: chạy đua giữa hai đường chặn)
    await t.evaluate((c) => { localStorage.setItem('kh_token', 'tok-A'); localStorage.setItem('kh_chu', c); }, chu0);
    await t.reload(); await t.waitForSelector('.phone'); await vaoKho(t); await moHop(t, 0);
    await t.evaluate(() => { localStorage.setItem('kh_token', 'tok-B'); localStorage.setItem('kh_chu', 'dau-vet-khach-B'); });
    await bamDoi(t);
    await doi(t, async () => co(t, '.dq-hop [role=alert]'), 4000);
    k('A6(5) lỡ sự kiện storage: bấm Đổi sau khi đổi khách → KHÔNG POST nào bằng phiên B', S.post.length === 0, JSON.stringify(S.post.map((x) => x.ai)));
    k('A6(5) lỡ sự kiện storage: hộp báo, không màn "Đã đổi"', await co(t, '.dq-hop [role=alert]') && !/Đã đổi quà!/.test(await chu(t, '#doiqua')));
  }, { trang: 2 });

  them('gia hạn đổi token CÙNG khách giữa lúc gửi và tự gửi lại → vẫn gửi, CÙNG ma_bam', { kich: [{ mat: true }] }, async (t, S) => {
    await vaoKho(t); await moHop(t, 0); await bamDoi(t);
    await doi(t, async () => S.post.length >= 1, 3000);
    await t.evaluate(() => localStorage.setItem('kh_token', 'tok-A2')); // gia hạn: token mới, kh_chu giữ nguyên
    await doiChu(t, '#doiqua', /Đã đổi quà!/, 9000);
    k('K5 token gia hạn (cùng khách) → tự gửi lại bằng token MỚI, CÙNG ma_bam, POS trừ một lần',
      S.post.length === 2 && S.post[1].ai === SDT_A && S.post[0].than.ma_bam === S.post[1].than.ma_bam && S.tru === 1, JSON.stringify(S.post));
  });

  them('chưa biết chủ (không kh_chu) + token đổi giữa chuỗi gửi → KHÔNG gửi bằng phiên mới', { kich: [{ mat: true }] }, async (t, S) => {
    await vaoKho(t); await t.evaluate(() => localStorage.removeItem('kh_chu')); await moHop(t, 0); await bamDoi(t);
    await doi(t, async () => S.post.length >= 1, 3000);
    await t.evaluate(() => localStorage.setItem('kh_token', 'tok-B'));
    await t.waitForTimeout(4000);
    k('K5 chưa biết chủ: token khác → không POST bằng phiên B', S.post.length === 1 && !S.post.some((x) => x.ai !== SDT_A), JSON.stringify(S.post.map((x) => x.ai)));
  });

  them('hết phiên (401) cùng tab giữa chuỗi gửi rồi có token khác, kh_chu còn của A → KHÔNG gửi', { kich: [{ mat: true }, { cham: 2500, mat: true }] }, async (t, S) => {
    await vaoKho(t); await moHop(t, 0); await bamDoi(t);
    await doi(t, async () => S.post.length >= 1, 3000);
    S.het401 = true;
    await t.locator('#doiqua .dq-cua').evaluate((e) => e.click());
    await t.evaluate(() => history.back()); // Kho quà gắn lại → GET /qua có token → 401 → trang xoá phiên (kh_chu GIỮ — CLAUDE.md §8)
    const daXoa = await doi(t, async () => !(await t.evaluate(() => localStorage.getItem('kh_token'))), 4000);
    await t.evaluate(() => localStorage.setItem('kh_token', 'tok-B')); // khách B vào máy, kh_chu chưa kịp đổi
    await t.waitForTimeout(5000);
    k('K5 sau 401 cùng tab: chuỗi gửi lại KHÔNG đi bằng phiên B', daXoa && !S.post.some((x) => x.ai !== SDT_A), JSON.stringify({ daXoa, ai: S.post.map((x) => x.ai) }));
  });

  them('GET /qua-da-doi lúc mở màn về SAU khi đổi → không đè', { chamDaDoiDau: 3000 }, async (t, S) => {
    await vaoKho(t); await moHop(t, 0); await bamDoi(t);
    await doiChu(t, '#doiqua', /Đã đổi quà!/, 9000);
    await t.waitForTimeout(3500);
    await t.locator('#doiqua .cm-gio').click();
    await t.locator('#doiqua .dq-cua').click();
    await doiUrl(t, /^\/uudai\/qua$/);
    k('A5 Quà đã đổi có voucher vừa đổi (bản GET cũ về muộn không đè)', await doiChu(t, '#quatoi', /DD7K2Q/), await chu(t, '#quatoi'));
  });

  them('Quà đã đổi + Phiếu quà', {}, async (t) => {
    await mo(t, '/uudai/qua'); await doi(t, async () => (await t.locator('#quatoi .dq-phieu').count()) === 5);
    const ds = await t.evaluate(() => [...document.querySelectorAll('#quatoi .dq-phieu')].map((e) => ({ t: e.querySelector('.t')?.textContent, tt: e.querySelector('.dq-tt')?.textContent, x: e.innerText })));
    k('A4 5 dòng ĐÚNG thứ tự POS, chip: Chờ nhận · Chưa dùng · Đã nhận · Đã dùng · Đã hoàn điểm', bang(ds.map((x) => x.tt), ['Chờ nhận', 'Chưa dùng', 'Đã nhận', 'Đã dùng', 'Đã hoàn điểm']), JSON.stringify(ds.map((x) => x.tt)));
    k('A4 Chờ nhận: MÃ PHIẾU chữ + câu "Nhân viên quét thẻ thành viên của bạn rồi giao quà"', /PQ7K2QX9/.test(ds[0].x) && /Nhân viên quét thẻ thành viên của bạn rồi giao quà/.test(ds[0].x), ds[0].x);
    k('A4 voucher chưa dùng hiện mã DD5ABC', /DD5ABC/.test(ds[1].x));
    k('A4 hoan_diem: "Đã hoàn điểm vì quá hạn"', /Đã hoàn điểm vì quá hạn/.test(ds[4].x), ds[4].x);
    k('A4 không QR ở Quà đã đổi', !(await co(t, '#quatoi svg[role=img], #quatoi canvas, #quatoi .khung-qr')));
    await chup(t, 'd4_qua_da_doi');
    await gomNd(t);
    await t.locator('#quatoi .dq-phieu').first().click();
    k('A4 bấm phiếu Chờ nhận → /uudai/qua/PQ7K2QX9', await doiUrl(t, /^\/uudai\/qua\/PQ7K2QX9$/), duongDan(t));
    await doiChu(t, '#phieuqua', /PQ7K2QX9/);
    k('A4 Phiếu quà: mã chữ to + câu hướng dẫn, KHÔNG QR', /PQ7K2QX9/.test(await chu(t, '#phieuqua .dq-ph-ma')) && /quét thẻ thành viên/.test(await chu(t, '#phieuqua')) && !(await co(t, '#phieuqua svg[role=img], #phieuqua canvas, #phieuqua .khung-qr')));
    await chup(t, 'd5_phieu');
    await gomNd(t);
  });

  them('401 ở GET /qua → thoát phiên như mọi cửa khách', { qua401: true }, async (t) => {
    await mo(t, '/uudai/doi-qua');
    k('A1 /qua 401 → xoá phiên (không còn giữ phiên riêng cho cửa này)', await doi(t, async () => !(await t.evaluate(() => localStorage.getItem('kh_token')))), duongDan(t));
  });

  for (const ca of CA) await ca();
  k('A8 mọi data-nd trên các màn đổi quà có trong danh mục', ndThieu.size === 0, [...ndThieu].join(', '));
  await trinh.close();
}
