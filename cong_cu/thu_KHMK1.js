#!/usr/bin/env node
// THỬ KH-MK-1 — đăng nhập bằng mật khẩu (Face ID tự điền), mã Zalo chỉ khi cần + bước "Tạo mật khẩu" bắt buộc, Tài khoản › "Mật khẩu & mã PIN"
// (đổi / quên PIN), PIN bắt buộc sau lần nạp đầu (hợp đồng /api/kh v22–v24).
// Phần 1: hàm thuần + đọc nguồn + danh mục (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 360 · 390 · 430 (POS giả của thu_KHMUA1b.js + cửa v22 giả ở đây).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHMK1.js → dòng cuối "n đạt · m hỏng".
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

/** Kho giả (localStorage) — `chan` = mọi thao tác ném như cửa sổ riêng tư. */
const khoGia = (chan = false) => {
  const m = new Map();
  const c = () => { if (chan) throw new Error('chặn'); };
  return { getItem: (x) => { c(); return m.has(x) ? m.get(x) : null; }, setItem: (x, v) => { c(); m.set(x, String(v)); }, removeItem: (x) => { c(); m.delete(x); }, m };
};
const SDT = '0909123456';
const MK = 'traSen2026', MK_CU = 'cu123456', MK_MOI = 'moi98765';
const MA_MOI = ['MAT_KHAU_SAI', 'MAT_KHAU_YEU', 'MAT_KHAU_TRUNG_SDT', 'CAN_MAT_KHAU_CU', 'CAN_PIN_CU'];

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, danh mục');
  const L = await nap('src/luongDangNhap.js');
  const DD = await nap('src/dinhDang.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const DUONG = await nap('src/duongDan.js');
  const CTP = await nap('src/kiemKhop/canTuPos.js');

  await thu('A1 sdtMay / ghiSdtMay / xoaSdtMay: khoá riêng kh_sdt_may, CHỈ số; chưa có → ""', () => {
    const kho = khoGia();
    const truoc = L.sdtMay(kho);
    L.ghiSdtMay(SDT, kho);
    const sau = L.sdtMay(kho), chi = [...kho.m.keys()].join(), giaTri = kho.m.get('kh_sdt_may');
    L.xoaSdtMay(kho);
    return [truoc === '' && sau === SDT && chi === 'kh_sdt_may' && giaTri === SDT && L.sdtMay(kho) === '' && kho.m.size === 0, `${truoc}|${sau}|${chi}|${giaTri}`];
  });
  await thu('A1 kho bị chặn: đọc "" · ghi / xoá không vỡ', () => { const kho = khoGia(true); L.ghiSdtMay(SDT, kho); L.xoaSdtMay(kho); return [L.sdtMay(kho) === '']; });
  await thu('A1 ghi số rỗng / rác → không ghi gì', () => { const kho = khoGia(); L.ghiSdtMay('', kho); L.ghiSdtMay(null, kho); return [kho.m.size === 0]; });
  await thu('A5 luật mật khẩu App: hợp lệ → ""', () => [['traSen2026', 'abc123', 'Tứ Quý 2026'].every((x) => L.kiemMatKhau(x, SDT) === '')]);
  await thu('A5 luật mật khẩu App: < 6 ký tự · toàn một ký tự lặp · > 72 byte → MAT_KHAU_YEU', () => {
    const sai = ['', '12345', 'aaaaaa', '111111', 'ơ'.repeat(40)].filter((x) => L.kiemMatKhau(x, SDT) !== 'MAT_KHAU_YEU');
    return [sai.length === 0, sai.join('|')];
  });
  await thu('A5 luật mật khẩu App: trùng SĐT dạng 0… / bỏ 0 / 84… / +84… → MAT_KHAU_TRUNG_SDT', () => {
    const sai = [SDT, '909123456', '84909123456', '+84909123456'].filter((x) => L.kiemMatKhau(x, SDT) !== 'MAT_KHAU_TRUNG_SDT');
    return [sai.length === 0 && L.kiemMatKhau('0909123457', SDT) === '', sai.join('|')];
  });
  await thu('A5 bước sau mã: chưa có mật khẩu → tạo · có → đặt mới · quên PIN + có mật khẩu → bỏ bước · quên PIN + chưa có → tạo · chưa biết → tạo', () => {
    const b = [[false, false, 'tao'], [true, false, 'datmoi'], [true, true, 'xong'], [false, true, 'tao'], [null, false, 'tao'], [undefined, true, 'tao']];
    const sai = b.filter(([co, q, ra]) => L.buocSauMa(co, q) !== ra);
    return [sai.length === 0, JSON.stringify(sai)];
  });
  await thu('B4 co_pin: true / false giữ · thiếu / null / lạ → null (chưa biết)', () => [L.docCoPin({ co_pin: true }) === true && L.docCoPin({ co_pin: false }) === false
    && L.docCoPin({}) === null && L.docCoPin({ co_pin: null }) === null && L.docCoPin({ co_pin: 'x' }) === null && L.docCoPin(null) === null]);

  const api = docTho('src/api.js');
  k("D1 api.js: dangNhapMatKhau → POST /dang-nhap/mat-khau { sdt, mat_khau }", /dangNhapMatKhau = \(sdt, matKhau\) => goi\('POST', '\/dang-nhap\/mat-khau', \{ sdt, mat_khau: matKhau \}\)/.test(api));
  k("D1 api.js: datMatKhau → PUT /mat-khau, bỏ mat_khau_cu khi không có", /datMatKhau = \(moi, cu\) => goi\('PUT', '\/mat-khau', \{ mat_khau_moi: moi, \.\.\.\(cu \? \{ mat_khau_cu: cu \} : \{\}\) \}\)/.test(api));
  k("D1 api.js: datPin thêm pin_cu chỉ khi có", /datPin = \(pin, pinLai, pinCu\) => goi\('PUT', '\/pin', \{ pin, pin_lai: pinLai, \.\.\.\(pinCu \? \{ pin_cu: pinCu \} : \{\}\) \}\)/.test(api));
  k('D1 api.js: không thêm lối fetch (vẫn đúng 2 chỗ: goiThat, goiKho)', (api.match(/\bfetch\(/g) || []).length === 2);
  const cua = (c) => CTP.CAN_TU_POS.find((x) => x.cua === c && x.co === true && !x.truong.length);
  const truong = (t) => CTP.CAN_TU_POS.find((x) => x.cua === 'GET /toi' && x.truong.includes(t));
  k('D2 canTuPos: POST /dang-nhap/mat-khau, PUT /mat-khau co: true', !!cua('POST /dang-nhap/mat-khau') && !!cua('PUT /mat-khau'));
  k('D2 canTuPos: GET /toi khach.co_mat_khau (co: true) · khach.co_pin (co: true — hợp đồng v26 đã có, KH-MUA-3)', !!truong('khach.co_mat_khau') && truong('khach.co_mat_khau').co === true
    && !!truong('khach.co_pin') && truong('khach.co_pin').co === true);
  await thu('D3 mã lỗi mới: POS không kèm lời → câu danh mục riêng (không câu chung) · có lời → nguyên lời', () => {
    const chung = ND.nd('loi.chung');
    const sai = MA_MOI.filter((c) => { const x = DD.loiTheoCode(c, ''); return !x || x === chung || x !== ND.nd(`loi.${c}`); });
    return [sai.length === 0 && DD.loiTheoCode('MAT_KHAU_SAI', 'Lời POS') === 'Lời POS', sai.join(',')];
  });
  const r = DUONG.docDuongDan('/taikhoan/matkhau');
  k('B Đường /taikhoan/matkhau: trang matkhau, tab taikhoan, cần đăng nhập, cha /taikhoan', r.trang === 'matkhau' && r.tab === 'taikhoan' && r.canDN === true && r.cha === '/taikhoan', JSON.stringify(r));
  k('B (KH-CHAN-TRANG-3, chủ quán 12.12 09:20) /taikhoan mở cho vãng lai (màn rút gọn có thẻ mời Đăng nhập) — các ca vào Đăng nhập từ tab Tài khoản bấm thẻ mời', DUONG.docDuongDan('/taikhoan').canDN === false);
  k('E1 kiemDanhMuc sạch', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));
  const TEP = ['src/pages/DangNhap.jsx', 'src/pages/MatKhauPin.jsx', 'src/components/PinSheet.jsx', 'src/components/PinBatBuoc.jsx', 'src/pages/TaiKhoan.jsx'];
  const theo = new Set(IDX.DANH_MUC.map((m) => m.khoa));
  const la = [];
  for (const f of TEP) for (const m of docTho(f).matchAll(/(?:nd|ndDau|ndPhan|ndHien)\(\s*'(\w+\.[\w.]+)'|\bk="(\w+\.[\w.]+)"|(?:ten|phu|khoaTieuDe)="(\w+\.[\w.]+)"/g)) { const x = m[1] || m[2] || m[3]; if (!theo.has(x)) la.push(`${f}:${x}`); }
  k('E1 mọi khoá nội dung dùng ở màn đăng nhập / Mật khẩu & PIN / bảng PIN có trong danh mục', la.length === 0 && docTho('src/pages/MatKhauPin.jsx').length > 0, la.join(', '));
  const H = require(path.join(GOC, 'cong_cu/ha_no_chu.js'));
  const du = TEP.concat(['src/luongDangNhap.js']).filter((f) => !docTho(f) || H.demChuCung(docTho(f)) > 0);
  k('E1 không chữ tiếng Việt viết thẳng ở các tệp đổi / mới (đếm = 0)', du.length === 0, du.join(', '));
  const css = docTho('src/giaoDien/mat_khau.css');
  const boChu = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  const chon = [...boChu(css).matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()).filter((s) => !s.startsWith('@'));
  k('E2 mat_khau.css có, mọi bộ chọn dùng lớp tiền tố mk-, nhập ở main.jsx', css.length > 0 && chon.length > 0 && chon.every((s) => s.split(',').every((p) => /\.mk-/.test(p))) && /import '\.\/giaoDien\/mat_khau\.css'/.test(docTho('src/main.jsx')), chon.filter((s) => !/\.mk-/.test(s)).join(' | '));
  const nguonCam = ['src/luongDangNhap.js', 'src/pages/DangNhap.jsx', 'src/pages/MatKhauPin.jsx', 'src/api.js'].map(docTho).join('\n');
  k('Cấm: không console.log, không ghi mật khẩu vào kho (setItem cạnh matKhau / mat_khau)', !/console\.log/.test(nguonCam) && !/setItem\([^)]*(mat_?[kK]hau|matKhau)/.test(nguonCam));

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

// ── POS giả cho cửa v22 (đè lên POS giả của thu_KHMUA1b.js; cửa khác chuyển tiếp kèm tok-A nếu token còn hợp lệ) ──
const KHACH = (M) => ({ sdt: SDT, ten: 'Linh', ngay_tao: '2026-10-30T08:00:00', xung_ho: 'chi', dia_chi: null, ngay_sinh: null, qr: 'QR', hang: null, so_du_vi: M.vi,
  co_mat_khau: M.coMkHien !== undefined ? M.coMkHien : M.coMk, ...(M.coPin !== undefined ? { co_pin: M.coPin } : {}) });
const NAP = { ma: 'NAP1', so_hd: 'APP0101', ngay: '2026-10-30T20:31:00', tong: 200000, da_tra: 200000, trang_thai: 'completed', thanh_toan: null, tien_trinh: 'xong', qr: null,
  tien_ve_cho_doi_soat: false, mon: [{ ma: null, loai: 'nap', ten: '💳 Nạp 200.000đ → vào tài khoản 200.000đ', so_luong: 1, don_gia: 200000, thanh_tien: 200000, ghi_chu: null }],
  cach_tra: 'qr', giu_vi: 0, con_lai: 200000, kenh: 'app', cach_nhan: 'tai_quan', tra: [], so_mon: 1, mon_dau: null, giam: [], giao: null, hoa_don: [] };
const CONG_KHAI = ['/hang', '/gio-vang', '/gio-hoat-dong', '/chuong-trinh', '/quang-cao', '/goi-nap', '/menu'];
function taoM(them = {}) {
  return { tok: new Set(['tok-A']), vuaMa: new Set(), so: 0, goi: [], coMk: true, mk: MK, pin: '', pinKhoa: false, vi: 0, moi: false, khoa: false, ...them };
}
async function giaPos(ctx, M) {
  await ctx.route(/\/api\/kh\//, async (r) => {
    const req = r.request(), duong = new URL(req.url()).pathname.slice('/api/kh'.length), pt = req.method();
    let than = {}; try { than = JSON.parse(req.postData() || '{}'); } catch { /* không thân */ }
    const tok = ((req.headers().authorization || '').match(/^Bearer (.+)$/) || [])[1] || '';
    M.goi.push({ pt, duong, than, tok });
    const json = (st, o) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
    const loi = (st, code) => json(st, { error: `Lời POS: ${code}`, code });
    const moi = (vuaMa) => { const x = `tok-${++M.so}`; M.tok.add(x); if (vuaMa) M.vuaMa.add(x); return x; };
    if (CONG_KHAI.includes(duong)) return r.fallback();
    if (duong === '/dang-nhap/mat-khau' && pt === 'POST') {
      if (M.khoa) return json(429, { error: 'Bạn thử sai quá nhiều lần, thử lại sau 900 giây', code: 'QUA_NHIEU_LAN' });
      if (M.loiKhac) return json(400, { error: 'Số điện thoại chưa đúng dạng', code: 'SDT_KHONG_HOP_LE' });
      if (than.sdt === SDT && M.coMk && than.mat_khau === M.mk) return json(200, { success: true, token: moi(false), khach: KHACH(M) });
      return json(400, { error: 'Số này không tồn tại trong hệ thống', code: 'MAT_KHAU_SAI' }); // lời POS giả CỐ Ý lộ — App phải thay bằng câu chung
    }
    if (duong === '/dang-nhap/xin-ma') return json(200, { success: true, lay_ma_tai_quay: false });
    if (duong === '/dang-nhap/xac-minh') {
      if (M.moi && !than.ten) return loi(400, 'CAN_TEN');
      if (M.moi) { M.moi = false; M.coMk = false; M.mk = ''; }
      return json(200, { success: true, token: moi(true), khach: KHACH(M) });
    }
    if (!M.tok.has(tok)) return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
    if (duong === '/toi' && pt === 'GET') return json(200, { success: true, khach: KHACH(M) });
    if (duong === '/gia-han') return json(200, { success: true, token: tok, het_han: '2027-01-30T08:00:00' });
    if (duong === '/mat-khau' && pt === 'PUT') {
      const mk = than.mat_khau_moi;
      if (typeof mk !== 'string' || mk.length < 6 || /^(.)\1*$/.test(mk)) return loi(400, 'MAT_KHAU_YEU');
      if ([SDT, SDT.slice(1), '84' + SDT.slice(1), '+84' + SDT.slice(1)].includes(mk)) return loi(400, 'MAT_KHAU_TRUNG_SDT');
      if (M.coMk) {
        if ('mat_khau_cu' in than) { if (than.mat_khau_cu !== M.mk) return loi(400, 'MAT_KHAU_SAI'); } else if (!M.vuaMa.has(tok)) return loi(400, 'CAN_MAT_KHAU_CU');
      }
      M.mk = mk; M.coMk = true; M.coMkHien = undefined; M.tok.clear(); M.vuaMa.clear();
      return json(200, { success: true, token: moi(false) });
    }
    if (duong === '/pin' && pt === 'PUT') {
      if (!/^\d{4}$/.test(than.pin || '') || than.pin !== than.pin_lai) return loi(400, 'PIN_KHONG_HOP_LE');
      if (M.pin) {
        if ('pin_cu' in than) { if (M.pinKhoa) return loi(423, 'PIN_DANG_KHOA'); if (than.pin_cu !== M.pin) return loi(400, 'PIN_SAI'); } else if (!M.vuaMa.has(tok)) return loi(400, 'CAN_PIN_CU');
      }
      M.pin = than.pin; if (M.coPin !== undefined) M.coPin = true;
      return json(200, { success: true });
    }
    if (duong === '/don/NAP1' && pt === 'GET') return json(200, { success: true, don: NAP });
    if (duong === '/vi' && pt === 'GET') return json(200, { success: true, trang: 1, con_nua: false, data: M.daNap ? [{ ngay: '2026-10-30T20:31:00', loai: 'nap', so_tien: 200000, thuong: 0, ma_don: 'NAP1', ghi_chu: 'Nạp tiền' }] : [] });
    return r.fallback({ headers: { ...req.headers(), authorization: 'Bearer tok-A' } });
  });
}

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, doiChu, tranNgang, chup } = await dungMay(pw, k);
  const CA = [];
  const them = (ten, opt, M0, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, { gio: [], ...opt }, async (a) => { const M = taoM(M0); if (opt.dn === false) M.tok.clear(); await giaPos(a.ctx, M); await f({ ...a, M }); await khongLuuBiMat(a.t, ten); })); };
  const kho = (t, x) => t.evaluate((kh) => localStorage.getItem(kh), x);
  const url = (t) => { const u = new URL(t.url()); return u.pathname + u.search; };
  const goiCua = (M, d, pt) => M.goi.filter((g) => g.duong === d && (!pt || g.pt === pt));
  const nhapPin = async (t, pin) => { for (const c of pin) await t.locator('.pin-pad button', { hasText: new RegExp(`^${c}$`) }).click(); await t.locator('.pin-pad button.pin-ok').click(); };
  const tieuDePin = (t) => chu(t, '.pin-sheet h3');
  const khongLuuBiMat = async (t, ten) => {
    const s = await t.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage })).catch(() => '');
    k(`Cấm [${ten}] không có mật khẩu / PIN mới trong localStorage / sessionStorage`, ![MK, MK_CU, MK_MOI, '2580', 'mat_khau'].some((x) => s.includes(x)));
  };
  const dangNhapMk = async (t, mk = MK) => {
    await t.waitForSelector('#login #mat-khau');
    if (await t.locator('#login #sdt').count()) await t.fill('#login #sdt', SDT);
    await t.fill('#login #mat-khau', mk);
    await t.locator('#login .checkout-btn', { hasText: 'Đăng nhập' }).click();
  };
  const quaMa = async (t) => { // từ màn Đăng nhập (máy mới, SĐT đã gõ) → mã
    await t.getByText('Nhận mã qua Zalo', { exact: true }).first().click();
    await t.waitForSelector('#login #ma'); await t.fill('#login #ma', '123456');
    await t.locator('#login .checkout-btn', { hasText: 'Xác nhận' }).click();
  };

  for (const rong of [360, 390, 430]) {
    // A2 + A4 + A6 + A1 + A3: máy mới đăng nhập mật khẩu
    them(`may-moi-${rong}`, { rong, dn: false }, {}, async ({ t, M }) => {
      await mo(t, '/dangnhap?tiep=%2Ftaikhoan');
      await t.waitForSelector('#login #mat-khau');
      const o = await t.evaluate(() => { const s = document.querySelector('#login #sdt'), m = document.querySelector('#login #mat-khau'); return { st: s && s.type, sa: s && s.autocomplete, sn: s && s.name, mt: m && m.type, ma: m && m.autocomplete, form: !!(m && m.form) }; });
      k(`A2 [${rong}] ô SĐT tel/username/username · ô mật khẩu password/current-password · trong form`, o.st === 'tel' && o.sa === 'username' && o.sn === 'username' && o.mt === 'password' && o.ma === 'current-password' && o.form, JSON.stringify(o));
      k(`A2 [${rong}] tiêu đề "Đăng nhập", câu hỏi khách mới + nút "Nhận mã qua Zalo"`, /^Đăng nhập$/.test((await chu(t, '#login h1')).trim()) && /Khách mới, máy mới chưa đặt mật khẩu, hoặc quên mật khẩu\?/.test(await chu(t, '#login')) && (await t.getByText('Nhận mã qua Zalo', { exact: true }).count()) === 1);
      await t.fill('#login #mat-khau', 'abc');
      await t.locator('#login .mk-hien').click();
      k(`A2 [${rong}] "Hiện" → ô thành chữ thường, nút ghi "Ẩn"`, (await t.locator('#login #mat-khau').getAttribute('type')) === 'text' && (await chu(t, '#login .mk-hien')).trim() === 'Ẩn');
      await t.locator('#login .mk-hien').click();
      k(`A2 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `dn-may-moi_${rong}`);
      if (rong !== 390) return;
      await dangNhapMk(t, 'saiSai99');
      k('A4 MAT_KHAU_SAI → MỘT câu chung "Số điện thoại hoặc mật khẩu chưa đúng", KHÔNG lời POS (lộ số tồn tại)', await doiChu(t, '#login .nt-state', /Số điện thoại hoặc mật khẩu chưa đúng/) && !/không tồn tại/.test(await chu(t, '#login')));
      k('A2 thân POST /dang-nhap/mat-khau = { sdt, mat_khau }', JSON.stringify(goiCua(M, '/dang-nhap/mat-khau')[0].than) === JSON.stringify({ sdt: SDT, mat_khau: 'saiSai99' }));
      M.khoa = true; await dangNhapMk(t, MK);
      k('A4 429 → hiện lời POS (có số giây)', await doiChu(t, '#login .nt-state', /thử lại sau 900 giây/));
      M.khoa = false; M.loiKhac = true; await dangNhapMk(t, MK);
      k('A4 mã khác → nguyên lời POS', await doiChu(t, '#login .nt-state', /Số điện thoại chưa đúng dạng/));
      M.loiKhac = false; await dangNhapMk(t, MK);
      k('A2 đúng mật khẩu → vào App, về đúng chỗ định vào (/taikhoan)', await doi(t, async () => url(t) === '/taikhoan'), url(t));
      k('A1/A6 đăng nhập xong máy nhớ số (kh_sdt_may = SĐT), token mới đã lưu', (await kho(t, 'kh_sdt_may')) === SDT && (await kho(t, 'kh_token')) === 'tok-1');
      // A1: Đăng xuất GIỮ số → A3
      await t.getByText('Đăng xuất', { exact: true }).click();
      await doi(t, async () => url(t) === '/trangchu');
      k('A1 "Đăng xuất" giữ kh_sdt_may', (await kho(t, 'kh_sdt_may')) === SDT);
      await mo(t, '/dangnhap');
      await t.waitForSelector('#login #mat-khau');
      const a3 = await t.evaluate(() => { const an = document.querySelector('#login input[autocomplete="username"]'); return { an: an && an.value, hien: an ? an.offsetParent !== null && an.getBoundingClientRect().height > 2 : null, tel: document.querySelectorAll('#login input[type="tel"]:not([autocomplete="username"])').length, mk: document.querySelectorAll('#login input[type="password"]').length, ac: document.querySelector('#login #mat-khau').autocomplete }; });
      k('A3 máy đã dùng: ô username ẩn mang số · đúng một ô mật khẩu current-password · không ô SĐT hiện', a3.an === SDT && a3.hien === false && a3.mk === 1 && a3.ac === 'current-password' && a3.tel === 0, JSON.stringify(a3));
      k('A3 sau Đăng xuất (tên đã xoá) → "Chào bạn" + số che "090 xxx 3456" + "Không phải bạn?" + "Quên mật khẩu?"', /^Chào bạn$/.test((await chu(t, '#login h1')).trim()) && /090 xxx 3456/.test(await chu(t, '#login')) && /Không phải bạn\?/.test(await chu(t, '#login')) && /Quên mật khẩu\?/.test(await chu(t, '#login')));
      await chup(t, 'dn-may-da-dung_390');
      await dangNhapMk(t, MK);
      k('A3 đăng nhập chỉ bằng mật khẩu (số lấy từ máy)', await doi(t, async () => url(t) === '/trangchu') && JSON.stringify(goiCua(M, '/dang-nhap/mat-khau').pop().than) === JSON.stringify({ sdt: SDT, mat_khau: MK }), url(t));
      // D1: máy khác đổi mật khẩu → token cũ 401 → đăng nhập lại ở A3, tên còn (hết phiên không xoá)
      await doi(t, async () => !!(await kho(t, 'kh_tom_tat'))); // tiền đề "tên còn nhớ": bản tóm tắt đã ghi xong trên máy (KH-CHAN-TRANG-3: không còn chuyển trang ngay khi 401 ở Tài khoản → không dựa vào đua giờ)
      M.tok.clear();
      await mo(t, '/taikhoan');
      await doi(t, async () => /^\/(trangchu|dangnhap)/.test(url(t)) || ((await t.locator('#account .the-moi').count()) === 1 && (await kho(t, 'kh_token')) === null)); // KH-CHAN-TRANG-3: 401 ở Tài khoản → màn rút gọn (chờ App dọn xong phiên)
      await mo(t, '/dangnhap');
      k('D1 401 (máy khác đổi mật khẩu) → màn đăng nhập "Chào chị Linh" (tên còn nhớ)', await doiChu(t, '#login h1', /^Chào chị Linh$/), await chu(t, '#login h1'));
      await t.getByText('Không phải bạn?', { exact: true }).click();
      k('A1 "Không phải bạn?" → xoá số, về máy mới (ô SĐT trống hiện)', await doi(t, async () => (await t.locator('#login #sdt').count()) === 1) && (await kho(t, 'kh_sdt_may')) === null && (await t.locator('#login #sdt').inputValue()) === '');
    });

    // A5: khách mới — mã → thông tin → TẠO MẬT KHẨU bắt buộc
    them(`khach-moi-${rong}`, { rong, dn: false }, { moi: true }, async ({ t, M }) => {
      await mo(t, '/dangnhap');
      await t.waitForSelector('#login #sdt'); await t.fill('#login #sdt', SDT);
      await quaMa(t);
      await t.waitForSelector('#login #ten');
      await t.fill('#login #ten', 'Linh'); await t.locator('#login .xh', { hasText: 'chị' }).click();
      await t.locator('#login label.dy-o input').check(); // KH-IOS-WEB-2: đăng ký phải đánh ô đồng ý Chính sách riêng tư
      await t.locator('#login .checkout-btn', { hasText: 'Hoàn tất' }).click();
      k(`A5 [${rong}] khách mới sau thông tin → "Tạo mật khẩu", không ✕`, await doiChu(t, '#login h1', /^Tạo mật khẩu$/) && (await t.locator('#login .dn-hd').count()) === 0, await chu(t, '#login h1'));
      const o = await t.evaluate(() => ({ ac: document.querySelector('#login #mat-khau-moi') && document.querySelector('#login #mat-khau-moi').autocomplete, an: (document.querySelector('#login input[autocomplete="username"]') || {}).value }));
      k(`A5 [${rong}] ô new-password + ô username ẩn mang số; luật dưới ô; không "Để sau"`, o.ac === 'new-password' && o.an === SDT && /Ít nhất 6 ký tự, không dùng số điện thoại/.test(await chu(t, '#login')) && !/Để sau/.test(await chu(t, '#login')), JSON.stringify(o));
      k(`A5 [${rong}] token sau mã CHƯA ghi vào máy (chỉ bộ nhớ) khi chưa tạo mật khẩu`, (await kho(t, 'kh_token')) === null);
      k(`A5 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `dn-tao-mk_${rong}`);
      if (rong !== 390) return;
      const nut = t.locator('#login .checkout-btn', { hasText: 'Lưu mật khẩu & vào App' });
      await t.fill('#login #mat-khau-moi', '12345'); await t.fill('#login #mat-khau-lai', '12345'); await nut.click();
      k('A5 luật App: < 6 ký tự → câu danh mục, KHÔNG gửi PUT /mat-khau', await doiChu(t, '#login .nt-state', /ít nhất 6 ký tự/i) && goiCua(M, '/mat-khau').length === 0, await chu(t, '#login .nt-state'));
      await t.fill('#login #mat-khau-moi', '+84909123456'); await t.fill('#login #mat-khau-lai', '+84909123456'); await nut.click();
      k('A5 luật App: trùng SĐT (+84…) → câu danh mục, KHÔNG gửi', await doiChu(t, '#login .nt-state', /số điện thoại/i) && goiCua(M, '/mat-khau').length === 0, await chu(t, '#login .nt-state'));
      await t.fill('#login #mat-khau-moi', MK); await t.fill('#login #mat-khau-lai', MK); await nut.click();
      k('A5 → vào App', await doi(t, async () => url(t) === '/trangchu'), url(t));
      const put = goiCua(M, '/mat-khau', 'PUT');
      k('A5 thân PUT /mat-khau = { mat_khau_moi } (không mật khẩu cũ), gửi bằng token vừa xác minh', put.length === 1 && JSON.stringify(put[0].than) === JSON.stringify({ mat_khau_moi: MK }) && M.vuaMa.size === 0 && put[0].tok === 'tok-1', JSON.stringify(put));
      k('A5/D1 token MỚI được lưu và dùng cho lượt sau', (await kho(t, 'kh_token')) === 'tok-2' && await doi(t, async () => goiCua(M, '/toi').some((g) => g.tok === 'tok-2')));
      k('A6 máy nhớ số sau đăng nhập bằng mã', (await kho(t, 'kh_sdt_may')) === SDT);
    });
  }

  // A5 khách CŨ quên mật khẩu → "Đặt mật khẩu mới"; Back của máy ở bước này → xoá token tạm
  them('quen-mk-back', { dn: false }, {}, async ({ t, M }) => {
    await mo(t, '/trangchu'); // vào Đăng nhập TỪ TRONG App (không t.goto): Back của máy ở cùng trang — bộ nhớ trang (token tạm) còn, phải do App tự xoá
    await t.locator('.tab', { hasText: 'Tài khoản' }).first().click();
    await t.locator('#account .the-moi .nut').click(); // KH-CHAN-TRANG-3: Tài khoản rút gọn → thẻ mời Đăng nhập
    await t.waitForSelector('#login #sdt'); await t.fill('#login #sdt', SDT);
    await quaMa(t);
    k('A5 đã có mật khẩu mà vào bằng mã → "Đặt mật khẩu mới" (bắt buộc)', await doiChu(t, '#login h1', /^Đặt mật khẩu mới$/), await chu(t, '#login h1'));
    await t.goBack();
    k('A5 Back của máy ở bước mật khẩu → về bước 1 (vẫn màn Đăng nhập, "Đăng nhập", ô SĐT), máy không có token', await doi(t, async () => /^\/dangnhap/.test(url(t)) && /^Đăng nhập$/.test((await chu(t, '#login h1')).trim()) && (await t.locator('#login #sdt').count()) === 1) && (await kho(t, 'kh_token')) === null, `${url(t)} ${await chu(t, '#login h1')}`);
    // lần hai: tới bước mật khẩu rồi RỜI màn bằng thanh tab (màn Đăng nhập bị gỡ) — token tạm cũng phải bỏ
    await quaMa(t);
    await doiChu(t, '#login h1', /^Đặt mật khẩu mới$/);
    await t.locator('.tab', { hasText: 'Menu' }).first().click(); await doi(t, async () => url(t).startsWith('/menu')); await t.waitForTimeout(400);
    await t.locator('.tab', { hasText: 'Trang chủ' }).first().click(); await doi(t, async () => url(t).startsWith('/trangchu'));
    const truoc = M.goi.filter((g) => /^tok-[12]$/.test(g.tok)).length;
    // Menu còn mới thì không gọi lại /menu → tua đồng hồ quá 5 phút rồi vào Menu: /menu (token tuỳ chọn) PHẢI đi không token
    const soMenu = goiCua(M, '/menu').length;
    await t.clock.fastForward('06:00');
    await t.locator('.tab', { hasText: 'Menu' }).first().click();
    const coMenu = await doi(t, async () => goiCua(M, '/menu').length > soMenu);
    k('A5 token tạm bị xoá (Back lẫn rời màn): /menu gọi lại KHÔNG mang token', coMenu && goiCua(M, '/menu').slice(soMenu).every((g) => g.tok === ''), JSON.stringify(goiCua(M, '/menu').slice(soMenu).map((g) => g.tok)));
    await t.locator('.tab', { hasText: 'Tài khoản' }).first().click();
    k('A5 chưa tạo mật khẩu → chưa đăng nhập (Tài khoản hiện màn rút gọn có thẻ mời Đăng nhập — KH-CHAN-TRANG-3), không lượt nào mang token tạm, máy không có token', await doi(t, async () => url(t) === '/taikhoan' && (await t.locator('#account .the-moi').count()) === 1) && M.goi.filter((g) => /^tok-[12]$/.test(g.tok)).length === truoc && (await kho(t, 'kh_token')) === null, url(t));
  });

  // B3 + 1a: quên PIN khi CHƯA có mật khẩu — đặt PIN TRƯỚC (token còn quyền "vừa xác minh"), rồi mới tạo mật khẩu (PUT /mat-khau làm mất quyền đó — v22)
  them('quen-pin-chua-mk', {}, { coMk: false, mk: '', coPin: true, pin: '1111' }, async ({ t, M }) => {
    await mo(t, '/taikhoan/matkhau');
    await t.getByText('Quên mã PIN', { exact: true }).click();
    await t.waitForSelector('#matkhau #ma'); await t.fill('#matkhau #ma', '123456'); await t.locator('#matkhau button', { hasText: 'Xác nhận' }).click();
    k('B3 quên PIN + chưa có mật khẩu → bảng PIN MỚI ngay sau mã (không hỏi PIN cũ)', await doi(t, async () => /PIN mới/.test(await tieuDePin(t))), await tieuDePin(t));
    await nhapPin(t, '2580'); await nhapPin(t, '2580');
    k('B3 POS nhận PIN mới không pin_cu (token vừa xác minh)', await doiChu(t, '.pin-sheet', /Đã lưu mã PIN/) && M.pin === '2580' && !('pin_cu' in goiCua(M, '/pin').pop().than), await chu(t, '.pin-sheet'));
    await t.locator('.pin-sheet button', { hasText: 'Xong' }).click();
    k('1a sau đặt PIN → khối tạo mật khẩu hiện (chưa có mật khẩu)', await doi(t, async () => (await t.locator('#q-mk-moi').count()) === 1));
    await t.fill('#q-mk-moi', MK_MOI); await t.fill('#q-mk-lai', MK_MOI);
    await t.locator('form', { has: t.locator('#q-mk-moi') }).locator('button[type=submit]').click();
    const thuTu = M.goi.filter((g) => g.pt === 'PUT' && (g.duong === '/pin' || g.duong === '/mat-khau')).map((g) => g.duong).join(',');
    k('1a tạo mật khẩu xong; thứ tự PUT /pin rồi PUT /mat-khau; token mới lưu', await doi(t, async () => M.mk === MK_MOI && (await kho(t, 'kh_token')) === [...M.tok][0]) && /^\/pin,\/mat-khau$/.test(M.goi.filter((g) => g.pt === 'PUT' && (g.duong === '/pin' || g.duong === '/mat-khau')).map((g) => g.duong).join(',')), thuTu);
  });
  // K5: đăng nhập bằng mã xong (qua bước mật khẩu) → Back MỘT lần về trang trước (không "chết" ở /dangnhap)
  them('back-sau-dang-nhap', { dn: false }, {}, async ({ t }) => {
    await mo(t, '/trangchu');
    await t.locator('.tab', { hasText: 'Tài khoản' }).first().click();
    await t.locator('#account .the-moi .nut').click(); // KH-CHAN-TRANG-3: Tài khoản rút gọn → thẻ mời Đăng nhập
    await t.waitForSelector('#login #sdt'); await t.fill('#login #sdt', SDT);
    await quaMa(t);
    await doiChu(t, '#login h1', /^Đặt mật khẩu mới$/);
    await t.fill('#login #mat-khau-moi', MK_MOI); await t.fill('#login #mat-khau-lai', MK_MOI); await t.locator('#login .checkout-btn').click();
    k('K5 đăng nhập bằng mã + đặt mật khẩu → vào đúng chỗ định vào (/taikhoan)', await doi(t, async () => url(t) === '/taikhoan'), url(t));
    await t.goBack();
    k('K5 Back MỘT lần sau đăng nhập → về /taikhoan (mục Tài khoản rút gọn trước khi bấm Đăng nhập — KH-CHAN-TRANG-3; mục lịch sử đệm của bước mật khẩu đã gỡ)', await doi(t, async () => url(t) === '/taikhoan'), url(t));
    await t.goBack();
    k('K5 Back lần hai → /trangchu (không còn mục đệm nào khác)', await doi(t, async () => url(t) === '/trangchu'), url(t));
  });
  them('quen-pin-bo-bang', {}, { coMk: false, mk: '', coPin: true, pin: '1111' }, async ({ t }) => {
    await mo(t, '/taikhoan/matkhau');
    await t.getByText('Quên mã PIN', { exact: true }).click();
    await t.waitForSelector('#matkhau #ma'); await t.fill('#matkhau #ma', '123456'); await t.locator('#matkhau button', { hasText: 'Xác nhận' }).click();
    await doi(t, async () => /PIN mới/.test(await tieuDePin(t)));
    await t.mouse.click(5, 5);
    await doi(t, async () => (await t.locator('.pin-sheet').count()) === 0);
    await t.waitForTimeout(300);
    k('K5 quên PIN: chạm nền bỏ bảng (chưa đặt PIN) → KHÔNG sang bước tạo mật khẩu', (await t.locator('.pin-sheet').count()) === 0 && (await t.locator('#q-mk-moi').count()) === 0);
  });
  them('khoa-pin-o-bang-dat', {}, { pin: '1111', pinKhoa: true }, async ({ t }) => {
    await mo(t, '/taikhoan/matkhau');
    await t.getByText('Đặt mã PIN', { exact: true }).click();
    await nhapPin(t, '2580'); await nhapPin(t, '2580');
    await doi(t, async () => /PIN đang dùng|PIN hiện tại/.test(await tieuDePin(t)));
    await nhapPin(t, '1111');
    k('K4 PIN_DANG_KHOA khi đặt (không phải đổi) → bảng KHÔNG đóng im lặng: lời POS hiện trong bảng', await doiChu(t, '.pin-sheet .pin-msg', /Lời POS: PIN_DANG_KHOA/), await chu(t, '.pin-sheet'));
  });

  // B1 + B2: Tài khoản › Mật khẩu & mã PIN — đổi mật khẩu
  for (const rong of [360, 390, 430]) {
    them(`doi-mk-${rong}`, { rong }, { mk: MK_CU, coPin: true, pin: '1111' }, async ({ t, M }) => {
      await mo(t, '/taikhoan');
      await t.getByText('Mật khẩu & mã PIN', { exact: true }).waitFor();
      await chup(t, `tai-khoan_${rong}`);
      await t.getByText('Mật khẩu & mã PIN', { exact: true }).click();
      k(`B1 [${rong}] Tài khoản › "Mật khẩu & mã PIN" → /taikhoan/matkhau`, await doi(t, async () => url(t) === '/taikhoan/matkhau'), url(t));
      await t.waitForSelector('#matkhau #mk-cu');
      const o = await t.evaluate(() => ({ cu: document.querySelector('#mk-cu').autocomplete, moi: document.querySelector('#mk-moi').autocomplete }));
      k(`B2 [${rong}] có mật khẩu → ô hiện tại current-password + ô mới new-password + "Đổi mật khẩu"; PIN: Đổi + Quên, không "Đặt mã PIN"`, o.cu === 'current-password' && o.moi === 'new-password' && /Đổi mật khẩu/.test(await chu(t, '#matkhau')) && /Đổi mã PIN/.test(await chu(t, '#matkhau')) && /Quên mã PIN/.test(await chu(t, '#matkhau')) && !/Đặt mã PIN/.test(await chu(t, '#matkhau')), JSON.stringify(o));
      k(`B [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `mat-khau-pin_${rong}`);
      if (rong !== 390) return;
      await t.fill('#mk-cu', 'saiSai99'); await t.fill('#mk-moi', MK_MOI); await t.fill('#mk-lai', MK_MOI);
      await t.locator('#matkhau button', { hasText: 'Đổi mật khẩu' }).click();
      k('B2 MAT_KHAU_SAI → hiện nguyên lời POS', await doiChu(t, '#matkhau', /Lời POS: MAT_KHAU_SAI/));
      await t.fill('#mk-cu', MK_CU);
      await t.locator('#matkhau button', { hasText: 'Đổi mật khẩu' }).click();
      k('B2 đúng → "Đã đổi mật khẩu" + nhắc các máy khác đăng nhập lại', await doiChu(t, '#matkhau', /Đã đổi mật khẩu[\s\S]*máy khác/));
      const put = goiCua(M, '/mat-khau', 'PUT').pop();
      k('B2 thân PUT /mat-khau = { mat_khau_moi, mat_khau_cu } · token mới thay ngay', JSON.stringify(put.than) === JSON.stringify({ mat_khau_moi: MK_MOI, mat_khau_cu: MK_CU }) && M.tok.size === 1 && (await kho(t, 'kh_token')) === [...M.tok][0], JSON.stringify(put.than));
      await t.reload(); await t.waitForSelector('#matkhau');
      k('D1 sau khi đổi: App vẫn đăng nhập bằng token mới (không bị đá ra)', url(t) === '/taikhoan/matkhau' && goiCua(M, '/toi').slice(-1)[0].tok === [...M.tok][0]);
    });
  }

  // B2: App tưởng chưa có mật khẩu (co_mat_khau false) → chỉ ô mới; POS đòi CAN_MAT_KHAU_CU → Nhận mã qua Zalo → đặt được
  them('dat-mk-can-cu', {}, { coMkHien: false }, async ({ t, M }) => {
    await mo(t, '/taikhoan/matkhau');
    await t.waitForSelector('#matkhau #mk-moi');
    k('B2 chưa có mật khẩu → chỉ ô mới, nút "Đặt mật khẩu"', (await t.locator('#mk-cu').count()) === 0 && (await t.locator('#matkhau button', { hasText: 'Đặt mật khẩu' }).count()) === 1);
    await t.fill('#mk-moi', MK_MOI); await t.fill('#mk-lai', MK_MOI); await t.locator('#matkhau button', { hasText: 'Đặt mật khẩu' }).click();
    k('B2 CAN_MAT_KHAU_CU → câu + nút "Nhận mã qua Zalo"', await doiChu(t, '#matkhau', /Lời POS: CAN_MAT_KHAU_CU/) && (await t.locator('#matkhau').getByText('Nhận mã qua Zalo', { exact: true }).count()) === 1);
    await t.locator('#matkhau').getByText('Nhận mã qua Zalo', { exact: true }).click();
    await t.waitForSelector('#matkhau #ma'); await t.fill('#matkhau #ma', '123456');
    await t.locator('#matkhau button', { hasText: 'Xác nhận' }).click();
    await doi(t, async () => M.vuaMa.size === 1);
    await t.fill('#mk-moi', MK_MOI); await t.fill('#mk-lai', MK_MOI); await t.locator('#matkhau button', { hasText: 'Đặt mật khẩu' }).click();
    k('B2 sau mã → đặt mật khẩu không cần mật khẩu cũ, token mới', await doiChu(t, '#matkhau', /Đã đổi mật khẩu|Đã đặt mật khẩu/) && M.mk === MK_MOI && (await kho(t, 'kh_token')) === [...M.tok][0]);
  });

  // B3: đổi PIN 3 bước + pin_cu; PIN_SAI về bước PIN cũ
  them('doi-pin', {}, { coPin: true, pin: '1111' }, async ({ t, M }) => {
    await mo(t, '/taikhoan/matkhau');
    await t.getByText('Đổi mã PIN', { exact: true }).click();
    k('B3 bước 1/3: nhập mã PIN hiện tại', await doi(t, async () => /PIN hiện tại/.test(await tieuDePin(t))), await tieuDePin(t));
    await nhapPin(t, '9999'); await doi(t, async () => /PIN mới/.test(await tieuDePin(t)));
    await nhapPin(t, '2580'); await nhapPin(t, '2580');
    k('B3 PIN_SAI → hiện nguyên lời, về bước PIN cũ', await doiChu(t, '.pin-msg', /Lời POS: PIN_SAI/) && /PIN hiện tại/.test(await tieuDePin(t)));
    await nhapPin(t, '1111');
    k('B3 đổi xong → "Đã lưu mã PIN"; thân PUT /pin có pin_cu', await doiChu(t, '.pin-sheet', /Đã lưu mã PIN/) && JSON.stringify(goiCua(M, '/pin').pop().than) === JSON.stringify({ pin: '2580', pin_lai: '2580', pin_cu: '1111' }) && M.pin === '2580');
    await t.locator('.pin-sheet button', { hasText: 'Xong' }).click();
    M.pinKhoa = true;
    await t.getByText('Đổi mã PIN', { exact: true }).click();
    await nhapPin(t, '2580'); await nhapPin(t, '3690'); await nhapPin(t, '3690');
    k('B3 PIN_DANG_KHOA → bảng đóng, lời POS hiện trên màn', await doi(t, async () => (await t.locator('.pin-sheet').count()) === 0) && /Lời POS: PIN_DANG_KHOA/.test(await chu(t, '#matkhau')));
  });

  // B3: quên PIN — mã Zalo → đặt PIN không pin_cu, không bước mật khẩu (đã có mật khẩu)
  them('quen-pin', {}, { coPin: true, pin: '1111' }, async ({ t, M }) => {
    await mo(t, '/taikhoan/matkhau');
    await t.getByText('Quên mã PIN', { exact: true }).click();
    await t.waitForSelector('#matkhau #ma');
    k('B3 quên PIN → xin mã cho CHÍNH số đang đăng nhập', JSON.stringify(goiCua(M, '/dang-nhap/xin-ma').pop().than) === JSON.stringify({ sdt: SDT }));
    await t.fill('#matkhau #ma', '123456'); await t.locator('#matkhau button', { hasText: 'Xác nhận' }).click();
    k('B3 có mật khẩu → KHÔNG bước mật khẩu, mở bảng PIN mới (không hỏi PIN cũ)', await doi(t, async () => /PIN mới/.test(await tieuDePin(t))) && (await t.locator('#mat-khau-moi').count()) === 0, await tieuDePin(t));
    await nhapPin(t, '2580'); await nhapPin(t, '2580');
    k('B3 thân PUT /pin không pin_cu, POS nhận (token vừa xác minh)', await doiChu(t, '.pin-sheet', /Đã lưu mã PIN/) && JSON.stringify(goiCua(M, '/pin').pop().than) === JSON.stringify({ pin: '2580', pin_lai: '2580' }) && M.pin === '2580');
    await t.locator('.pin-sheet button', { hasText: 'Xong' }).click(); await t.waitForTimeout(300);
    k('1a quên PIN + ĐÃ có mật khẩu → bấm Xong KHÔNG hiện khối tạo mật khẩu (ngoại lệ duy nhất)', (await t.locator('.pin-sheet').count()) === 0 && (await t.locator('#q-mk-moi').count()) === 0);
  });

  // B4: co_pin chưa có trường → hiện CẢ Đổi và Đặt; Đặt mà POS trả CAN_PIN_CU → hỏi PIN cũ
  them('pin-chua-biet', {}, { pin: '1111' }, async ({ t, M }) => {
    await mo(t, '/taikhoan/matkhau');
    await t.waitForSelector('#matkhau #mk-cu');
    k('B4 co_pin thiếu → hiện cả "Đổi mã PIN" và "Đặt mã PIN"', /Đổi mã PIN/.test(await chu(t, '#matkhau')) && /Đặt mã PIN/.test(await chu(t, '#matkhau')));
    await t.getByText('Đặt mã PIN', { exact: true }).click();
    await nhapPin(t, '2580'); await nhapPin(t, '2580');
    k('B4 CAN_PIN_CU → chuyển sang hỏi PIN cũ', await doi(t, async () => /PIN hiện tại/.test(await tieuDePin(t))), await tieuDePin(t));
    await nhapPin(t, '1111');
    k('B4 nhập PIN cũ → gửi lại PIN mới kèm pin_cu, lưu', await doiChu(t, '.pin-sheet', /Đã lưu mã PIN/) && M.pin === '2580' && goiCua(M, '/pin').pop().than.pin_cu === '1111');
  });
  them('chua-co-pin', {}, { coPin: false }, async ({ t }) => {
    await mo(t, '/taikhoan/matkhau');
    k('B3 chưa có PIN → "Bạn sẽ đặt mã PIN khi nạp tiền lần đầu" + "Đặt mã PIN", không Đổi / Quên', await doiChu(t, '#matkhau', /Bạn sẽ đặt mã PIN khi nạp tiền lần đầu/) && /Đặt mã PIN/.test(await chu(t, '#matkhau')) && !/Đổi mã PIN|Quên mã PIN/.test(await chu(t, '#matkhau')));
  });

  // C1–C3: nạp lần đầu xong → PinBatBuoc không đóng được → đặt xong biến mất
  for (const rong of [360, 390, 430]) {
    them(`pin-sau-nap-${rong}`, { rong }, { coPin: false, vi: 200000, daNap: true }, async ({ t, M }) => {
      await mo(t, '/trangchu'); await mo(t, '/don/NAP1');
      k(`C1 [${rong}] nạp xong + chưa có PIN → bảng "Đặt mã PIN cho ví" + "✓ Đã nạp 200.000đ vào ví" + câu giải thích`, await doi(t, async () => /Đặt mã PIN cho ví/.test(await tieuDePin(t))) && /Đã nạp 200\.000đ vào ví/.test(await chu(t, '.pin-sheet')) && /người khác cầm máy/.test(await chu(t, '.pin-sheet')), await chu(t, '.pin-sheet'));
      k(`C1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `pin-bat-buoc_${rong}`);
      if (rong !== 390) return;
      k('C1 không có nút đóng', (await t.locator('.pin-sheet .back-btn, .pin-sheet [aria-label="Đóng"]').count()) === 0);
      await t.mouse.click(5, 5); await t.keyboard.press('Escape');
      await t.waitForTimeout(300);
      k('C1 chạm nền / Esc không đóng', (await t.locator('.pin-sheet').count()) === 1);
      await t.goBack(); await t.waitForTimeout(300); await t.goBack(); await t.waitForTimeout(400);
      k('C1 Back của máy (hai lần) không đóng (vẫn ở /don/NAP1)', (await t.locator('.pin-sheet').count()) === 1 && url(t) === '/don/NAP1', url(t));
      const toiTruoc = goiCua(M, '/toi').length;
      await nhapPin(t, '2580'); await nhapPin(t, '2580');
      await doiChu(t, '.pin-sheet', /Đã lưu mã PIN/);
      await t.locator('.pin-sheet button', { hasText: 'Xong' }).click();
      k('C3 đặt xong → bảng biến mất, PIN đã lưu (không pin_cu)', await doi(t, async () => (await t.locator('.pin-sheet').count()) === 0) && M.pin === '2580' && !('pin_cu' in goiCua(M, '/pin').pop().than));
      k('C3 /toi làm mới ngầm sau khi đặt', await doi(t, async () => goiCua(M, '/toi').length > toiTruoc));
      await t.goBack();
      k('C3 đặt xong → Back MỘT lần về đúng trang trước (/trangchu) — mục lịch sử đệm đã gỡ', await doi(t, async () => url(t) === '/trangchu'), url(t));
      await mo(t, '/uudai/vi'); await t.waitForTimeout(600);
      k('C3 vào Ví sau đó → không mở lại', (await t.locator('.pin-sheet').count()) === 0);
    });
  }
  // C2: thoát giữa chừng → vào Ví (co_pin false, số dư > 0) mở lại; trả bằng số dư cũng mở
  them('pin-c2-vi', {}, { coPin: false, vi: 200000 }, async ({ t }) => {
    await mo(t, '/uudai/vi');
    k('C2 Ví + co_pin false + số dư > 0 → mở PinBatBuoc', await doi(t, async () => /Đặt mã PIN cho ví/.test(await tieuDePin(t))));
  });
  them('pin-c2-thanhtoan', { gio: [{ ma: 'TLB', so_luong: 1, ghi_chu: '' }] }, { coPin: false, vi: 200000 }, async ({ t, S }) => {
    S.vi = 200000;
    await mo(t, '/thanhtoan');
    await doi(t, async () => (await t.locator('#checkout .switch').count()) > 0);
    k('C2 Thanh toán ví TẮT → chưa mở bảng', (await t.locator('.pin-sheet').count()) === 0);
    await t.locator('#checkout .switch').first().click();
    k('C2 bật trả bằng số dư → mở PinBatBuoc', await doi(t, async () => /Đặt mã PIN cho ví/.test(await tieuDePin(t))));
  });
  for (const [ten, M0] of [['pin-k5-co', { coPin: true, vi: 200000 }], ['pin-k5-thieu', { vi: 200000 }], ['pin-k5-vi0', { coPin: false, vi: 0 }]]) {
    them(ten, {}, M0, async ({ t }) => {
      await mo(t, '/uudai/vi'); await t.waitForTimeout(700);
      k(`K5 [${ten}] Ví: có PIN / chưa biết / số dư 0 → không mở bảng bắt buộc`, (await t.locator('.pin-sheet').count()) === 0);
    });
  }
  // C1 co_pin thiếu + CAN_PIN_CU → đóng êm
  them('pin-sau-nap-thieu', {}, { vi: 200000, daNap: true, pin: '1111' }, async ({ t, M }) => {
    await mo(t, '/don/NAP1');
    k('C1 co_pin thiếu → vẫn mở thử sau nạp', await doi(t, async () => /Đặt mã PIN cho ví/.test(await tieuDePin(t))));
    await nhapPin(t, '2580'); await nhapPin(t, '2580');
    k('C1 POS trả CAN_PIN_CU → đóng êm, không lỗi, PIN cũ giữ', await doi(t, async () => (await t.locator('.pin-sheet').count()) === 0) && M.pin === '1111' && !/CAN_PIN_CU/.test(await chu(t, '#tracking')));
  });

  for (const ca of CA) await ca();
}
