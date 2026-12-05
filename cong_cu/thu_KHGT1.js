#!/usr/bin/env node
// THỬ KH-GT-1 — Giới thiệu bạn bè: ô "Mã giới thiệu" ở bước "Thông tin của bạn" (khách MỚI), link `/moi?ma=<mã>`, màn / thẻ / dòng "Mời bạn bè"
// (chỉ khi `khach.gioi_thieu.bat`), nút Chia sẻ. Bản hẹn POS: thiet_ke/trao_doi/TRA_LOI_POS_04122026.md mục 1.3b.
// Phần 1: hàm thuần + đọc nguồn + danh mục (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 360 · 390 · 430 (POS giả của thu_KHMUA1b.js + cửa đăng nhập giả ở đây).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHGT1.js → dòng cuối "n đạt · m hỏng".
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
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };

const SDT = '0909123456';
const GT = { ma: 'TQD-LINH88', da_moi: 7, da_thuong_thang: 2, tran_thang: 5, bat: true };

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, danh mục');
  let L = null, D = null, N = null, MN = null, CT = null;
  try { L = await nap('src/luongDangNhap.js'); } catch (e) { k('nạp src/luongDangNhap.js', false, String(e.message).split('\n')[0]); }
  try { D = await nap('src/duongDan.js'); } catch (e) { k('nạp src/duongDan.js', false, String(e.message).split('\n')[0]); }
  try { N = await nap('src/noiDung/nd/index.js'); } catch (e) { k('nạp danh mục', false, String(e.message).split('\n')[0]); }
  try { MN = await nap('src/noiDung/manNhom.js'); } catch (e) { k('nạp manNhom.js', false, String(e.message).split('\n')[0]); }
  try { CT = await nap('src/kiemKhop/canTuPos.js'); } catch (e) { k('nạp canTuPos.js', false, String(e.message).split('\n')[0]); }
  const ND = await nap('src/noiDung/nd.js').catch(() => null);

  // A1 — mã gửi đúng điều kiện
  await thu('A1 chuanHoaMaGioiThieu: cắt khoảng trắng, IN HOA, ≤ 16 ký tự, không phải chữ → rỗng', () => {
    const f = L.chuanHoaMaGioiThieu;
    return [f('  tqd-linh88 ') === 'TQD-LINH88' && f('abcdefghijklmnopqrstuvwxyz') === 'ABCDEFGHIJKLMNOP' && f('') === '' && f('   ') === '' && f(null) === '' && f(undefined) === '' && f(123) === ''];
  });
  await thu('A1 truongThem: có mã → gửi `ma_gioi_thieu` (đã chuẩn hoá); rỗng / toàn khoảng trắng → KHÔNG có khoá; xung_ho + dia_chi như cũ', () => {
    const co = L.truongThem('chi', ' 12 Hàng Bài ', ' ab12 ');
    const khong = L.truongThem('anh', '', '   ');
    const cu = L.truongThem('em', '');
    return [co.ma_gioi_thieu === 'AB12' && co.xung_ho === 'chi' && co.dia_chi === '12 Hàng Bài' && !('ma_gioi_thieu' in khong) && khong.xung_ho === 'anh' && !('ma_gioi_thieu' in cu) && !('dia_chi' in cu)];
  });
  await thu('A2 docMaLinkMoi: chỉ đọc mã khi đường dẫn là /moi; /uudai?ma= (mã hoá đơn) và đường dẫn khác → rỗng', () => {
    const f = L.docMaLinkMoi;
    return [f('/moi', '?ma=ab12cd') === 'AB12CD' && f('/moi/', '?ma=x&utm=1') === 'X' && f('/MOI', '?ma=q') === 'Q' && f('/moi', '') === '' && f('/uudai', '?ma=HD1') === '' && f('/', '?ma=HD1') === '' && f('/moi', '?ma=') === ''];
  });
  await thu('A2 bộ nhớ phiên của mã: đặt → đọc → xoá (chuẩn hoá khi đặt); KHÔNG đụng localStorage', () => {
    const goc = globalThis.localStorage;
    const goi = [];
    globalThis.localStorage = { getItem: () => null, setItem: (...a) => goi.push(a), removeItem: () => {} };
    try {
      L.xoaMaGioiThieu(); const trong = L.docMaGioiThieu() === '';
      L.datMaGioiThieu(' ab12 '); const co = L.docMaGioiThieu() === 'AB12';
      L.xoaMaGioiThieu();
      return [trong && co && L.docMaGioiThieu() === '' && goi.length === 0];
    } finally { if (goc === undefined) delete globalThis.localStorage; else globalThis.localStorage = goc; }
  });
  await thu('A3 docGioiThieu: bat true + mã chữ → { ma, daMoi, daThuong, tran }; số không phải số → null từng trường', () => {
    const f = L.docGioiThieu;
    const a = f({ gioi_thieu: GT });
    const b = f({ gioi_thieu: { ...GT, da_moi: '7', da_thuong_thang: null, tran_thang: undefined } });
    return [a && a.ma === 'TQD-LINH88' && a.daMoi === 7 && a.daThuong === 2 && a.tran === 5 && b && b.daMoi === null && b.daThuong === null && b.tran === null];
  });
  await thu('A3 docGioiThieu: bat false / thiếu gioi_thieu / thiếu khách / mã rỗng hoặc không phải chữ / bat dạng chuỗi → null (ẩn hẳn)', () => {
    const f = L.docGioiThieu;
    return [f({ gioi_thieu: { ...GT, bat: false } }) === null && f({}) === null && f(null) === null && f(undefined) === null && f({ gioi_thieu: { ...GT, ma: '' } }) === null && f({ gioi_thieu: { ...GT, ma: 5 } }) === null && f({ gioi_thieu: { ...GT, bat: 'true' } }) === null && f({ gioi_thieu: { ...GT, bat: undefined } }) === null];
  });
  await thu('A3 linkMoi: https://tuquyduong.com/moi?ma=<mã mã hoá>', () => [L.linkMoi('TQD-LINH88') === 'https://tuquyduong.com/moi?ma=TQD-LINH88' && L.linkMoi('A B') === 'https://tuquyduong.com/moi?ma=A%20B']);

  await thu('B7 voucherMoiNhat: có voucher `nguon: gioi_thieu` thì chọn trong số đó (không có → mọi dòng); trong nhóm `id` SỐ lớn nhất thắng (kể cả "12" dạng chuỗi); không dòng nào có id số → dòng ĐẦU; dòng thiếu `code` bị bỏ; rỗng / không phải mảng → null', () => {
    const f = L.voucherMoiNhat;
    const a = f([{ id: 3, code: 'A' }, { id: 12, code: 'B' }, { id: 7, code: 'C' }]);
    const b = f([{ id: 'x', code: 'P' }, { code: 'Q' }]);
    const c = f([{ id: 9 }, { id: 4, code: 'Z' }]);
    const d = f([{ id: 3, code: 'A' }, { id: '12', code: 'B' }]);
    const e = f([{ id: 40, code: 'DOI', nguon: 'doi_diem' }, { id: 8, code: 'GT', nguon: 'gioi_thieu' }, { id: 20, code: 'GT2', nguon: 'gioi_thieu' }]);
    const g = f([{ id: 40, code: 'DOI', nguon: 'doi_diem' }, { id: 8, code: 'KM', nguon: 'khach_moi' }]);
    return [e && e.code === 'GT2' && g && g.code === 'DOI' && a && a.code === 'B' && b && b.code === 'P' && c && c.code === 'Z' && d && d.code === 'B' && f([]) === null && f(null) === null && f(undefined) === null && f([{ id: 1 }]) === null && f('x') === null];
  });
  await thu('B6 datDichSau / layDichSau: đặt → đọc MỘT lần (đọc xong rỗng); không phải chuỗi → rỗng', () => {
    L.datDichSau('/uudai'); const a = L.layDichSau(), b = L.layDichSau();
    L.datDichSau(5); const c = L.layDichSau();
    return [a === '/uudai' && b === '' && c === ''];
  });
  await thu('C2 mặc định: rf.h / rf.s (dòng hero cũ) đã bỏ; câu chia sẻ có {ten} + bản không tên', () => {
    const m = (x) => N.DANH_MUC.find((e) => e.khoa === x);
    return [!m('rf.h') && !m('rf.s') && m('gt.chiaSe') && m('gt.chiaSeKhongTen') && (m('gt.chiaSe').bien || []).includes('ten') && !(m('gt.chiaSeKhongTen').bien || []).includes('ten') && /\{ma\}/.test(m('gt.chiaSe').macDinh) && /\{link\}/.test(m('gt.chiaSeKhongTen').macDinh)];
  });

  // Đường dẫn + admin (§11)
  await thu('A2 duongDan: /moi là MỘT dòng khác của trang đăng nhập (chuẩn hoá về /dangnhap, không cần đăng nhập); /taikhoan/moiban cần đăng nhập, cha /taikhoan, nằm trong DS_MAN', () => {
    const a = D.docDuongDan('/moi?ma=ab12'), b = D.docDuongDan('/taikhoan/moiban');
    return [a.trang === 'dangnhap' && a.chuan === '/dangnhap' && !a.canDN && b.trang === 'moibanbe' && b.canDN && b.cha === '/taikhoan' && D.taoDuongDan('moibanbe') === '/taikhoan/moiban' && D.DS_MAN.some((e) => e.trang === 'moibanbe') && D.taoDuongDan('dangnhap') === '/dangnhap'];
  });
  await thu('§11 manNhom: tuyến moibanbe gắn nhóm "Mời bạn bè" (chữ ở Tài khoản / Trang chủ / Đăng nhập nằm trong nhóm sẵn có của các màn đó)', () => {
    const m = MN.NHOM_THEO_TRANG;
    return [(m.moibanbe || []).includes('Mời bạn bè')];
  });
  await thu('§11 danh mục hợp lệ (kiemDanhMuc) + có đủ mục: nhãn ô, câu chia sẻ (có tên / không tên), ô giải thích, màn chào mừng sau đăng ký, thẻ Trang chủ, tên tab, hien.tk.moi / hien.home.ref / hien.dn.gt, mục khoá gt.ma / gt.so', () => {
    const loi = ND.kiemDanhMuc(N.DANH_MUC);
    const co = (x) => N.DANH_MUC.some((m) => m.khoa === x);
    const thieu = ['dn.tt.gt', 'dn.tt.gtGhiChu', 'gt.tieuDe', 'gt.giaiThich', 'gt.chiaSeKhongTen', 'dn.cm.t', 'dn.cm.cau', 'dn.cm.han', 'dn.cm.hanKhong', 'dn.cm.nut', 'dn.cm.sau', 'hien.dn.cm', 'gt.ma.nhan', 'gt.chia', 'gt.chiaSe', 'gt.daMoi', 'gt.thuong', 'gt.daSaoChep', 'gt.khongSaoChep', 'tk.moi', 'tk.moi.phu', 'home.refb', 'home.refs', 'home.refn', 'tieuDe.moibanbe', 'hien.tk.moi', 'hien.home.ref', 'hien.dn.gt', 'gt.ma', 'gt.so'].filter((x) => !co(x));
    return [loi.length === 0 && thieu.length === 0, `${loi.join('; ')} thiếu: ${thieu.join(',')}`];
  });
  await thu('§11 mặc định câu mời KHÔNG có số tiền (phiếu mục 4) và không có chữ "nợ"', () => {
    const chu = N.DANH_MUC.filter((m) => /^(gt\.|rf\.|dn\.tt\.gt|dn\.cm\.|tk\.moi|home\.ref)/.test(m.khoa) && typeof m.macDinh === 'string').map((m) => m.macDinh).join(' | ');
    return [chu.length > 0 && !/\d{1,3}(\.\d{3})+\s*đ|\d+\s*k\b/i.test(chu) && !/\bnợ\b/i.test(chu), chu.slice(0, 120)];
  });
  await thu('A4 canTuPos: GET /toi → khach.gioi_thieu và POST /dang-nhap/xac-minh → ma_gioi_thieu, đều co:false, moi:true, viec_pos GIOI-THIEU-1', () => {
    const a = CT.CAN_TU_POS.find((m) => m.cua === 'GET /toi' && m.truong.includes('khach.gioi_thieu'));
    const b = CT.CAN_TU_POS.find((m) => m.cua === 'POST /dang-nhap/xac-minh' && m.truong.includes('ma_gioi_thieu'));
    return [!!a && !!b && a.co === false && b.co === false && a.moi === true && b.moi === true && a.viec_pos === 'GIOI-THIEU-1' && b.viec_pos === 'GIOI-THIEU-1' && a.token === true && b.token === false];
  });

  // Đọc nguồn
  const dn = docTho('src/pages/DangNhap.jsx'), ld = docTho('src/luongDangNhap.js'), ap = docTho('src/App.jsx'), mb = docTho('src/components/MoiBanBe.jsx');
  k('B DangNhap.jsx: bước chaomung sau khi tạo mật khẩu — chỉ khi khách điền mã (mã đã gửi thật), công tắc hien.dn.cm, hỏi ví qua layVoucher, nút về /uudai', /buoc === 'chaomung'/.test(dn) && /ndHien\('hien\.dn\.cm'\)/.test(dn) && /layVoucher\(false\)/.test(dn) && /voucherMoiNhat/.test(dn) && /'\/uudai'/.test(dn));
  k('A1 DangNhap.jsx: ô #ma-gioi-thieu nằm ở bước thongtin, gọi truongThem với mã, xoá bộ nhớ phiên khi xác minh xong', /id="ma-gioi-thieu"/.test(dn) && /truongThem\(xungHo, diaChi, /.test(dn) && /xoaMaGioiThieu\(\)/.test(dn) && /hien\.dn\.gt/.test(dn) && /ndHien\('hien\.dn\.gt'\) \? maGt : ''/.test(dn));
  k('§11 công tắc hien.dn.gt tắt → mã từ link cũng KHÔNG gửi ngầm (cổng ở chỗ gửi, không chỉ ở chỗ vẽ ô)', /truongThem\(xungHo, diaChi, ndHien\('hien\.dn\.gt'\) \? maGt : ''\)/.test(dn));
  k('Cấm: mã giới thiệu KHÔNG vào localStorage / sessionStorage ở bất kỳ nguồn nào của việc', ![ld, dn, ap, mb].some((s) => /(localStorage|sessionStorage|ghiKho|luuMay)[^\n;]*(gioi_?thieu|GioiThieu|maGt)/i.test(s) || /(gioi_?thieu|GioiThieu|maGt)[^\n;]*(localStorage|sessionStorage)\.setItem/i.test(s)));
  k('Cấm: mã sai KHÔNG có lời báo — nguồn không có nhánh báo lỗi riêng cho mã giới thiệu', ![ld, dn].some((s) => /(datLoi|throw new Error|nd\('loi\.)[^\n;]*(thiệu|gioi|Gioi|MA_GT)|MA_GIOI_THIEU|GIOI_THIEU_SAI/.test(s)));
  k('Cấm: chữ cứng — MoiBanBe.jsx và phần mới ở DangNhap.jsx không có chữ tiếng Việt viết thẳng (đọc qua nd())', mb.length > 0 && !/[À-ỹ]/.test(mb.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '')));
  const dungKhoa = [...new Set([mb, dn].flatMap((s) => [...s.matchAll(/\b(?:nd|ndHien|ndNut|ndAnh|ndDau)\('([\w.]+)'/g)].map((m) => m[1]).concat([...s.matchAll(/\bk="([\w.]+)"/g)].map((m) => m[1]))))];
  const lac = N ? dungKhoa.filter((x) => !N.DANH_MUC.some((m) => m.khoa === x) && !/^[\w]+\.\$/.test(x)) : ['(chưa nạp danh mục)'];
  k('§11 mọi khoá nội dung dùng ở MoiBanBe.jsx / DangNhap.jsx có trong danh mục', mb.length > 0 && lac.length === 0, lac.join(', '));
  k('§11 MoiBanBe.jsx gắn data-nd (ndDau / Chu) cho chữ, mã (data-nd-khoa) và số', /ndDau\(/.test(mb) && /ndKhoa|data-nd-khoa|ndDau\('gt\.ma'\)/.test(mb) && /ndDau\('gt\.so'\)|ndDau\('gt\.ma'\)/.test(mb));
  k('Chia sẻ gom MỘT hàm: navigator.share → clipboard; không có cả hai / lỗi → KHÔNG báo "đã sao chép"', /navigator\.share/.test(mb) && /clipboard\.writeText/.test(mb) && /AbortError/.test(mb));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ── POS giả: cửa đăng nhập + /toi có `gioi_thieu` (đè lên POS giả của thu_KHMUA1b.js; cửa khác chuyển tiếp kèm tok-A nếu token còn hợp lệ) ──
const KHACH = (M) => ({ sdt: SDT, ten: M.ten === undefined ? 'Linh' : M.ten, ngay_tao: '2026-10-30T08:00:00', xung_ho: 'chi', dia_chi: null, ngay_sinh: null, qr: 'QR', hang: null, so_du_vi: 0, co_mat_khau: M.coMk, co_pin: true, ...(M.gt !== undefined ? { gioi_thieu: M.gt } : {}) });
const CONG_KHAI = ['/hang', '/gio-vang', '/gio-hoat-dong', '/chuong-trinh', '/quang-cao', '/goi-nap', '/menu'];
async function giaPos(ctx, M) {
  await ctx.route(/\/api\/kh\//, async (r) => {
    const req = r.request(), duong = new URL(req.url()).pathname.slice('/api/kh'.length), pt = req.method();
    let than = {}; try { than = JSON.parse(req.postData() || '{}'); } catch { /* không thân */ }
    const tok = ((req.headers().authorization || '').match(/^Bearer (.+)$/) || [])[1] || '';
    M.goi.push({ pt, duong, than, tok, tim: new URL(req.url()).search });
    const json = (st, o) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    const moi = () => { const x = `tok-${++M.so}`; M.tok.add(x); return x; };
    if (CONG_KHAI.includes(duong)) return r.fallback();
    if (duong === '/dang-nhap/xin-ma') return json(200, { success: true, lay_ma_tai_quay: false });
    if (duong === '/dang-nhap/xac-minh') { // POS thật: mã giới thiệu sai / lạ → vẫn đăng ký, KHÔNG báo lỗi
      if (M.moi && !than.ten) return json(400, { error: 'Cần tên', code: 'CAN_TEN' });
      return json(200, { success: true, token: moi(), khach: KHACH(M) });
    }
    if (!M.tok.has(tok)) return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
    if (duong === '/toi' && pt === 'GET') return json(200, { success: true, khach: KHACH(M) });
    if (duong === '/voucher') return M.vcLoi ? json(500, { error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }) : json(200, { success: true, data: M.vc || [], ma_khach_moi: [] });
    if (duong === '/gia-han') return json(200, { success: true, token: tok, het_han: '2027-01-30T08:00:00' });
    if (duong === '/mat-khau' && pt === 'PUT') { M.tok.clear(); return json(200, { success: true, token: moi() }); }
    return r.fallback({ headers: { ...req.headers(), authorization: 'Bearer tok-A' } });
  });
}
// Hộp chia sẻ / bảng nhớ tạm GIẢ: share 'ok' | 'huy' (khách bấm Huỷ) | 'loi' | 'khong' (trình duyệt không có); chep 'ok' | 'loi' | 'khong'.
const gieoChia = (ctx, share, chep) => ctx.addInitScript(({ share, chep }) => {
  window.__chia = []; window.__chep = [];
  if (share === 'ok') navigator.share = (d) => { window.__chia.push(d); return Promise.resolve(); };
  else if (share === 'huy') navigator.share = () => Promise.reject(Object.assign(new Error('huy'), { name: 'AbortError' }));
  else if (share === 'loi') navigator.share = () => Promise.reject(new Error('NotAllowedError'));
  else Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
  const cb = chep === 'ok' ? { writeText: (s) => { window.__chep.push(s); return Promise.resolve(); } } : chep === 'loi' ? { writeText: () => Promise.reject(new Error('chan')) } : undefined;
  Object.defineProperty(navigator, 'clipboard', { value: cb, configurable: true });
}, { share, chep });

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, doiChu, tranNgang, chup } = await dungMay(pw, k);
  const CA = [];
  const them = (ten, opt, M0, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, { gio: [], ...opt }, async (a) => { const M = { tok: new Set(['tok-A']), so: 0, goi: [], coMk: true, moi: false, ...M0 }; if (opt.dn === false) M.tok.clear(); await giaPos(a.ctx, M); await f({ ...a, M }); })); };
  const duong = (t) => { const u = new URL(t.url()); return u.pathname + u.search; };
  const xacMinh = (M) => M.goi.filter((g) => g.duong === '/dang-nhap/xac-minh');
  const khoMay = (t) => t.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage })).catch(() => '');
  const toiXong = async (t, M) => { await doi(t, async () => M.goi.some((g) => g.duong === '/toi')); await t.waitForTimeout(250); };
  const quaMa = async (t) => { // máy mới: SĐT → "Nhận mã qua Zalo" → mã 123456 → Xác nhận
    await t.waitForSelector('#login #sdt'); await t.fill('#login #sdt', SDT);
    await t.getByText('Nhận mã qua Zalo', { exact: true }).first().click();
    await t.waitForSelector('#login #ma'); await t.fill('#login #ma', '123456');
    await t.locator('#login .checkout-btn', { hasText: 'Xác nhận' }).click();
  };
  const dienThongTin = async (t, ma) => {
    await t.waitForSelector('#login #ten'); await t.fill('#login #ten', 'Linh');
    await t.locator('#login .xh').first().click();
    if (ma !== undefined) await t.fill('#login #ma-gioi-thieu', ma);
    await t.locator('#login .checkout-btn', { hasText: 'Hoàn tất' }).click();
  };
  const hoanTatDangKy = async (t, ma) => { // máy mới: SĐT → mã → Thông tin → Tạo mật khẩu → bấm lưu
    await quaMa(t); await dienThongTin(t, ma);
    await t.waitForSelector('#login #mat-khau-moi');
    await t.fill('#login #mat-khau-moi', 'Matkhau123'); await t.fill('#login #mat-khau-lai', 'Matkhau123');
    await t.locator('#login button[type=submit]').click();
  };
  const chaoMungXong = async (t, M) => { // màn Chào mừng hiện NGAY; ví voucher hỏi nền → chờ lượt hỏi xong rồi mới đọc
    await t.waitForSelector('#login .chao-mung');
    await doi(t, async () => M.goi.some((g) => g.duong === '/voucher'));
    await t.waitForTimeout(350);
  };
  const khoaToken = (t) => t.evaluate(() => Object.keys(localStorage).filter((x) => /token/i.test(x)).length);
  const bamChia = async (t) => { await t.locator('#referral .ref-share button').first().click(); await t.waitForTimeout(150); };
  const toast = (t) => t.locator('.toast').first().innerText().catch(() => '');

  for (const rong of [360, 390, 430]) {
    // A1 + A2: máy mới mở link /moi?ma= → Đăng nhập → khách MỚI → ô điền sẵn → gửi đúng
    them(`link-moi-${rong}`, { rong, dn: false }, { moi: true }, async ({ ctx, t, M }) => {
      await ctx.addInitScript(() => { window.__dc = []; for (const m of ['replaceState', 'pushState']) { const g = History.prototype[m]; History.prototype[m] = function (...a) { window.__dc.push(String(a[2])); return g.apply(this, a); }; } }); // ghi mọi địa chỉ App đặt vào thanh địa chỉ
      await mo(t, '/moi?ma=ab12cd');
      await t.waitForSelector('#login');
      k(`A2 [${rong}] /moi?ma= → màn Đăng nhập, thanh địa chỉ KHÔNG còn ?ma=`, duong(t) === '/dangnhap' && !/ma=/i.test(t.url()), t.url());
      k(`A2 [${rong}] không lần ghi nào vào thanh địa chỉ (replaceState / pushState) còn ?ma=`, !(await t.evaluate(() => window.__dc)).some((u) => /[?&]ma=/i.test(u)));
      k(`A2 [${rong}] mã không rơi vào localStorage / sessionStorage`, !/AB12CD/i.test(await khoMay(t)));
      k(`A2 [${rong}] /moi?ma= KHÔNG bị coi là mã hoá đơn (không gọi nhận mã bill, không có dòng "mã hoá đơn")`, !M.goi.some((g) => /nhan-ma-bill|nhan-diem/.test(g.duong)) && (await t.locator('#login .dn-ma-hoadon').count()) === 0);
      await quaMa(t);
      await t.waitForSelector('#login #ma-gioi-thieu');
      const o = await t.evaluate(() => { const e = document.querySelector('#login #ma-gioi-thieu'); return { v: e.value, req: e.required, ml: e.maxLength }; });
      k(`A1 [${rong}] bước "Thông tin của bạn": ô Mã giới thiệu điền sẵn "AB12CD", không bắt buộc, tối đa 16`, o.v === 'AB12CD' && !o.req && o.ml === 16, JSON.stringify(o));
      const nh = await t.evaluate(() => ({ lb: (document.querySelector('#login label[for="ma-gioi-thieu"]') || {}).textContent, nho: ((document.querySelector('#ma-gioi-thieu') || {}).parentElement.querySelector('small') || {}).textContent }));
      k(`A1 [${rong}] ô theo mẫu: nhãn "Mã giới thiệu (nếu có)" + câu nhỏ "Bạn bè gửi mã cho bạn? Nhập để nhận quà."`, (nh.lb || '').trim() === 'Mã giới thiệu (nếu có)' && (nh.nho || '').trim() === 'Bạn bè gửi mã cho bạn? Nhập để nhận quà.', JSON.stringify(nh));
      k(`A1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `gt-dang-ky_${rong}`);
      if (rong !== 390) return;
      await dienThongTin(t);
      await t.waitForSelector('#login #mat-khau-moi');
      const x = xacMinh(M);
      k('A1 bước "Mã" (chưa biết khách mới hay cũ) KHÔNG gửi ma_gioi_thieu', x.length === 2 && !('ma_gioi_thieu' in x[0].than));
      k('A1 bước Thông tin gửi ma_gioi_thieu = "AB12CD" cùng tên + xung_ho', x[1].than.ma_gioi_thieu === 'AB12CD' && x[1].than.ten === 'Linh' && !!x[1].than.xung_ho, JSON.stringify(x[1].than));
      k('A1 mã sai / POS bỏ qua: App KHÔNG báo gì — đi tiếp sang "Tạo mật khẩu", không có hộp lỗi', (await t.locator('#login .nt-state').count()) === 0);
      await t.fill('#login #ma', '').catch(() => {});
      k('A2 sau đăng ký xong mã rời bộ nhớ (không còn trong kho nào của trình duyệt)', !/AB12CD/i.test(await khoMay(t)));
    });
  }
  them('go-tay-390', { dn: false }, { moi: true }, async ({ t, M }) => { // không qua link: tự gõ, có khoảng trắng + chữ thường + dài quá
    await mo(t, '/dangnhap'); await quaMa(t); await t.waitForSelector('#login #ma-gioi-thieu');
    k('A1 không qua link: ô trống', (await t.inputValue('#login #ma-gioi-thieu')) === '');
    await dienThongTin(t, '  linh88  ');
    await t.waitForSelector('#login #mat-khau-moi');
    k('A1 gõ "  linh88  " → gửi "LINH88" (cắt + in hoa)', xacMinh(M)[1].than.ma_gioi_thieu === 'LINH88', JSON.stringify(xacMinh(M)[1] && xacMinh(M)[1].than));
  });
  them('trong-390', { dn: false }, { moi: true }, async ({ t, M }) => {
    await mo(t, '/dangnhap'); await quaMa(t); await t.waitForSelector('#login #ma-gioi-thieu');
    await dienThongTin(t, '   ');
    await t.waitForSelector('#login #mat-khau-moi');
    k('A1 ô để trống / chỉ khoảng trắng → thân KHÔNG có khoá ma_gioi_thieu', !('ma_gioi_thieu' in xacMinh(M)[1].than), JSON.stringify(xacMinh(M)[1] && xacMinh(M)[1].than));
  });
  them('khach-cu-390', { dn: false }, { moi: false }, async ({ t, M }) => {
    await mo(t, '/moi?ma=ab12cd'); await t.waitForSelector('#login');
    await quaMa(t);
    await t.waitForSelector('#login #mat-khau-moi');
    k('A1 khách CŨ (không qua bước Thông tin): không thấy ô, thân xac-minh không có ma_gioi_thieu', (await t.locator('#login #ma-gioi-thieu').count()) === 0 && xacMinh(M).every((g) => !('ma_gioi_thieu' in g.than)));
  });
  them('da-dang-nhap-390', { dn: true }, { gt: GT }, async ({ t, M }) => {
    await mo(t, '/moi?ma=ab12cd');
    await doi(t, async () => duong(t) === '/trangchu');
    k('A2 đã đăng nhập mở /moi?ma= → về Trang chủ, không có ?ma=, không thấy màn Đăng nhập', duong(t) === '/trangchu' && (await t.locator('#login').count()) === 0);
    k('A2 đã đăng nhập: không gọi xac-minh / xin-ma, mã không ở lại trong kho', xacMinh(M).length === 0 && !M.goi.some((g) => g.duong === '/dang-nhap/xin-ma') && !/AB12CD/i.test(await khoMay(t)));
  });
  them('dang-xuat-roi-dang-ky-390', { dn: true }, { gt: GT, moi: true }, async ({ t, M }) => { // mã nằm ở biến module (không ở kho) → phải thử bằng HÀNH VI: mã của lần mở link trước không được rò sang người đăng ký sau
    await mo(t, '/moi?ma=ab12cd');
    await doi(t, async () => duong(t) === '/trangchu');
    await t.locator('.tabbar .tab').nth(4).click(); // đi trong app (không tải lại trang — tải lại sẽ xoá biến)
    await t.getByText('Đăng xuất', { exact: true }).click();
    await doi(t, async () => (await t.locator('.tabbar .tab').count()) > 0 && (await t.locator('#login').count()) === 0);
    await t.locator('.tabbar .tab').nth(4).click();
    await t.waitForSelector('#login #sdt');
    await quaMa(t);
    await t.waitForSelector('#login #ma-gioi-thieu');
    k('A2 đã đăng nhập mở /moi?ma= rồi Đăng xuất: người ĐĂNG KÝ sau thấy ô Mã giới thiệu TRỐNG (mã không rò qua bộ nhớ phiên)', (await t.inputValue('#login #ma-gioi-thieu')) === '', await t.inputValue('#login #ma-gioi-thieu'));
    await dienThongTin(t);
    await t.waitForSelector('#login #mat-khau-moi');
    k('A2 …và thân xac-minh của người đó KHÔNG có ma_gioi_thieu', !xacMinh(M).some((g) => 'ma_gioi_thieu' in g.than));
  });
  const VC = { id: 21, code: 'CHAOMUNG1', reward_name: 'Voucher chào mừng', discount_type: 'fixed', discount_value: 10000, expires_at: '2027-01-04T23:59:59', status: 'active', mo_ta: 'Giảm 10.000đ cho đơn từ 50.000đ · HSD 04/01/2027', nguon: 'gioi_thieu', kieu: 'tien' };
  for (const rong of [360, 390, 430]) {
    // B1 + B2 + B6: khách MỚI có gửi mã → sau Tạo mật khẩu hiện CHÀO MỪNG + thẻ voucher vừa nhận (voucher mới nhất theo id)
    them(`chao-mung-${rong}`, { rong, dn: false }, { moi: true, vc: [{ ...VC, id: 5, code: 'CU1', mo_ta: 'Giảm 5% — voucher cũ' }, VC] }, async ({ t, M }) => {
      await mo(t, '/moi?ma=ab12cd'); await t.waitForSelector('#login');
      await hoanTatDangKy(t);
      await chaoMungXong(t, M);
      const cm = await t.evaluate(() => ({ h1: document.querySelector('#login h1').innerText.trim(), the: [...document.querySelectorAll('#login .chao-mung .voucher')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()), han: ((document.querySelector('#login .chao-mung .chao-mung-han') || {}).innerText || '').trim(), cau: ((document.querySelector('#login .chao-mung .chao-mung-cau') || {}).innerText || '').trim(), nut: ((document.querySelector('#login .chao-mung .checkout-btn') || {}).innerText || '').trim(), dn: document.querySelectorAll('#login .chao-mung [data-nd]').length, form: !!document.querySelector('#login #mat-khau-moi') }));
      k(`B1 [${rong}] sau Tạo mật khẩu → "Chào mừng anh Linh" (xưng hô + tên), KHÔNG còn ô mật khẩu`, cm.h1 === 'Chào mừng anh Linh' && !cm.form, JSON.stringify([cm.h1, cm.form]));
      k(`B2 [${rong}] đúng MỘT thẻ voucher — voucher MỚI NHẤT (id lớn nhất) với câu của POS nguyên văn, không voucher cũ`, cm.the.length === 1 && /Giảm 10\.000đ cho đơn từ 50\.000đ · HSD 04\/01\/2027/.test(cm.the[0]) && !/voucher cũ/.test(cm.the[0]), JSON.stringify(cm.the));
      k(`B2 [${rong}] dòng hạn "Hạn 04/01/2027 · nằm trong Ví voucher" + câu "Voucher dùng khi đặt món trên App hoặc đọc số điện thoại ở quầy." + nút "Xem Ví voucher"`, cm.han === 'Hạn 04/01/2027 · nằm trong Ví voucher' && cm.cau === 'Voucher dùng khi đặt món trên App hoặc đọc số điện thoại ở quầy.' && cm.nut === 'Xem Ví voucher', JSON.stringify([cm.han, cm.cau, cm.nut]));
      k(`B2 [${rong}] chữ sửa được: có data-nd; không tràn ngang; mẫu không số tiền ở chữ của App`, cm.dn >= 4 && !(await tranNgang(t)) && !/\d\.\d{3}\s*đ/.test(cm.h1 + cm.cau + cm.han + cm.nut));
      k(`B1 [${rong}] ở màn Chào mừng App CHƯA đăng nhập thật: không có khoá token trong máy (token mới chỉ ở bộ nhớ), ví hỏi đúng MỘT lần, chỉ voucher còn dùng được (không ?all=1)`, (await khoaToken(t)) === 0 && M.goi.filter((g) => g.duong === '/voucher').length === 1 && M.goi.filter((g) => g.duong === '/voucher').every((g) => !g.tim), `${await khoaToken(t)} / ${M.goi.filter((g) => g.duong === '/voucher').map((g) => g.tim || '-')}`);
      await chup(t, `gt-chao-mung_${rong}`);
      if (rong !== 390) return;
      await t.locator('#login .chao-mung .checkout-btn').click();
      await doi(t, async () => duong(t) === '/uudai');
      k('B6 (token lưu SAU khi bấm)', (await khoaToken(t)) >= 1);
      k('B6 bấm "Xem Ví voucher" → đã đăng nhập, ở /uudai (Ví voucher), không còn màn Đăng nhập', duong(t) === '/uudai' && (await t.locator('#login').count()) === 0, duong(t));
    });
  }
  them('chao-mung-khong-voucher-390', { dn: false }, { moi: true, vc: [] }, async ({ t, M }) => {
    await mo(t, '/moi?ma=ab12cd'); await t.waitForSelector('#login');
    await hoanTatDangKy(t); await chaoMungXong(t, M);
    const cm = await t.evaluate(() => ({ h1: document.querySelector('#login h1').innerText.trim(), the: document.querySelectorAll('#login .chao-mung .voucher').length, cau: !!document.querySelector('#login .chao-mung .chao-mung-cau'), han: !!document.querySelector('#login .chao-mung .chao-mung-han'), nut: ((document.querySelector('#login .chao-mung .checkout-btn') || {}).innerText || '').trim(), loi: document.querySelectorAll('#login .nt-state').length }));
    k('B3 không có voucher nào → CHỈ lời chào + nút: không thẻ, không câu / dòng hạn về voucher, không hộp lỗi', cm.h1 === 'Chào mừng anh Linh' && cm.the === 0 && !cm.cau && !cm.han && cm.nut === 'Xem Ví voucher' && cm.loi === 0, JSON.stringify(cm));
  });
  them('chao-mung-voucher-loi-390', { dn: false }, { moi: true, vcLoi: true }, async ({ t, M }) => {
    await mo(t, '/moi?ma=ab12cd'); await t.waitForSelector('#login');
    await hoanTatDangKy(t); await chaoMungXong(t, M);
    k('B4 POS lỗi khi hỏi ví voucher → vẫn chào mừng + nút, KHÔNG hộp lỗi, không số bịa', (await t.locator('#login .chao-mung .voucher').count()) === 0 && (await t.locator('#login .nt-state').count()) === 0 && (await t.locator('#login .chao-mung .checkout-btn').count()) === 1);
  });
  them('chao-mung-tai-lai-390', { dn: false }, { moi: true, vc: [VC] }, async ({ t, M }) => { // token mới chỉ ở bộ nhớ → tải lại / Back ở màn Chào mừng = CHƯA đăng nhập, không token mồ côi
    await mo(t, '/moi?ma=ab12cd'); await t.waitForSelector('#login');
    await hoanTatDangKy(t); await chaoMungXong(t, M);
    await t.reload(); await t.waitForSelector('#login');
    k('B1 tải lại ở màn Chào mừng → màn Đăng nhập (chưa đăng nhập), KHÔNG token mồ côi trong máy, không rơi vào App như đã đăng nhập', (await khoaToken(t)) === 0 && (await t.locator('#login').count()) === 1, `${await khoaToken(t)}`);
  });
  for (const [tenCa, chi, dich] of [['menu', 1, '/menu'], ['taikhoan', 4, '/taikhoan']]) {
    them(`chao-mung-roi-bang-tab-${tenCa}-390`, { dn: false }, { moi: true, vc: [VC] }, async ({ t, M }) => { // thanh tab dưới vẫn hiện ở màn Chào mừng → chạm tab = rời màn: tài khoản ĐÃ tạo, phải được đăng nhập (không mất phiên, không về Đăng nhập)
      await mo(t, '/moi?ma=ab12cd'); await t.waitForSelector('#login');
      await hoanTatDangKy(t); await chaoMungXong(t, M);
      await t.locator('.tabbar .tab').nth(chi).click();
      await doi(t, async () => (await t.locator('#login').count()) === 0 && duong(t) === dich);
      k(`B9 chạm tab "${tenCa}" ở màn Chào mừng → tới ${dich}, KHÔNG còn màn Đăng nhập (đã đăng nhập, không bị đẩy về Đăng nhập)`, duong(t) === dich && (await t.locator('#login').count()) === 0, duong(t));
      k(`B9 phiên của tài khoản vừa tạo được LƯU (có khoá token trong máy) — không mất phiên`, (await khoaToken(t)) >= 1, `${await khoaToken(t)}`);
    });
  }
  them('chao-mung-de-sau-390', { dn: false }, { moi: true, vc: [VC] }, async ({ t, M }) => { // "Để sau" → vào Trang chủ (không phải Ví), đã đăng nhập, phiên được lưu
    await mo(t, '/moi?ma=ab12cd'); await t.waitForSelector('#login');
    await hoanTatDangKy(t); await chaoMungXong(t, M);
    await t.locator('#login .chao-mung .otp-re b').click();
    await doi(t, async () => (await t.locator('#login').count()) === 0 && duong(t) === '/trangchu');
    k('B10 bấm "Để sau" → Trang chủ (không vào Ví voucher), không còn màn Đăng nhập, phiên đã lưu', duong(t) === '/trangchu' && (await t.locator('#login').count()) === 0 && (await khoaToken(t)) >= 1, `${duong(t)} / ${await khoaToken(t)}`);
  });
  them('chao-mung-nguon-390', { dn: false }, { moi: true, vc: [{ ...VC, id: 40, code: 'DOI1', mo_ta: 'Giảm 3% — đổi điểm', nguon: 'doi_diem' }, { ...VC, id: 8, code: 'GT1', mo_ta: 'Giảm 7.000đ — quà chào mừng', nguon: 'gioi_thieu' }] }, async ({ t, M }) => {
    await mo(t, '/moi?ma=ab12cd'); await t.waitForSelector('#login');
    await hoanTatDangKy(t); await chaoMungXong(t, M);
    const the = await t.evaluate(() => [...document.querySelectorAll('#login .chao-mung .voucher')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
    k('B7 ví có voucher nguồn "gioi_thieu" (id nhỏ hơn) và voucher khác mới hơn → thẻ chào mừng là voucher của lời mời, không voucher khác', the.length === 1 && /quà chào mừng/.test(the[0]) && !/đổi điểm/.test(the[0]), JSON.stringify(the));
  });
  them('chao-mung-tat-cong-tac-390', { dn: false }, { moi: true, vc: [VC] }, async ({ ctx, t, M }) => {
    await ctx.addInitScript(() => localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 3, gia_tri: { 'hien.dn.cm': false } })));
    await mo(t, '/moi?ma=ab12cd'); await t.waitForSelector('#login');
    await hoanTatDangKy(t);
    await doi(t, async () => duong(t) === '/trangchu');
    k('B8 công tắc hien.dn.cm TẮT → không chào mừng, đăng ký xong về Trang chủ như bản 1', duong(t) === '/trangchu' && (await t.locator('#login .chao-mung').count()) === 0, duong(t));
  });
  them('chao-mung-khong-ma-390', { dn: false }, { moi: true, vc: [VC] }, async ({ t, M }) => {
    await mo(t, '/dangnhap'); await hoanTatDangKy(t);
    await doi(t, async () => duong(t) === '/trangchu');
    k('B5 khách mới KHÔNG điền mã → không chào mừng, về Trang chủ như bản 1 (ví voucher chỉ do App hỏi như mọi khách đã đăng nhập)', duong(t) === '/trangchu' && (await t.locator('#login .chao-mung').count()) === 0 && xacMinh(M).every((g) => !('ma_gioi_thieu' in g.than)), duong(t));
  });
  them('ma-hoa-don-390', { dn: false }, {}, async ({ t, M }) => { // hồi quy K5: ?ma= trên đường dẫn khác /moi vẫn là mã hoá đơn
    await mo(t, '/trangchu?ma=hd123');
    await doi(t, async () => /^\/(uudai|dangnhap)/.test(duong(t)));
    k('K5 /trangchu?ma= vẫn là mã hoá đơn: thanh địa chỉ hết ?ma=, đi Ưu đãi / Đăng nhập, có dòng "mã hoá đơn"', !/[?&]ma=/i.test(t.url()) && /^\/(uudai|dangnhap)/.test(duong(t)), t.url());
  });
  them('chua-dang-nhap-the-390', { dn: false }, { gt: GT }, async ({ t }) => {
    await mo(t, '/trangchu');
    await t.waitForTimeout(400);
    k('A3 chưa đăng nhập: Trang chủ không có thẻ Mời bạn bè', (await t.locator('#home .ref-mini').count()) === 0);
  });

  for (const rong of [360, 390, 430]) {
    // A3: đã đăng nhập, bat:true → Tài khoản + Trang chủ + màn
    them(`bat-${rong}`, { rong, dn: true }, { gt: GT }, async ({ ctx, t, M }) => {
      await gieoChia(ctx, 'ok', 'ok');
      await mo(t, '/trangchu'); await toiXong(t, M);
      await t.waitForSelector('#home .ref-mini');
      k(`A3 [${rong}] Trang chủ có thẻ Mời bạn bè (cuối trang), có data-nd, không tràn ngang`, (await t.locator('#home .ref-mini [data-nd]').count()) >= 2 && !(await tranNgang(t)));
      await chup(t, `gt-the-trangchu_${rong}`);
      if (process.env.LUU_ANH_DIR) await t.locator('#home .ref-mini').screenshot({ path: path.join(process.env.LUU_ANH_DIR, `gt-the_${rong}.png`) });
      await t.locator('#home .ref-mini').click();
      await t.waitForSelector('#referral');
      k(`A3 [${rong}] bấm thẻ → màn /taikhoan/moiban`, duong(t) === '/taikhoan/moiban', duong(t));
      const hop = await t.evaluate(() => ({ ma: (document.querySelector('#referral .ref-code-box .code') || {}).textContent, nhan: (document.querySelector('#referral .ref-code-box .lbl') || {}).textContent, nut: (document.querySelector('#referral .ref-share button') || {}).textContent, note: (document.querySelector('#referral .ref-note') || {}).textContent, so: ((document.querySelector('#referral .ref-line') || {}).innerText || '').replace(/\s+/g, ' ').trim(), cao: parseFloat(getComputedStyle(document.querySelector('#referral .ref-code-box .code')).fontSize), chu: document.querySelector('#referral').innerText }));
      k(`A3 [${rong}] hiện mã "TQD-LINH88" CỠ TO (≥ 28px), nhãn "Mã của bạn", nút "Chia sẻ mã"`, hop.ma === 'TQD-LINH88' && hop.cao >= 28 && /^Mã của bạn$/.test((hop.nhan || '').trim()) && /^Chia sẻ mã$/.test((hop.nut || '').trim()), JSON.stringify([hop.ma, hop.cao, hop.nhan, hop.nut]));
      k(`A3 [${rong}] ô giải thích chữ chung (không số tiền) + dòng "Đã mời: 7 người · Tháng này đã nhận quà: 2 / 5"`, /Bạn bè nhận quà khi tạo tài khoản\. Bạn nhận quà khi bạn bè mua đơn đầu\./.test(hop.note || '') && hop.so === 'Đã mời: 7 người · Tháng này đã nhận quà: 2 / 5', JSON.stringify([hop.note, hop.so]));
      k(`A3 [${rong}] không có số tiền mẫu "20.000đ", không có chữ "nợ"`, !/20\.000|\d\.\d{3}\s*đ/.test(hop.chu) && !/\bnợ\b/i.test(hop.chu));
      k(`A3 [${rong}] màn có data-nd cho chữ, mã (data-nd-khoa pos), số; không tràn ngang`, (await t.locator('#referral [data-nd]').count()) >= 5 && (await t.locator('#referral .ref-code-box [data-nd-khoa="pos"]').count()) >= 1 && !(await tranNgang(t)));
      await chup(t, `gt-man_${rong}`);
      if (rong !== 390) return;
      await bamChia(t);
      const c = await t.evaluate(() => window.__chia);
      k('A3 Chia sẻ (có navigator.share): gọi đúng MỘT lần, câu có mã + link https://tuquyduong.com/moi?ma=TQD-LINH88', c.length === 1 && /TQD-LINH88/.test(c[0].text || '') && /https:\/\/tuquyduong\.com\/moi\?ma=TQD-LINH88/.test((c[0].text || '') + (c[0].url || '')), JSON.stringify(c));
      await t.goBack(); await t.waitForSelector('#home');
      await t.goto(t.url().replace(/\/[^/]*$/, '') + '/taikhoan'); await t.waitForSelector('#account');
      const dong = t.locator('#account .acc-it', { hasText: 'Mời bạn bè' });
      k('A3 Tài khoản có dòng Mời bạn bè (cùng khuôn các dòng khác)', (await dong.count()) === 1);
      await dong.click(); await t.waitForSelector('#referral');
      k('A3 bấm dòng Tài khoản → cùng màn /taikhoan/moiban', duong(t) === '/taikhoan/moiban');
    });
  }
  them('chia-khong-share-390', { dn: true }, { gt: GT }, async ({ ctx, t, M }) => {
    await gieoChia(ctx, 'khong', 'ok');
    await mo(t, '/taikhoan/moiban'); await toiXong(t, M); await t.waitForSelector('#referral .ref-code-box');
    await bamChia(t);
    const c = await t.evaluate(() => window.__chep);
    k('A3 Chia sẻ (không có navigator.share): Sao chép câu + link, báo "Đã sao chép"', c.length === 1 && /TQD-LINH88/.test(c[0]) && /tuquyduong\.com\/moi\?ma=TQD-LINH88/.test(c[0]) && /Đã sao chép/.test(await toast(t)), JSON.stringify(c) + ' / ' + await toast(t));
  });
  them('chia-share-loi-390', { dn: true }, { gt: GT }, async ({ ctx, t, M }) => {
    await gieoChia(ctx, 'loi', 'ok');
    await mo(t, '/taikhoan/moiban'); await toiXong(t, M); await t.waitForSelector('#referral .ref-code-box');
    await bamChia(t);
    k('A3 navigator.share lỗi (không phải Huỷ) → rơi sang Sao chép', (await t.evaluate(() => window.__chep)).length === 1);
  });
  them('chia-huy-390', { dn: true }, { gt: GT }, async ({ ctx, t, M }) => {
    await gieoChia(ctx, 'huy', 'ok');
    await mo(t, '/taikhoan/moiban'); await toiXong(t, M); await t.waitForSelector('#referral .ref-code-box');
    await bamChia(t);
    k('A3 khách bấm Huỷ hộp chia sẻ → im lặng: không sao chép, không báo', (await t.evaluate(() => window.__chep)).length === 0 && (await t.locator('.toast').count()) === 0);
  });
  them('chia-hong-het-390', { dn: true }, { gt: GT }, async ({ ctx, t, M }) => {
    await gieoChia(ctx, 'khong', 'loi');
    await mo(t, '/taikhoan/moiban'); await toiXong(t, M); await t.waitForSelector('#referral .ref-code-box');
    await bamChia(t);
    const tb = await toast(t);
    k('A3 không chia sẻ được, không sao chép được → KHÔNG báo "Đã sao chép" (không báo lưu khi chưa lưu), có báo chưa sao chép được', !/Đã sao chép/.test(tb) && tb.trim().length > 0, tb);
  });
  for (const [ten, gt] of [['bat-false', { ...GT, bat: false }], ['thieu', undefined], ['ma-rong', { ...GT, ma: '' }]]) {
    them(`an-${ten}-390`, { dn: true }, { gt }, async ({ t, M }) => {
      await mo(t, '/trangchu'); await toiXong(t, M); await t.waitForTimeout(300);
      const trangChu = (await t.locator('#home .ref-mini').count()) === 0;
      await t.goto(new URL(t.url()).origin + '/taikhoan'); await t.waitForSelector('#account'); await t.waitForSelector('#account .acc-card');
      const taiKhoan = (await t.locator('#account .acc-it', { hasText: 'Mời bạn bè' }).count()) === 0;
      await t.goto(new URL(t.url()).origin + '/taikhoan/moiban');
      await doi(t, async () => duong(t) === '/taikhoan');
      k(`A3 [${ten}] ẩn hẳn: không thẻ Trang chủ, không dòng Tài khoản; mở thẳng /taikhoan/moiban → về /taikhoan`, trangChu && taiKhoan && duong(t) === '/taikhoan', `tc=${trangChu} tk=${taiKhoan} ${duong(t)}`);
    });
  }
  them('so-khong-phai-so-390', { dn: true }, { gt: { ...GT, da_moi: '7', da_thuong_thang: null, tran_thang: 'x' } }, async ({ t, M }) => {
    await mo(t, '/taikhoan/moiban'); await toiXong(t, M); await t.waitForSelector('#referral .ref-code-box');
    const so = await t.evaluate(() => (document.querySelector('#referral .ref-line') || {}).innerText || '');
    k('A3 số POS không phải số → bỏ cả dòng, không hiện 0 / "NaN" / số bịa', so === '' && !/NaN|undefined/.test(await chu(t, '#referral')), JSON.stringify(so));
  });
  them('mot-so-390', { dn: true }, { gt: { ...GT, da_thuong_thang: null, tran_thang: 5 } }, async ({ t, M }) => {
    await mo(t, '/taikhoan/moiban'); await toiXong(t, M); await t.waitForSelector('#referral .ref-code-box');
    const so = await t.evaluate(() => ((document.querySelector('#referral .ref-line') || {}).innerText || '').replace(/\s+/g, ' ').trim());
    k('C1 thiếu số nào → bỏ phần đó (chỉ còn "Đã mời: 7 người", không "Tháng này…")', so === 'Đã mời: 7 người', JSON.stringify(so));
  });
  them('chia-khong-ten-390', { dn: true }, { gt: GT, ten: '  ' }, async ({ ctx, t, M }) => {
    await gieoChia(ctx, 'ok', 'ok');
    await mo(t, '/taikhoan/moiban'); await toiXong(t, M); await t.waitForSelector('#referral .ref-code-box');
    await bamChia(t);
    const c = await t.evaluate(() => window.__chia);
    k('C2 App chưa có tên khách → câu chia sẻ KHÔNG tên: "Mời bạn dùng App Tứ Quý Đường — nhập mã … " (không "undefined", không mở đầu bằng " mời")', c.length === 1 && c[0].text === 'Mời bạn dùng App Tứ Quý Đường — nhập mã TQD-LINH88 khi tạo tài khoản để nhận quà: https://tuquyduong.com/moi?ma=TQD-LINH88', JSON.stringify(c));
  });
  them('chia-ten-390', { dn: true }, { gt: GT }, async ({ ctx, t, M }) => {
    await gieoChia(ctx, 'ok', 'ok');
    await mo(t, '/taikhoan/moiban'); await toiXong(t, M); await t.waitForSelector('#referral .ref-code-box');
    await bamChia(t);
    const c = await t.evaluate(() => window.__chia);
    k('C2 câu chia sẻ có tên khách: "Linh mời bạn dùng App Tứ Quý Đường — nhập mã TQD-LINH88 khi tạo tài khoản để nhận quà: https://tuquyduong.com/moi?ma=TQD-LINH88"', c.length === 1 && c[0].text === 'Linh mời bạn dùng App Tứ Quý Đường — nhập mã TQD-LINH88 khi tạo tài khoản để nhận quà: https://tuquyduong.com/moi?ma=TQD-LINH88', JSON.stringify(c));
  });

  for (const ca of CA) await ca();
}
