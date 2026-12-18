#!/usr/bin/env node
// THỬ KH-UI-3d — Ưu đãi mở cho khách vãng lai + văn phong lời chào (xưng hô chữ thường, có "!").
// Phần 1: hàm thuần + đọc nguồn (không trình duyệt) · Phần 2: App thật trong Chromium + POS giả theo hợp đồng v3.
// Chạy: node cong_cu/thu_KHUI3d.js → dòng cuối "n đạt · m hỏng". KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };

const BAY = (gio) => `2026-10-30T${gio}`;
const HANG = { success: true, data: [{ id: 1, ten: 'Bạc', phan_tram: 5, phan_tram_nhom_dac_biet: 0, chi_cap: false, goi: [{ so_thang: 3, gia: 99000 }], thu_bac: 1, thu_tu: 1 }, { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, chi_cap: false, goi: [], thu_bac: 2, thu_tu: 2 }] };
const MENU = { success: true, data: [{ ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà Đông Y', gia: 30000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [{ hang_id: 2, gia: 27000 }] }] };
const GV_TAT = { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] };
const GV_DANG = { success: true, dang_chay: true, bat_dau: '20:00', ket_thuc: '22:00', phan_tram: 30, mon: ['TLB'] };
const GHD = (gio) => ({ success: true, bay_gio: BAY(gio), dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
const KHACH = { sdt: '0909123456', ten: 'Nguyễn Linh', ngay_tao: '2026-01-01T08:00:00', xung_ho: 'chi', dia_chi: null, qr: 'QR', hang: { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2026-11-15T23:59:59' }, so_du_vi: 85000 };
const VOUCHER = { success: true, data: [{ id: 7, reward_name: 'Giảm 20.000đ', code: 'VC7', discount_type: 'fixed', discount_value: 20000, expires_at: '2026-11-30T23:59:59', status: 'active' }], ma_khach_moi: [] };

(async () => {
  console.log('Phần 1 — hàm thuần + đọc nguồn');
  { const dn = (() => { try { return fs.readFileSync(path.join(GOC, 'src/pages/DangNhap.jsx'), 'utf8'); } catch { return ''; } })();
    k('KH-MK-1 đăng nhập bằng mã: sau xac-minh App giữ token TẠM và sang bước "Tạo mật khẩu" (không vào thẳng) — trình đăng nhập của bài đi qua bước đó', /datTokenTam\(r\.token\)[\s\S]{0,700}datBuoc\('tao'\)/.test(dn) && /mat-khau-moi/.test(dn)); }

  await thu('A1', async () => {
    const d = await nap('src/dinhDang.js');
    const c = (gio, xh, ten) => d.loiChao(gio, xh, ten);
    const G = '2026-10-30 15:00:00';
    k('A1 đủ giờ + xưng hô + tên → "Chào buổi chiều, anh Linh!"', c(G, 'anh', 'Linh') === 'Chào buổi chiều, anh Linh!', c(G, 'anh', 'Linh'));
    k('A1 chưa có bay_gio → "Chào anh Linh!"', c('', 'anh', 'Linh') === 'Chào anh Linh!' && c(null, 'anh', 'Linh') === 'Chào anh Linh!', c('', 'anh', 'Linh'));
    k('A1 khách chưa có xưng hô → "Chào buổi chiều, Linh!"', c(G, null, 'Linh') === 'Chào buổi chiều, Linh!' && c(G, '', 'Linh') === 'Chào buổi chiều, Linh!', c(G, null, 'Linh'));
    k('A1 có xưng hô, chưa có tên → "Chào buổi chiều, anh!"', c(G, 'anh', '') === 'Chào buổi chiều, anh!' && c(G, 'anh', null) === 'Chào buổi chiều, anh!', c(G, 'anh', ''));
    k('A1 chưa đăng nhập → "Chào bạn!"', c('', '', '') === 'Chào bạn!' && c(null, null, null) === 'Chào bạn!', c('', '', ''));
    const moc = [['05:00:00', 'sáng'], ['10:59:00', 'sáng'], ['11:00:00', 'trưa'], ['13:00:00', 'chiều'], ['18:00:00', 'tối'], ['04:59:00', 'tối']];
    const sai = moc.filter(([g, b]) => c(`2026-10-30T${g}`, 'chị', 'Hoa') !== `Chào buổi ${b}, chị Hoa!`).map(([g]) => g);
    k('A1 mốc buổi giữ nguyên (5–11 sáng · 11–13 trưa · 13–18 chiều · tối) và luôn có "!"', sai.length === 0, sai.join(','));
    k('A1 xưng hô nhập hoa vẫn ra chữ thường giữa câu', c(G, 'Chị', 'Linh') === 'Chào buổi chiều, chị Linh!' && c('', 'ANH', 'Linh') === 'Chào anh Linh!');
    const p = d.chiaLoiChao(G, 'anh', 'Nam');
    k('A1 chiaLoiChao: xung chữ thường', p.xung === 'anh' && p.ten === 'Nam' && p.dau === 'Chào buổi chiều', JSON.stringify(p));
    k('A2 tên đủ như khách nhập (KH-SINH-1): gộp khoảng trắng, giữ hoa / thường', c('', null, '  trần   văn  nAm ') === 'Chào trần văn nAm!' && c('', null, 'Anh Linh') === 'Chào Anh Linh!', [c('', null, '  trần   văn  nAm '), c('', null, 'Anh Linh')].join('|'));
    k('A2 "nguyễn linh" + "chị" → "Chào chị linh!" (KH-UI-5g: chữ cuối, không viết hoa thêm)', c('', 'chị', 'nguyễn linh') === 'Chào chị linh!', c('', 'chị', 'nguyễn linh'));
  });

  await thu('A3', async () => {
    const dn = await nap('src/noiDung/dangNhap.js');
    k('A3 XUNG_HO chữ thường đúng thứ tự demo: anh · chị · cô · chú · bác · em · bạn', dn.XUNG_HO.map((x) => x.ten).join(' · ') === 'anh · chị · cô · chú · bác · em · bạn', dn.XUNG_HO.map((x) => x.ten).join(' · '));
    k('A3 mã gửi POS không đổi (không dấu)', dn.XUNG_HO.map((x) => x.ma).join() === 'anh,chi,co,chu,bac,em,ban');
    k('A3 tenXungHo("chi") = "chị"; mã lạ / null → ""', dn.tenXungHo('chi') === 'chị' && dn.tenXungHo('xyz') === '' && dn.tenXungHo(null) === '');
    k('A3 hai chỗ chọn xưng hô cùng đọc XUNG_HO (một chỗ đổi)', /XUNG_HO\.map/.test(doc('src/pages/DangNhap.jsx')) && /XUNG_HO\.map/.test(doc('src/pages/HoSo.jsx')));
  });

  await thu('A4', async () => {
    const hs = doc('src/pages/HoSo.jsx');
    k('A4 xem trước ở Thông tin cá nhân dùng chiaLoiChao (cùng hàm với Trang chủ) và kết bằng "!"', /chiaLoiChao/.test(hs) && /pf-prev[^\n]*!”/.test(hs));
    k('A4 xưng hô in đậm trong xem trước', /pf-prev[^\n]*<b>\{xung\}<\/b>/.test(hs));
  });

  await thu('B1', async () => {
    const dd = await nap('src/duongDan.js');
    const lg = await nap('src/luongDangNhap.js');
    k('B1 /uudai không còn canDN', dd.docDuongDan('/uudai').canDN === false && dd.trangCanDangNhap('uudai') === false);
    k('B1 vãng lai bấm tab Ưu đãi (không mã hoá đơn) → không chặn', lg.canDangNhap('uudai', false) === false && lg.canDangNhap('uudai', false, '') === false);
    k('B1 trang con Tài khoản, mã thành viên, trắc nghiệm vẫn cần đăng nhập (K5 ngược)', ['thongtin', 'qr', 'tracnghiem', 'thanhtoan', 'donhang'].every((t) => lg.canDangNhap(t, false, '') === true));
    k('B1 tab Tài khoản mở cho vãng lai — màn rút gọn (KH-CHAN-TRANG-3, chủ quán 12.12 09:20)', lg.canDangNhap('taikhoan', false, '') === false);
    k('B1 đã đăng nhập không bao giờ bị chặn', ['uudai', 'taikhoan', 'qr'].every((t) => lg.canDangNhap(t, true, 'AB12') === false));
  });

  await thu('B3', async () => {
    const lg = await nap('src/luongDangNhap.js');
    k('B3 (luật KH-NHAP-MA-2) vãng lai ở /uudai còn mã hoá đơn → KHÔNG bị đẩy đăng nhập (Ưu đãi mở cho vãng lai, §10; mã nhận ở /nhapma — trang cần đăng nhập)', lg.canDangNhap('uudai', false, 'AB12') === false && lg.canDangNhap('nhapma', false, 'AB12') === true && lg.canDangNhap('nhapma', false, '') === true);
    k('B3 còn mã hoá đơn: trang khác (Menu, Trang chủ) không bị chặn', lg.canDangNhap('menu', false, 'AB12') === false && lg.canDangNhap('trangchu', false, 'AB12') === false);
    k('B3 (luật KH-NHAP-MA-2) đăng nhập xong → /nhapma để nhận mã', lg.dichSauDangNhap('/uudai', 'AB12') === '/nhapma' && lg.dichSauDangNhap('/taikhoan', 'AB12') === '/nhapma');
    const app = doc('src/App.jsx');
    k('B3 App truyền maCho vào canDangNhap', /canDangNhap\(trang, dangNhap, maCho\)/.test(app));
    k('B3 (luật KH-NHAP-MA-2) link ?ma= chuyển về /nhapma và xoá mã khỏi thanh địa chỉ', /replaceState/.test(app) && /'\/nhapma' \+ boMaKhoiDiaChi/.test(app) && !/'\/uudai' \+ boMaKhoiDiaChi/.test(app));
  });

  await thu('B2', async () => {
    const uu = doc('src/pages/UuDai.jsx');
    const app = doc('src/App.jsx');
    k('B2 App vẽ UuDai cho cả khách vãng lai (không còn `dangNhap && taiTab(\'uudai\')`)', !/dangNhap && taiTab\('uudai'\)/.test(app) && /taiTab\('uudai'\) && <UuDai/.test(app));
    k('B2 đầu trang: "Ưu đãi của tôi" chỉ khi đã đăng nhập, vãng lai "Ưu đãi"', /dangNhap \? 'ud\.tieuDeToi' : 'ud\.tieuDe'/.test(uu) && /'ud\.tieuDeToi', '[^']*', 'Ưu đãi của tôi'/.test(fs.readFileSync(path.join(GOC, 'src/noiDung/nd/taiKhoan.js'), 'utf8')));
    k('B2 không chữ / số mẫu của demo ("Ưu đãi tháng này", "đến 50%")', !/tháng này|đến 50%|Quyền lợi/.test(uu));
    // KH-NHANH-1: /toi, /diem, /voucher đọc kho chung (cuaToi / cuaDiem / cuaVoucher); "Xem tất cả" vẫn gọi layVoucher(true).
    k('B4 không gọi thêm cửa mới: chỉ kho /toi, /diem, /voucher + layVoucher + kho gói nạp (KH-NAP-1: nút "+ Nạp tiền" đọc dungCua(cuaGoiNap))', !/goi\(/.test(uu) && !/fetch\(/.test(uu) && [...uu.matchAll(/\blay[A-Z][A-Za-z]*/g)].every((m) => ['layVoucher', 'layTatCa', 'layChuongTrinh'].includes(m[0])) && [...uu.matchAll(/\bcua[A-Z][A-Za-z]*/g)].every((m) => ['cuaToi', 'cuaDiem', 'cuaVoucher', 'cuaGoiNap'].includes(m[0])) && /dungCua\(cuaDiem\)/.test(uu) && /dungCua\(cuaGoiNap\)/.test(uu));
    k('B4 KH-CT-1: Ưu đãi gọi GET /chuong-trinh qua layChuongTrinh (cửa công khai)', /layChuongTrinh/.test(uu));
    // KH-QC-1 (chủ quán 15.11): cửa /quang-cao do App gọi (dải + banner), công khai — ca TĨNH, đỏ trên gốc kể cả KHONG_TRINH_DUYET=1
    const apiQc = fs.readFileSync(path.join(GOC, 'src/api.js'), 'utf8');
    k('B4 KH-QC-1: api.js có layQuangCao gọi \'/quang-cao\' và \'/quang-cao\' nằm trong CUA_CONG_KHAI (không gửi token)', /layQuangCao = \(\) => goi\('GET', '\/quang-cao'\)/.test(apiQc) && /CUA_CONG_KHAI = \[[^\]]*'\/quang-cao'/.test(apiQc));
    // KH-UUDAI-GON (chủ quán 12.12, góp ý 12:39): phần riêng khách tách hai khối cho màn rộng hai cột — UuDaiNhapMa (nhập mã) + UuDaiVoucherDiem (ví voucher, lịch sử điểm)
    k('B2 (luật KH-NHAP-MA-2: ô mã → hàng mở /nhapma) phần riêng khách (nhập mã, voucher + "Dùng ngay" — KH-VC-2, lịch sử) chỉ nằm trong UuDaiNhapMa / UuDaiVoucherDiem', (uu.match(/<HangNhapMa/g) || []).length === 1 && !/<NhanMa/.test(uu) && /function UuDaiNhapMa\([\s\S]*?<HangNhapMa[\s\S]*?function UuDaiVoucherDiem\([\s\S]*?<VoucherTatCa dungVoucher=\{dungVoucher\} \/> : <VoucherConDung dungVoucher=\{dungVoucher\} \/>[\s\S]*export default function UuDai\(/.test(uu));
    k('B2 phần riêng khách chỉ được vẽ khi `dangNhap` (`dangNhap && <UuDaiNhapMa`, `dangNhap ? <UuDaiVoucherDiem` — KH-UUDAI-GON; vãng lai không thấy điểm / voucher)', /\{dangNhap && <UuDaiNhapMa /.test(uu) && /\{dangNhap \? <UuDaiVoucherDiem /.test(uu) && (uu.match(/<UuDaiNhapMa /g) || []).length === 1 && (uu.match(/<UuDaiVoucherDiem /g) || []).length === 1);
    // KH-NHANH-1 B1: có phiên → App tải trước cả bốn cửa khách (có /don) — ca Chromium B4 đổi theo, khoá thêm bằng đọc nguồn (đỏ trên gốc).
    k('B4 có phiên: App tải trước /toi, /diem, /voucher, /don một chỗ (lamMoi(CUA_KHACH))', /lamMoi\(CUA_KHACH\)/.test(app));
    // KH-HANG-2 (HANG-1, v10): thẻ hạng đọc `goi[]` / `chi_cap` / `het_han: null`, không còn `gia_the` — đỏ trên gốc.
    const theLon = fs.readFileSync(path.join(GOC, 'src/components/TheHangLon.jsx'), 'utf8'); // KH-UUDAI-GON: thẻ hạng lớn chuyển từ UuDai.jsx sang đây (đầu Tài khoản)
    k('B2 KH-HANG-2 / KH-THE-2: thẻ hạng (TheHangLon.jsx) không đọc gia_the; có "Không thời hạn" và dòng hạng tặng (khoá ud.the.*)', !/gia_the/.test((uu + theLon).replace(/\/\/.*$/gm, '')) && /<Chu k="ud\.the\.khongHan"/.test(theLon) && /'ud\.the\.tang'/.test(theLon));
  });

  console.log('Phần 2 — App thật trong Chromium + POS giả theo hợp đồng v3');
  let pw = null;
  k('KH-THE-3 nguồn: thẻ hạng lớn (TheHangLon.jsx — đầu Tài khoản từ KH-UUDAI-GON) dùng thẻ dùng chung TheHoiVienChung, không còn MedHang (KH-THE-3)', /TheHoiVienChung/.test(doc('src/components/TheHangLon.jsx')) && !/MedHang/.test(doc('src/components/TheHangLon.jsx') + doc('src/pages/UuDai.jsx')));
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const goiApp = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles[0].text;
  const cssTron = (f) => doc(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const css = [...doc('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => cssTron('src/' + m[1])).join('\n');
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const URL0 = 'http://kh.test';
  const HTML = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const luuAnh = process.env.LUU_ANH_DIR || '';

  // POS giả. `P` chỉnh từng ca: gv (Giờ vàng), khach (ghi đè hồ sơ), het401 (/diem trả 401), voucher.
  async function ca(ten, { rong = 390, token = 'tok-A', gio = '20:30:00', pos = {} } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    const t = await ctx.newPage();
    const loi = [];
    t.on('pageerror', (e) => loi.push(e.message));
    await t.clock.install({ time: new Date('2026-10-30T07:00:00+07:00') }); await t.clock.resume();
    await t.addInitScript(() => { try { sessionStorage.setItem('kh_da_xem_man_dau', '1'); } catch { /* bỏ qua */ } });
    await t.addInitScript((tk) => { if (tk && !sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_token', tk); } }, token);
    const S = { goi: [], khach: { ...KHACH, ...pos.khach } };
    const hopLe = (a) => a === 'Bearer tok-A' || a === 'Bearer tok-N';
    t.dangGoi = 0; t.tongGoi = 0; // đếm yêu cầu mạng giả: `yen(t)` chờ tới khi hết yêu cầu và trang đã vẽ xong (thay chờ cố định)
    const xuLy = async (r) => {
      const u = new URL(r.request().url()), p = u.pathname, auth = r.request().headers().authorization || '';
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const duong = p.slice('/api/kh'.length);
      let than; try { than = r.request().postData() ? JSON.parse(r.request().postData()) : undefined; } catch { than = undefined; }
      S.goi.push({ pt: r.request().method(), duong, auth, than });
      if (duong === '/gio-vang') return json(200, pos.gv || GV_TAT);
      if (duong === '/hang') return pos.hangHong ? json(500, { error: 'lỗi' }) : json(200, HANG);
      if (duong === '/gio-hoat-dong') return json(200, GHD(gio));
      if (duong === '/menu') return json(200, MENU);
      if (duong === '/dang-nhap/xin-ma') return json(200, { success: true });
      if (duong === '/dang-nhap/xac-minh') return json(200, { success: true, token: 'tok-N', khach: { sdt: '0909123456', ten: 'Nguyễn Linh', ngay_tao: '2026-10-30T08:00:00', xung_ho: 'chi', dia_chi: null } });
      if (!hopLe(auth)) return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
      if (duong === '/gia-han') return json(200, { success: true, token: 'tok-A', het_han: '2026-11-29T08:00:00' });
      if (duong === '/mat-khau') return json(200, { success: true, token: auth.replace(/^Bearer /, '') }); // KH-MK-1: bước tạo mật khẩu sau mã
      if (duong === '/toi' && r.request().method() === 'PUT') Object.assign(S.khach, than);
      if (duong === '/toi') return json(200, { success: true, khach: S.khach });
      if (duong === '/diem') return pos.het401 ? json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' }) : json(200, { success: true, points: 1250, history: [] });
      if (duong === '/voucher') return json(200, pos.voucher || { success: true, data: [], ma_khach_moi: [] });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    };
    await t.route(`${URL0}/**`, async (r) => { t.dangGoi++; t.tongGoi++; try { return await xuLy(r); } finally { t.dangGoi--; } });
    t.setDefaultTimeout(4000);
    try { await chay(t, S, loi); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
    if (loi.length) k(`ca ${ten}: trang không báo lỗi JS`, false, loi[0]);
  }
  const yen = async (t) => { let tong = -1, on = 0; for (let lan = 0; lan < 800 && on < 4; lan++) { await t.evaluate(() => new Promise((x) => requestAnimationFrame(() => requestAnimationFrame(x)))); on = !t.dangGoi && t.tongGoi === tong ? on + 1 : 0; tong = t.tongGoi; } if (on < 4) throw new Error('trang chưa yên sau 800 lượt'); }; // ổn định 4 lượt liền, hết trần thì báo (không bỏ qua lặng lẽ)
  const mo = async (t, duong, co = '100%') => { await t.goto(URL0 + duong); await t.waitForSelector('.phone'); await yen(t); if (co === '130%') await t.addStyleTag({ content: 'html{font-size:130%}' }); await yen(t); };
  const khongTran = (t) => t.evaluate(() => document.scrollingElement.scrollWidth <= window.innerWidth + 1);
  const chup = async (t, ten) => { if (luuAnh) await t.screenshot({ path: path.join(luuAnh, ten + '.png') }); };
  const them = (S, duong) => S.goi.filter((g) => g.duong === duong);
  const chu = (t, sel) => t.locator(sel).innerText();
  const co = async (t, sel) => (await t.locator(sel).count()) > 0;

  // B2 — vãng lai mở /uudai: ba cỡ màn × chữ 100% / 130%
  for (const rong of [360, 390, 430]) {
    for (const cs of ['100%', '130%']) {
      await ca(`vanglai-${rong}-${cs}`, { rong, token: '' }, async (t, S) => {
        const nhan = `${rong}/${cs}`;
        await mo(t, '/uudai', cs);
        k(`B1 [${nhan}] vãng lai mở /uudai → ở lại /uudai (không bị đẩy sang đăng nhập)`, new URL(t.url()).pathname === '/uudai', t.url());
        k(`B2 [${nhan}] đầu trang "Ưu đãi" (không "của tôi")`, (await chu(t, '#rewards h1')) === 'Ưu đãi', await chu(t, '#rewards h1'));
        // KH-UUDAI-GON (chủ quán 12.12): Ưu đãi không còn thẻ hạng (thẻ lớn ở đầu Tài khoản — cần đăng nhập; Câu hỏi Q1 của phiếu); khối đầu là thẻ mời đăng nhập
        k(`B2 [${nhan}] vãng lai: không thẻ hạng ở Ưu đãi, khối đầu dưới thanh trên là thẻ mời đăng nhập (KH-UUDAI-GON)`, !(await co(t, '#rewards .ud-the, #rewards .tier-card'))
          && await t.evaluate(() => { const a = document.querySelector('#rewards .topbar'), b = a && a.nextElementSibling, c = b && b.firstElementChild; return !!b && b.classList.contains('ud-tren') && !!c && c.classList.contains('top-row') && !!c.querySelector('.the-moi'); }));
        k(`B2 [${nhan}] khối khoá "Đăng nhập để xem điểm, ví và voucher"`, /Đăng nhập để xem điểm, ví và voucher/.test(await chu(t, '#rewards .the-moi')));
        k(`B2 [${nhan}] KHÔNG thấy điểm, ví, voucher, ô nhập mã, lịch sử`, !(await co(t, '#rewards .ud-dai')) && !(await co(t, '#rewards .voucher')) && !(await co(t, '#rewards .nmb-vao')) && !/Lịch sử điểm|Ví voucher|Nhập mã trên hoá đơn/.test(await chu(t, '#rewards')));
        k(`B2 [${nhan}] không có banner Giờ vàng khi POS không có`, !(await co(t, '#rewards .rw-ban')));
        k(`B2 [${nhan}] không "Quyền lợi", không số mẫu của demo`, !/Quyền lợi|1\.250|85\.000|tháng này/.test(await chu(t, '#rewards')));
        k(`B4 [${nhan}] vãng lai không gọi /toi, /diem, /voucher`, ['/toi', '/diem', '/voucher'].every((d) => them(S, d).length === 0));
        k(`B6 [${nhan}] không tràn ngang`, await khongTran(t));
        if (rong === 390 && cs === '100%') await chup(t, 'ung-dung_uudai-vanglai_390');
        if (rong === 360 && cs === '100%') await chup(t, 'ung-dung_uudai-vanglai_360');
        await t.locator('#rewards .the-moi .nut').click(); await yen(t);
        k(`B2 [${nhan}] bấm khối khoá → /dangnhap?tiep=/uudai`, new URL(t.url()).pathname === '/dangnhap' && new URL(t.url()).searchParams.get('tiep') === '/uudai', t.url());
      });
    }
  }

  await ca('vanglai-hang-hong', { token: '', pos: { hangHong: true } }, async (t) => {
    await mo(t, '/uudai');
    k('B2 POS không trả hạng → ẩn thẻ hạng, không bịa', !(await co(t, '#rewards .ud-the, #rewards .tier-card')) && (await co(t, '#rewards .the-moi')));
  });

  await ca('vanglai-giovang-dang', { token: '', pos: { gv: GV_DANG } }, async (t) => {
    await mo(t, '/uudai');
    const bn = await chu(t, '#rewards .rw-ban');
    k('B2 POS có Giờ vàng đang chạy → banner với khung giờ + % của POS, không số mẫu', /20:00/.test(bn) && /22:00/.test(bn) && /30%/.test(bn) && !/50%|tháng này/.test(bn), bn);
    await chup(t, 'ung-dung_uudai-giovang_390');
    await t.locator('#rewards .rw-b').click(); await yen(t);
    k('B2 nút "Xem món Giờ vàng →" mở Menu nhóm Giờ vàng', new URL(t.url()).pathname === '/menu/gio-vang', t.url());
  });
  await ca('vanglai-giovang-truoc', { token: '', gio: '19:00:00', pos: { gv: { ...GV_DANG, dang_chay: false } } }, async (t) => {
    await mo(t, '/uudai');
    k('B2 Giờ vàng chưa tới giờ ("truoc") vẫn có banner', await co(t, '#rewards .rw-ban'));
  });
  await ca('vanglai-giovang-sau', { token: '', gio: '23:00:00', pos: { gv: { ...GV_DANG, dang_chay: false } } }, async (t) => {
    await mo(t, '/uudai');
    k('B2 Giờ vàng đã hết khung ("sau") → ẩn banner', !(await co(t, '#rewards .rw-ban')));
  });

  // B2 — đã đăng nhập
  for (const rong of [360, 390, 430]) {
    for (const cs of ['100%', '130%']) {
      await ca(`dangnhap-${rong}-${cs}`, { rong, pos: { voucher: VOUCHER } }, async (t, S) => {
        const nhan = `${rong}/${cs}`;
        await mo(t, '/uudai', cs);
        k(`B2 [${nhan}] đã đăng nhập: "Ưu đãi của tôi"`, (await chu(t, '#rewards h1')) === 'Ưu đãi của tôi');
        // KH-UUDAI-GON: đầu Ưu đãi = thẻ hội viên (thẻ dùng chung, hạng + −%) + 3 thanh Điểm · Voucher · Số dư ví; thẻ lớn (hạn thẻ) ở đầu Tài khoản — thu_KHUUDAIGON / thu_KHTHE2 canh
        const dai = (await t.locator('#rewards .ud-the-nho').first().innerText().catch(() => ''));
        k(`B2 [${nhan}] thẻ hội viên đầu Ưu đãi của khách: Vàng · −10%; không thẻ hạng lớn ở Ưu đãi`, /Vàng/i.test(dai) && /10%/.test(dai) && !(await co(t, '#rewards .ud-the, #rewards .tier-card')), dai);
        const vi = await chu(t, '#rewards .ud-thanh-cot');
        k(`B2 [${nhan}] điểm 1.250 và số dư ví 85.000đ (3 thanh: điểm · voucher · ví)`, /1\.250/.test(vi) && /85\.000đ/.test(vi) && (await t.locator('#rewards .ud-thanh').count()) === 3, vi);
        k(`B2 [${nhan}] có voucher, lịch sử điểm; không khối khoá; hàng nhập mã đã chuyển sang Tài khoản (KH-UD-CHUA-HV)`, (await co(t, '#rewards .voucher')) && !(await co(t, '#rewards .nmb-vao')) && /Lịch sử điểm/.test(await chu(t, '#rewards')) && !(await co(t, '#rewards .the-moi')));
        k(`B4 [${nhan}] gọi /toi, /diem, /voucher (+ /don tải trước, KH-NHANH-1; + /goi-nap của nút Nạp tiền, KH-NAP-1; + /quan thông tin quán khi mở App, KH-HD-43; + /qua lối Đổi quà, KH-DQ-LOI) mỗi cửa một lần, không cửa nào lạ`, S.goi.every((g) => ['/toi', '/diem', '/voucher', '/don', '/gio-vang', '/hang', '/gio-hoat-dong', '/menu', '/gia-han', '/chuong-trinh', '/quang-cao', '/goi-nap', '/quan', '/ma-san-sale' /* KH-SAN-SALE v53: mã săn sale của Ưu đãi, không token — đỏ sẵn trên gốc 032572b, sửa cùng KH-UUDAI-GON */, '/qua' /* KH-DQ-LOI: lối Đổi quà hiện khi POS có quà đang bật — đúng một lần */].includes(g.duong)) && them(S, '/diem').length === 1 && them(S, '/voucher').length === 1 && them(S, '/goi-nap').length === 1 && them(S, '/qua').length <= 1, JSON.stringify(S.goi.map((g) => g.duong)));
        k(`B6 [${nhan}] không tràn ngang`, await khongTran(t));
        if (rong === 390 && cs === '100%') await chup(t, 'ung-dung_uudai-dangnhap_390');
      });
    }
  }
  await ca('dangnhap-hang-null', { pos: { khach: { hang: null } } }, async (t) => {
    await mo(t, '/uudai');
    await t.waitForSelector('#rewards .ud-dai'); await t.waitForSelector('#rewards .ud-thanh.o-vi');
    const dai = (await t.locator('#rewards .ud-the-nho').first().innerText().catch(() => ''));
    k('B2 đã đăng nhập, hang: null → thẻ "Thẻ hội viên" không ghi hạng / −% (không bịa; thẻ mua thẻ ở Tài khoản — KH-UUDAI-GON), vẫn có điểm + ví', (await co(t, '#rewards .ud-the-chua')) && !/Vàng|Bạc|%/i.test(dai) && !(await co(t, '#rewards .ud-the, #rewards .tier-card')) && (await co(t, '#rewards .ud-thanh.o-diem')) && (await co(t, '#rewards .ud-thanh.o-vi')), dai);
  });
  await ca('dangnhap-vi-thieu', { pos: { khach: { so_du_vi: undefined } } }, async (t) => {
    await mo(t, '/uudai'); await t.waitForSelector('#rewards .ud-thanh.o-diem');
    k('B2 POS không trả so_du_vi → ẩn thanh ví, không hiện 0đ (KH-UUDAI-GON: thanh .ud-thanh thay ô .wallet-box)', (await co(t, '#rewards .ud-thanh.o-diem')) && !(await co(t, '#rewards .ud-thanh.o-vi')) && !/0đ/.test(await chu(t, '#rewards .ud-thanh-cot')));
  });

  // B3 — link QR hoá đơn khi chưa đăng nhập
  await ca('qr-ma', { token: '' }, async (t, S) => {
    await t.goto(URL0 + '/?ma=AB12'); await t.waitForSelector('.phone'); await yen(t);
    k('B3 mở link ?ma=AB12 chưa đăng nhập → vào thẳng màn đăng nhập, mã đã xoá khỏi thanh địa chỉ', new URL(t.url()).pathname === '/dangnhap' && !/ma=/.test(t.url()), t.url());
    k('B3 màn đăng nhập có dòng mã hoá đơn', /Đăng nhập để nhận điểm cho hoá đơn này/.test(await chu(t, '#login')));
    await t.locator('#sdt').fill('0909123456'); await t.locator('#login .mk-zalo').click();
    await t.locator('#ma').fill('123456'); await t.getByRole('button', { name: 'Xác nhận' }).click();
    await t.waitForSelector('#login #mat-khau-moi'); await t.fill('#login #mat-khau-moi', 'matKhau1'); await t.fill('#login #mat-khau-lai', 'matKhau1'); await t.locator('#login .checkout-btn').click(); await yen(t);
    k('B3 (luật KH-NHAP-MA-2) đăng nhập xong → về /nhapma, ô nhập mã điền sẵn AB12', new URL(t.url()).pathname === '/nhapma' && (await t.locator('#nmb-o').inputValue()) === 'AB12', t.url());
  });
  await ca('qr-ma-dong-dn', { token: '' }, async (t) => {
    await t.goto(URL0 + '/?ma=AB12'); await t.waitForSelector('.phone'); await yen(t);
    await t.getByRole('button', { name: 'Đóng' }).click(); await yen(t);
    k('B3 đóng màn đăng nhập → Trang chủ (không đứng ở /uudai mất mã)', new URL(t.url()).pathname === '/trangchu', t.url());
  });

  // B5 — hết phiên khi đang ở /uudai
  await ca('het-phien', { pos: { het401: true } }, async (t) => {
    await mo(t, '/uudai');
    await yen(t);
    k('B5 hết phiên (401) khi đang ở /uudai (ai cũng xem) → Ở LẠI /uudai, bản vãng lai + lời báo hết phiên (KH-SUA-TONG-1 T-02)', new URL(t.url()).pathname === '/uudai' && (await co(t, '#rewards .the-moi')) && !(await co(t, '#rewards .ud-dai')) && /Phiên đăng nhập đã hết/.test(await t.locator('.toast.show').first().innerText().catch(() => '')), t.url());
    await t.locator('.tabbar .tab', { hasText: 'Ưu đãi' }).click(); await yen(t);
    k('B5 bấm tab Ưu đãi lần nữa → bản vãng lai (không đăng nhập)', new URL(t.url()).pathname === '/uudai' && (await co(t, '#rewards .the-moi')) && !(await co(t, '#rewards .ud-dai')));
  });

  // A — lời chào + xưng hô
  for (const rong of [360, 390, 430]) {
    await ca(`chao-${rong}`, { rong }, async (t) => {
      await mo(t, '/trangchu');
      const h1 = await chu(t, '#home h1');
      k(`A1 [${rong}] Trang chủ: giờ POS 20:30 → "Chào buổi tối, chị Linh!"`, h1 === 'Chào buổi tối, chị Linh!', h1);
      k(`A1 [${rong}] lời chào không tràn ngang`, await khongTran(t));
      if (rong === 360) await chup(t, 'ung-dung_trang-chu-dau_360');
    });
  }
  await ca('chao-khach', { token: '' }, async (t) => {
    await mo(t, '/trangchu');
    k('A1 chưa đăng nhập → "Chào bạn!"', (await chu(t, '#home h1')) === 'Chào bạn!');
  });
  await ca('chao-chua-xung-ho', { pos: { khach: { xung_ho: null } } }, async (t) => {
    await mo(t, '/trangchu');
    k('A1 khách cũ chưa có xưng hô → "Chào buổi tối, Nguyễn Linh!"', (await chu(t, '#home h1')) === 'Chào buổi tối, Nguyễn Linh!', await chu(t, '#home h1'));
  });
  await ca('chao-chua-bay-gio', { gio: 'hỏng', pos: { khach: { xung_ho: 'anh' } } }, async (t) => {
    await mo(t, '/trangchu');
    k('A1 POS không trả bay_gio → "Chào anh Linh!"', (await chu(t, '#home h1')) === 'Chào anh Linh!', await chu(t, '#home h1'));
  });
  await ca('chao-chua-ten', { pos: { khach: { ten: '' } } }, async (t) => {
    await mo(t, '/trangchu');
    k('A1 có xưng hô, chưa có tên → "Chào buổi tối, chị!"', (await chu(t, '#home h1')) === 'Chào buổi tối, chị!', await chu(t, '#home h1'));
  });

  for (const rong of [360, 390, 430]) {
    for (const cs of ['100%', '130%']) {
      await ca(`hoso-${rong}-${cs}`, { rong }, async (t) => {
        const nhan = `${rong}/${cs}`;
        await mo(t, '/taikhoan/thongtin', cs);
        const chips = await t.locator('.pf-chips').first().locator('button').allInnerTexts(); // khối xưng hô (thẻ đầu); Chính sách bản 2 thêm thẻ Thông tin thêm có nút Giới tính cũng .pf-chips
        k(`A3 [${nhan}] 7 nút xưng hô viết chữ thường như demo`, chips.join(' · ') === 'anh · chị · cô · chú · bác · em · bạn', chips.join(' · '));
        const pv = await chu(t, '.pf-prev');
        k(`A4 [${nhan}] xem trước “Chào buổi tối, chị Linh!”, xưng hô in đậm`, /Chào buổi tối,\s*chị\s*Linh!/.test(pv) && (await chu(t, '.pf-prev b')) === 'chị', pv);
        k(`A4 [${nhan}] không tràn ngang`, await khongTran(t));
        if (rong === 360 && cs === '100%') await chup(t, 'ung-dung_thong-tin-ca-nhan_360');
        if (rong === 390 && cs === '100%') {
          await t.locator('.pf-chips button', { hasText: 'anh' }).click(); await t.waitForSelector('.save-ok');
          k('A4 chọn "anh" → xem trước “… anh Linh!” ngay', /anh\s*Linh!/.test(await chu(t, '.pf-prev')));
        }
      });
    }
  }
  await ca('hoso-chua-ten', { pos: { khach: { ten: '' } } }, async (t) => {
    await mo(t, '/taikhoan/thongtin');
    k('A4 chưa có tên: xem trước “Chào buổi tối, chị!”, không khoảng trắng thừa trước "!"', /Chào buổi tối,\s*chị!/.test(await chu(t, '.pf-prev')), await chu(t, '.pf-prev'));
  });
  await ca('dang-ky-buoc-3', { token: '' }, async (t) => {
    await mo(t, '/dangnhap');
    // POS giả trả CAN_TEN? Không — vào thẳng bước 3 bằng cách bắt xac-minh trả CAN_TEN.
    await t.route(`${URL0}/api/kh/dang-nhap/xac-minh`, (r) => (JSON.parse(r.request().postData() || '{}').ten ? r.fallback() : r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'Cần thêm thông tin', code: 'CAN_TEN' }) })));
    await t.locator('#sdt').fill('0909123456'); await t.locator('#login .mk-zalo').click();
    await t.locator('#ma').fill('123456'); await t.getByRole('button', { name: 'Xác nhận' }).click(); await t.waitForSelector('.xh');
    k('A3 bước 3 "Thông tin của bạn": 7 nút xưng hô chữ thường', (await t.locator('.xh').allInnerTexts()).join(' · ') === 'anh · chị · cô · chú · bác · em · bạn', (await t.locator('.xh').allInnerTexts()).join(' · '));
  });

  await trinh.close();
}
