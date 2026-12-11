#!/usr/bin/env node
// THỬ KH-HOSO-1 — Hồ sơ: Email + Giới tính (không bắt buộc, hợp đồng v30 HO-SO-2) sau công tắc `hien.hoso.thongTinThem` (mặc định TẮT) + câu ngày sinh mới.
// Phần 1: đọc nguồn + hàm thuần + danh mục (không trình duyệt) · Phần 2: App thật trong Chromium + POS giả theo v30.
// Chạy: node cong_cu/thu_KHHOSO1.js → dòng cuối "n đạt · m hỏng". KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// LUU_ANH_DIR=<thư mục> → lưu ảnh chụp (viec/KH-HOSO-1/so_anh/).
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

const CAU_SINH = 'Ngày sinh — để Tứ Quý Đường gửi bạn món quà sinh nhật dành riêng cho bạn. Ngày sinh chỉ nhập một lần và không thay đổi được sau đó, bạn vui lòng nhập thật chính xác. Khi nhận quà, quán sẽ nhờ bạn cho xem giấy tờ có ngày sinh — chỉ để quà đến đúng tay bạn.';
const CONG_TAC = 'hien.hoso.thongTinThem';
const KHOA_MOI = ['hs.tt.t', 'hs.em.nhan', 'hs.em.goiY', 'hs.em.sai', 'hs.gt.nhan', 'hs.gt.nu', 'hs.gt.nam', 'hs.gt.khac', 'hs.gt.khongNoi', 'hs.gt.bo', 'hs.gt.loi', 'hs.tt.nut', 'hs.tt.daLuu', 'hs.em.goHoi', 'hs.em.go', 'hs.em.giu'];

const MENU = { success: true, data: [
  { ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà Đông Y', gia: 30000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [] },
] };
const GHD = { success: true, bay_gio: '2026-12-05T20:30:00', dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] };
const KHACH = { sdt: '0909123456', ten: 'Nguyễn Linh', ngay_tao: '2026-01-01T08:00:00', xung_ho: 'chi', dia_chi: null, ngay_sinh: null, email: null, gioi_tinh: null, qr: 'QR', hang: null, so_du_vi: 0 };
const BAT = JSON.stringify({ so_ban: 9, gia_tri: { [CONG_TAC]: true } });
const TAT = JSON.stringify({ so_ban: 9, gia_tri: { [CONG_TAC]: false } }); // ca TẮT đặt công tắc tắt rõ ràng (mặc định bật cùng Chính sách bản 3 — KH-CS-2)

(async () => {
  console.log('Phần 1 — hàm thuần + đọc nguồn + danh mục');

  const hs = doc('src/pages/HoSo.jsx');

  await thu('A1', async () => {
    const hang = /const EMAIL_TOI_DA = (\d+);/.exec(hs);
    const ham = /export const emailSoBo = ([^\n]+);\n/.exec(hs);
    k('A1 HoSo.jsx xuất hàm thuần `emailSoBo` + hằng `EMAIL_TOI_DA` = 120', !!hang && !!ham && hang[1] === '120', 'thiếu emailSoBo / EMAIL_TOI_DA');
    if (!hang || !ham) return;
    const f = new Function('EMAIL_TOI_DA', `return ${ham[1]};`)(Number(hang[1]));
    const tot = ['a@b.vn', ' Linh@Gmail.com ', 'a@b', 'a'.repeat(114) + '@b.com'];
    const xau = ['', '   ', 'abc', '@b.vn', 'a@', 'a@@b', 'a@b@c', 'a b@c.vn', 'a'.repeat(115) + '@b.com', null, undefined, 123];
    k('A1 emailSoBo: một @, có chữ hai bên, ≤ 120 ký tự → đúng', tot.every((s) => f(s) === true), tot.filter((s) => f(s) !== true).join('|'));
    k('A1 emailSoBo: trống, thiếu @, hai @, trống một bên, có cách, > 120, không phải chuỗi → sai', xau.every((s) => f(s) === false), xau.filter((s) => f(s) !== false).map(String).join('|'));
    k('A1 có bước hỏi lại khi xoá email (hs.em.goHoi / hs.em.go / hs.em.giu trong HoSo.jsx)', ['hs.em.goHoi', 'hs.em.go', 'hs.em.giu'].every((x) => hs.includes(`'${x}'`)));
    k('A1 xoá email gửi `email: null` (không gửi chuỗi rỗng)', /email: [^}]*\|\| null/.test(hs));
  });

  await thu('A2', async () => {
    k('A2 thẻ `ThongTinThem` dùng chung `dungLuu` (≥ 5 nơi gọi: 4 thẻ cũ + thẻ mới)', /function ThongTinThem/.test(hs) && (hs.match(/dungLuu\(/g) || []).length >= 5);
    k('A2 `ThongTinThem` đặt sau <SuaTen>, trước <NgaySinh> (phiếu: sau "Thông tin")', hs.indexOf('<SuaTen') > 0 && hs.indexOf('<SuaTen') < hs.indexOf('<ThongTinThem') && hs.indexOf('<ThongTinThem') < hs.indexOf('<NgaySinh'));
    k("A3 thẻ mới chỉ vẽ khi ndHien('hien.hoso.thongTinThem')", new RegExp(`ndHien\\('${CONG_TAC.replace(/\./g, '\\.')}'\\)\\s*&&\\s*<ThongTinThem`).test(hs));
  });

  await thu('A4', async () => {
    const IDX = await nap('src/noiDung/nd/index.js');
    const ND = await nap('src/noiDung/nd.js');
    const DM = IDX.DANH_MUC;
    const theo = new Map(DM.map((m) => [m.khoa, m]));
    k('A4 `hs.ns.goiY` macDinh = câu ngày sinh mới nguyên văn (doan, sửa được ở /admin)', theo.get('hs.ns.goiY')?.macDinh === CAU_SINH && theo.get('hs.ns.goiY')?.loai === 'doan', theo.get('hs.ns.goiY')?.macDinh);
    const tat = theo.get(CONG_TAC);
    const BAN2 = Number((/export const PHIEN_BAN_CHINH_SACH = (\d+)/.exec(doc('src/chinhSach.js')) || [])[1]) >= 2; // KH-CS-2: bật cùng Chính sách bản 3 (đọc từ mã)
    k('A5 công tắc `hien.hoso.thongTinThem`: battat, macDinh theo Chính sách (bản 1 → TẮT, bản 2 → BẬT), nhóm Hồ sơ', !!tat && tat.loai === 'battat' && tat.macDinh === BAN2 && tat.man === 'Hồ sơ', JSON.stringify(tat));
    const thieu = KHOA_MOI.filter((x) => theo.get(x)?.man !== 'Hồ sơ');
    k(`A5 ${KHOA_MOI.length} khoá chữ mới đều có trong danh mục nhóm Hồ sơ`, thieu.length === 0, thieu.join(','));
    const khongDung = KHOA_MOI.filter((x) => !hs.includes(`'${x}'`) && !hs.includes(`"${x}"`));
    k('A5 mọi khoá mới được HoSo.jsx đọc qua nd() / <Chu> (có data-nd, không chữ viết thẳng)', khongDung.length === 0, khongDung.join(','));
    k('A5 kiemDanhMuc(TOÀN BỘ danh mục) = 0 lỗi', ND.kiemDanhMuc(DM).length === 0, ND.kiemDanhMuc(DM).join(' | '));
    const ban = (v) => { ND.datBanNoiDung({ so_ban: 1, gia_tri: v }); return ND.ndHien(CONG_TAC); };
    k('A5 không có bản nội dung → ndHien theo mặc định; bản bật công tắc → BẬT', ban({}) === BAN2 && ban({ [CONG_TAC]: true }) === true);
    ND.datBanNoiDung(null);
    const man = await nap('src/noiDung/manNhom.js');
    k('A5 mục mới tới được ở /admin: tuyến thongtin → nhóm "Hồ sơ" (Chữ của màn này)', (man.NHOM_THEO_TRANG.thongtin || []).includes('Hồ sơ'));
    const tim = man.timChu(DM, 'thông tin thêm', (m) => m.macDinh);
    k('A5 ô "Tìm chữ" tìm ra thẻ mới', tim.some((m) => m.khoa === 'hs.tt.t'), String(tim.length));
  });

  await thu('A6', async () => {
    const { CAN_TU_POS } = await nap('src/kiemKhop/canTuPos.js');
    const m = CAN_TU_POS.find((x) => x.cua === 'GET /toi' && x.truong.includes('khach.email'));
    k('A6 canTuPos: GET /toi có `khach.email` + `khach.gioi_tinh` (co:true, viec_pos HO-SO-2)', !!m && m.truong.includes('khach.gioi_tinh') && m.co === true && m.viec_pos === 'HO-SO-2', JSON.stringify(m));
    const sua = CAN_TU_POS.find((x) => x.cua === 'PUT /toi');
    k('A6 canTuPos: PUT /toi co:true (tên ghi email, giới tính)', !!sua && sua.co === true && /email/i.test(sua.ten) && /gi[ớơ]i t[ií]nh/i.test(sua.ten), sua && sua.ten);
    k('A6 dòng chờ `ho_so_them` không còn nhắc email (đã có cửa)', !CAN_TU_POS.some((x) => x.ma === 'ho_so_them' && /email/i.test(x.ten)));
  });

  await thu('K2', async () => {
    k('K2 HoSo.jsx không đụng localStorage / luuMay (email, giới tính chỉ ở POS)', !/localStorage|luuMay|sessionStorage/.test(hs));
    const tt = doc('src/tomTatLuu.js');
    k('K2 bản tóm tắt trên máy (tomTatLuu.js) không có email / gioi_tinh', !/email|gioi_tinh/.test(tt));
    k('K2 phiếu cấm: HoSo.jsx không đụng `hoa_don`, không gửi trong đăng ký', !/hoa_don/.test(hs) && !/email|gioi_tinh/.test(doc('src/luongDangNhap.js')));
  });

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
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
  if (luuAnh) fs.mkdirSync(luuAnh, { recursive: true });

  // POS giả theo v30. pos.khach ghi đè hồ sơ; pos.put(than, S) → { status, body } thay PUT /toi mặc định; pos.cho = ms chờ trước khi trả PUT; bat = công tắc BẬT (bản nội dung trên máy).
  async function ca(ten, { rong = 390, pos = {}, bat = false } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    const t = await ctx.newPage();
    const loi = [];
    t.on('pageerror', (e) => loi.push(e.message));
    await t.clock.install({ time: new Date('2026-12-05T20:30:00+07:00') }); await t.clock.resume();
    await t.addInitScript(() => { try { sessionStorage.setItem('kh_da_xem_man_dau', '1'); } catch { /* bỏ qua */ } });
    await t.addInitScript(([tk, nd]) => { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_token', tk); if (nd) localStorage.setItem('kh_nd_ban', nd); } }, ['tok-A', bat ? BAT : TAT]);
    const S = { goi: [], khach: { ...KHACH, ...pos.khach } };
    await t.route(`${URL0}/**`, async (r) => {
      const u = new URL(r.request().url()), p = u.pathname, auth = r.request().headers().authorization || '';
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const duong = p.slice('/api/kh'.length);
      let than; try { than = r.request().postData() ? JSON.parse(r.request().postData()) : undefined; } catch { than = undefined; }
      S.goi.push({ pt: r.request().method(), duong, than });
      if (duong === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (duong === '/hang') return json(200, { success: true, data: [] });
      if (duong === '/gio-hoat-dong') return json(200, GHD);
      if (duong === '/menu') return json(200, MENU);
      if (auth !== 'Bearer tok-A') return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
      if (duong === '/gia-han') return json(200, { success: true, token: 'tok-A', het_han: '2027-01-05T08:00:00' });
      if (duong === '/toi' && r.request().method() === 'PUT') {
        if (pos.cho) await new Promise((x) => setTimeout(x, pos.cho));
        const kq = pos.put ? pos.put(than, S) : { status: 200 };
        if (kq.status !== 200) return json(kq.status, kq.body);
        Object.assign(S.khach, than);
      }
      if (duong === '/toi') return json(200, { success: true, khach: S.khach });
      if (duong === '/diem') return json(200, { success: true, points: 0, history: [] });
      if (duong === '/voucher') return json(200, { success: true, data: [], ma_khach_moi: [] });
      if (duong.startsWith('/don')) return json(200, { success: true, data: [], tong: 0, trang: 1 });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    t.setDefaultTimeout(4000);
    try { await chay(t, S, loi); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
    if (loi.length) k(`ca ${ten}: trang không báo lỗi JS`, false, loi[0]);
  }
  const mo = async (t, duong = '/taikhoan/thongtin') => { await t.goto(URL0 + duong); await t.waitForSelector('.phone'); await t.waitForSelector('.pf-card'); await t.waitForTimeout(500); };
  const khongTran = (t) => t.evaluate(() => document.scrollingElement.scrollWidth <= window.innerWidth + 1);
  const chup = async (t, ten) => { if (luuAnh) await t.screenshot({ path: path.join(luuAnh, ten + '.png'), fullPage: true }); };
  const puts = (S) => S.goi.filter((g) => g.pt === 'PUT' && g.duong === '/toi');
  const the = (t) => t.locator('.pf-card', { hasText: 'Thông tin thêm' }).first();
  const luu = (t) => the(t).getByRole('button', { name: 'Lưu', exact: true });
  const EM = '#email-toi';
  const tieuDe = (t) => t.evaluate(() => [...document.querySelectorAll('.pf-card .tt')].map((e) => e.textContent));
  const goiLuu = (S) => JSON.stringify(puts(S).map((g) => g.than));

  // CÔNG TẮC TẮT (mặc định): Hồ sơ như hôm nay, câu ngày sinh mới, không gửi email / gioi_tinh
  for (const rong of [360, 390, 430]) {
    await ca(`tat-${rong}`, { rong }, async (t, S) => {
      const nhan = `TẮT ${rong}`;
      await mo(t);
      k(`A3 [${nhan}] không có thẻ "Thông tin thêm", không có ô email`, (await the(t).count()) === 0 && (await t.locator(EM).count()) === 0 && !(await tieuDe(t)).some((x) => /thêm/.test(x)), (await tieuDe(t)).join('|'));
      k(`A3 [${nhan}] thứ tự thẻ như cũ: Quán gọi bạn là · Thông tin · Ngày sinh · Giao hàng` + ' (thẻ Bảo mật bỏ ở KH-SUA-2 B19 — gộp 06.12)', JSON.stringify(await tieuDe(t)) === JSON.stringify(['Quán gọi bạn là', 'Thông tin', 'Ngày sinh', 'Giao hàng']), JSON.stringify(await tieuDe(t)));
      const ns = await t.locator('.pf-card', { hasText: 'Ngày sinh' }).first().innerText();
      k(`A4 [${nhan}] thẻ Ngày sinh hiện câu mới nguyên văn (công tắc TẮT vẫn đổi)`, ns.replace(/\s+/g, ' ').includes(CAU_SINH) && !/Nhập đúng như căn cước/.test(ns), ns.slice(0, 160));
      k(`A2 [${nhan}] không tràn ngang`, await khongTran(t));
      await chup(t, `hoso_tat_${rong}`);
      if (rong !== 390) return;
      await t.locator('#ten-toi').fill('Nguyễn Linh B');
      await t.getByRole('button', { name: 'Lưu tên' }).click(); await t.waitForTimeout(400);
      await t.locator('#dia-chi-toi').fill('12 Lê Lợi');
      await t.getByRole('button', { name: 'Lưu địa chỉ' }).click(); await t.waitForTimeout(400);
      k(`A3 [${nhan}] lưu tên + địa chỉ: PUT /toi chỉ có ten / dia_chi — KHÔNG có email, gioi_tinh`, puts(S).length === 2 && puts(S).every((g) => !('email' in g.than) && !('gioi_tinh' in g.than)), goiLuu(S));
      const ls = await t.evaluate(() => JSON.stringify({ ...localStorage }));
      k(`A3 [${nhan}] localStorage không chứa email / gioi_tinh`, !/email|gioi_tinh/.test(ls));
    });
  }

  // TẮT mà POS đã có email / giới tính (phiếu mục 3): đọc đúng, không vỡ, không hiện
  await ca('tat-co-du-lieu', { pos: { khach: { email: 'a@b.vn', gioi_tinh: 'nu' } } }, async (t, S) => {
    await mo(t);
    const chu = await t.locator('.phone').innerText();
    k('A3 [TẮT, POS đã trả email + gioi_tinh] Hồ sơ vẽ đủ 4 thẻ (thẻ Bảo mật bỏ ở KH-SUA-2 B19), không hiện email, không có ô email', JSON.stringify(await tieuDe(t)) === JSON.stringify(['Quán gọi bạn là', 'Thông tin', 'Ngày sinh', 'Giao hàng']) && !/a@b\.vn/.test(chu) && (await t.locator(EM).count()) === 0, JSON.stringify(await tieuDe(t)));
    await t.locator('#ten-toi').fill('Linh B');
    await t.getByRole('button', { name: 'Lưu tên' }).click(); await t.waitForTimeout(400);
    k('A3 [TẮT, POS đã trả email] lưu tên → thân PUT chỉ { ten }, không mang email / gioi_tinh về POS', puts(S).length >= 1 && puts(S).every((g) => !('email' in g.than) && !('gioi_tinh' in g.than)), goiLuu(S));
  });

  // CÔNG TẮC BẬT: hai ô hiện, lưu đúng khoá đã sửa
  for (const rong of [360, 390, 430]) {
    await ca(`bat-${rong}`, { rong, bat: true }, async (t, S) => {
      const nhan = `BẬT ${rong}`;
      await mo(t);
      k(`A2 [${nhan}] thẻ "Thông tin thêm" nằm sau thẻ Thông tin, trước Ngày sinh`, JSON.stringify(await tieuDe(t)) === JSON.stringify(['Quán gọi bạn là', 'Thông tin', 'Thông tin thêm', 'Ngày sinh', 'Giao hàng']), JSON.stringify(await tieuDe(t)));
      k(`A1 [${nhan}] ô email (type=email) + gợi ý + 4 lựa chọn giới tính đúng thứ tự`, (await t.locator(EM).getAttribute('type')) === 'email' && /gửi hoá đơn và liên hệ về đơn hàng/.test(await the(t).innerText()) /* KH-EMAIL-CHU-1: chữ mới */
        && JSON.stringify(await the(t).locator('.pf-chips button').allInnerTexts()) === JSON.stringify(['Nữ', 'Nam', 'Khác', 'Không muốn nói']), JSON.stringify(await the(t).locator('.pf-chips button').allInnerTexts()));
      k(`A2 [${nhan}] chưa sửa gì → nút Lưu tắt`, await luu(t).isDisabled());
      await t.locator(EM).fill('nguyen.thi.phuong.linh.tran.hoang.bao@ten-mien-rat-dai-dung-de-thu.com.vn');
      k(`A2 [${nhan}] email rất dài: không tràn ngang`, await khongTran(t));
      await chup(t, `hoso_bat_${rong}`);
      if (rong !== 390) return;

      // sai sơ bộ: nhắc, KHÔNG gửi
      await t.locator(EM).fill('abc');
      await luu(t).click();
      k(`A1 [${nhan}] "abc" + Lưu → nhắc dạng email ngay dưới ô, CHƯA gửi POS`, /Email chưa đúng dạng/.test(await the(t).innerText()) && puts(S).length === 0, goiLuu(S));
      await t.locator(EM).fill('  Linh@Gmail.com ');
      k(`A1 [${nhan}] sửa lại → câu nhắc biến mất`, !/Email chưa đúng dạng/.test(await the(t).innerText()));
      await luu(t).click(); await t.waitForTimeout(500);
      k(`A3 [${nhan}] lưu email: PUT /toi đúng MỘT lần, thân chỉ { email } (chữ thường, đã cắt cách)`, puts(S).length === 1 && JSON.stringify(puts(S)[0].than) === JSON.stringify({ email: 'linh@gmail.com' }), goiLuu(S));
      k(`A2 [${nhan}] báo "Đã lưu thông tin thêm", nút Lưu tắt lại`, (await the(t).locator('.save-ok').count()) === 1 && await luu(t).isDisabled());
      // chọn giới tính → chỉ { gioi_tinh }
      await the(t).getByRole('button', { name: 'Nữ', exact: true }).click();
      k(`A2 [${nhan}] chọn Nữ → chip sáng, Lưu mở`, (await the(t).getByRole('button', { name: 'Nữ', exact: true }).getAttribute('class') || '').includes('on') && await luu(t).isEnabled());
      await luu(t).click(); await t.waitForTimeout(500);
      k(`A3 [${nhan}] lưu giới tính: PUT thứ hai chỉ { gioi_tinh: 'nu' } — không gửi lại email`, puts(S).length === 2 && JSON.stringify(puts(S)[1].than) === JSON.stringify({ gioi_tinh: 'nu' }), goiLuu(S));
      const ls = await t.evaluate(() => JSON.stringify({ ...localStorage }));
      k(`K2 [${nhan}] localStorage không chứa email / giới tính vừa lưu`, !/linh@gmail|gioi_tinh|"nu"/.test(ls), ls.slice(0, 200));
      // tải lại: POS còn giữ
      await mo(t);
      k(`K4 [${nhan}] tải lại → ô email + chip Nữ còn đúng`, (await t.locator(EM).inputValue()) === 'linh@gmail.com' && (await the(t).getByRole('button', { name: 'Nữ', exact: true }).getAttribute('class') || '').includes('on'));
    });
  }

  // Bỏ chọn giới tính → null; không gửi email khi không sửa
  await ca('bo-chon', { bat: true, pos: { khach: { email: 'a@b.vn', gioi_tinh: 'nam' } } }, async (t, S) => {
    await mo(t);
    k('A1 [bỏ chọn] đã có Nam → chip Nam sáng, ô email điền sẵn', (await the(t).getByRole('button', { name: 'Nam', exact: true }).getAttribute('class') || '').includes('on') && (await t.locator(EM).inputValue()) === 'a@b.vn');
    await the(t).getByRole('button', { name: 'Bỏ chọn' }).click();
    await luu(t).click(); await t.waitForTimeout(500);
    k('K1 [bỏ chọn] Bỏ chọn + Lưu → PUT { gioi_tinh: null } (không có email)', puts(S).length === 1 && JSON.stringify(puts(S)[0].than) === JSON.stringify({ gioi_tinh: null }), goiLuu(S));
    k('K1 [bỏ chọn] sau khi bỏ, không chip nào sáng và nút "Bỏ chọn" ẩn', (await the(t).locator('.pf-chips button.on').count()) === 0 && (await the(t).getByRole('button', { name: 'Bỏ chọn' }).count()) === 0);
  });

  // Xoá email: hỏi lại → Giữ lại / Xoá
  await ca('xoa-email', { bat: true, pos: { khach: { email: 'a@b.vn' } } }, async (t, S) => {
    await mo(t);
    await t.locator(EM).fill('');
    await luu(t).click();
    const hoi = await the(t).innerText();
    k('A1 [xoá email] ô rỗng + Lưu → hỏi lại có địa chỉ cũ, CHƯA gửi POS', /Xoá email a@b\.vn khỏi hồ sơ\?/.test(hoi) && puts(S).length === 0, hoi);
    await chup(t, 'hoso_hoi-xoa-email_390');
    await the(t).getByRole('button', { name: 'Giữ lại' }).click();
    k('A1 [xoá email] "Giữ lại" → ô email trả về địa chỉ cũ, chưa gửi POS', (await t.locator(EM).inputValue()) === 'a@b.vn' && puts(S).length === 0);
    await t.locator(EM).fill('');
    await luu(t).click();
    await the(t).getByRole('button', { name: 'Xoá email' }).click(); await t.waitForTimeout(500);
    k('A1 [xoá email] "Xoá email" → PUT { email: null } đúng một lần', puts(S).length === 1 && JSON.stringify(puts(S)[0].than) === JSON.stringify({ email: null }), goiLuu(S));
    k('A1 [xoá email] xong: ô trống, không còn hộp hỏi', (await t.locator(EM).inputValue()) === '' && (await the(t).locator('.pf-xn').count()) === 0);
  });

  // Chưa có email, ô rỗng, chỉ đổi giới tính → không gửi email
  await ca('chi-gioi-tinh', { bat: true }, async (t, S) => {
    await mo(t);
    await the(t).getByRole('button', { name: 'Không muốn nói' }).click();
    await luu(t).click(); await t.waitForTimeout(500);
    k('K1 [chưa có email] chỉ chọn "Không muốn nói" → PUT { gioi_tinh: "khong_noi" }, không gửi email rỗng', puts(S).length === 1 && JSON.stringify(puts(S)[0].than) === JSON.stringify({ gioi_tinh: 'khong_noi' }), goiLuu(S));
  });

  // EMAIL_SAI từ POS: giữ ô (cả giới tính đang chọn), câu báo dưới ô email, không "đã lưu"
  await ca('email-sai', { bat: true, pos: { put: () => ({ status: 400, body: { error: 'Email không đúng dạng', code: 'EMAIL_SAI' } }) } }, async (t, S) => {
    await mo(t);
    await t.locator(EM).fill('a@b');
    await the(t).getByRole('button', { name: 'Nam', exact: true }).click();
    await luu(t).click(); await t.waitForTimeout(500);
    const chu = await the(t).innerText();
    k('K1 [EMAIL_SAI] POS từ chối → PUT mang cả hai trường, hiện câu báo email', puts(S).length === 1 && JSON.stringify(puts(S)[0].than) === JSON.stringify({ email: 'a@b', gioi_tinh: 'nam' }) && /Email chưa đúng dạng/.test(chu), goiLuu(S) + ' | ' + chu.slice(0, 200));
    k('K1 [EMAIL_SAI] ô email GIỮ nguyên chữ đang gõ + chip Nam vẫn sáng', (await t.locator(EM).inputValue()) === 'a@b' && (await the(t).getByRole('button', { name: 'Nam', exact: true }).getAttribute('class') || '').includes('on'));
    k('K1 [EMAIL_SAI] không báo "Đã lưu", nút Lưu vẫn mở để sửa lại', (await the(t).locator('.save-ok').count()) === 0 && await luu(t).isEnabled());
    await chup(t, 'hoso_loi-email_390');
    await t.locator(EM).fill('a@b.vn');
    k('K1 [EMAIL_SAI] gõ lại → câu báo mất', !/Email chưa đúng dạng/.test(await the(t).innerText()));
  });

  // GIOI_TINH_SAI: câu dự phòng, giữ ô
  await ca('gioi-tinh-sai', { bat: true, pos: { put: () => ({ status: 400, body: { error: 'Giới tính không hợp lệ', code: 'GIOI_TINH_SAI' } }) } }, async (t, S) => {
    await mo(t);
    await t.locator(EM).fill('a@b.vn');
    await the(t).getByRole('button', { name: 'Khác', exact: true }).click();
    await luu(t).click(); await t.waitForTimeout(500);
    const chu = await the(t).innerText();
    k('K1 [GIOI_TINH_SAI] hiện câu dự phòng, ô email + chip Khác giữ nguyên', /bạn chọn lại giúp mình/.test(chu) && (await t.locator(EM).inputValue()) === 'a@b.vn' && (await the(t).getByRole('button', { name: 'Khác', exact: true }).getAttribute('class') || '').includes('on'), chu.slice(0, 200));
  });

  // Lỗi khác của POS (máy chủ lỗi): giữ ô, hiện lời chung
  await ca('loi-chung', { bat: true, pos: { put: () => ({ status: 500, body: { error: 'Lỗi tạm', code: 'LOI_MAY_CHU' } }) } }, async (t) => {
    await mo(t);
    await t.locator(EM).fill('a@b.vn');
    await luu(t).click(); await t.waitForTimeout(500);
    k('K1 [lỗi máy chủ] ô email giữ nguyên, có báo lỗi (role=alert), không "Đã lưu"', (await t.locator(EM).inputValue()) === 'a@b.vn' && (await the(t).locator('[role=alert]').count()) >= 1 && (await the(t).locator('.save-ok').count()) === 0);
  });

  // Đang lưu: nút tắt, bấm lần hai không gửi lần hai
  await ca('dang-luu', { bat: true, pos: { cho: 700 } }, async (t, S) => {
    await mo(t);
    await t.locator(EM).fill('a@b.vn');
    await luu(t).click();
    await t.waitForTimeout(150);
    const tat = await luu(t).isDisabled();
    await luu(t).click({ force: true, timeout: 500 }).catch(() => {});
    await t.waitForTimeout(900);
    k('A2 [đang lưu] nút Lưu tắt trong lúc chờ POS; chỉ một PUT', tat && puts(S).length === 1, goiLuu(S));
  });

  // Hồ sơ POS đổi trong lúc mở màn (quầy sửa email; App làm mới ngầm): ô theo POS, nút Lưu KHÔNG mở oan, không ghi đè bản của quầy
  await ca('ho-doi-ngoai', { bat: true, pos: { khach: { email: 'a@b.vn', gioi_tinh: 'nu' } } }, async (t, S) => {
    await mo(t);
    S.khach.email = 'moi@x.vn'; S.khach.gioi_tinh = 'nam';
    await t.clock.fastForward(6 * 60 * 1000); await t.waitForTimeout(800);
    k('K5 [POS đổi giữa chừng] khách chưa gõ → ô email + chip theo bản mới của POS', (await t.locator(EM).inputValue()) === 'moi@x.vn' && (await the(t).getByRole('button', { name: 'Nam', exact: true }).getAttribute('class') || '').includes('on'), await t.locator(EM).inputValue());
    k('K5 [POS đổi giữa chừng] nút Lưu vẫn tắt (không có gì để lưu), không PUT nào', await luu(t).isDisabled() && puts(S).length === 0, goiLuu(S));
  });

  // Sơ bộ chỉ NHẮC (phiếu A1): lần bấm đầu nhắc, lần hai gửi cho POS quyết; giới tính đổi cùng lúc không bị giữ lại vô hạn
  await ca('so-bo-hai-lan', { bat: true, pos: { put: () => ({ status: 400, body: { error: 'Email không đúng dạng', code: 'EMAIL_SAI' } }) } }, async (t, S) => {
    await mo(t);
    await the(t).getByRole('button', { name: 'Nữ', exact: true }).click();
    await t.locator(EM).fill('abc');
    await luu(t).click();
    k('A1 [sơ bộ] bấm Lưu lần đầu với "abc": nhắc, CHƯA gửi', /Email chưa đúng dạng/.test(await the(t).innerText()) && puts(S).length === 0, goiLuu(S));
    await luu(t).click(); await t.waitForTimeout(500);
    k('A1 [sơ bộ] bấm Lưu lần hai: gửi cả { email, gioi_tinh } để POS quyết (không chặn hẳn)', puts(S).length === 1 && JSON.stringify(puts(S)[0].than) === JSON.stringify({ email: 'abc', gioi_tinh: 'nu' }), goiLuu(S));
  });

  // Hộp hỏi xoá email đang mở: chip giới tính không đổi được (câu hỏi chỉ nói về email)
  await ca('hoi-xoa-khoa-chip', { bat: true, pos: { khach: { email: 'a@b.vn' } } }, async (t, S) => {
    await mo(t);
    await t.locator(EM).fill('');
    await luu(t).click();
    k('A1 [xoá email] hộp hỏi đang mở → chip giới tính tắt (không lẫn vào bước xoá)', await the(t).getByRole('button', { name: 'Nữ', exact: true }).isDisabled() && puts(S).length === 0);
  });

  await trinh.close();
}
