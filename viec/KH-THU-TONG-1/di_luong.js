#!/usr/bin/env node
// Đi 8 luồng của phiếu KH-THU-TONG-1 như khách thật trên App thật (Chromium) + POS giả (pos_gia.js). Mỗi bước: ảnh + chữ màn + lỗi console → nhật ký.
// Chạy: NODE_PATH=$(npm root -g) node viec/KH-THU-TONG-1/di_luong.js [số luồng ...]   (không ghi gì vào kho; ảnh ở $LUU_ANH_DIR, mặc định /tmp/may_thutong_anh)
'use strict';
const fs = require('fs');
const path = require('path');
const { taoPos, ganVao, URL0 } = require('./pos_gia.js');

const DIR = process.env.LUU_ANH_DIR || '/tmp/may_thutong_anh';
fs.mkdirSync(DIR, { recursive: true });
const NK = []; // { luong, co, buoc, anh, url, loi[], chu }
const QUAN_SAT = []; // { luong, co, chu } — điều thấy được để đối chiếu vào báo cáo
const BO_QUA_LOI = [/attribute d: Expected number, "… 0 2.2 2.2 0 010z"/, /ERR_TUNNEL_CONNECTION_FAILED/, /Failed to load resource: the server responded with a status of \d+/, /ServiceWorker|sw\.js/];

async function may(trinh, luong, co, { dn = null, manDau = false, pos = taoPos(), kho = {} } = {}, chay) {
  const [w, h] = co === 1280 ? [1280, 800] : [co, 844];
  for (const f of fs.readdirSync(DIR)) if (f.startsWith(`${luong}_${co}_`)) fs.unlinkSync(path.join(DIR, f));
  const ctx = await trinh.newContext({ viewport: { width: w, height: h }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN', acceptDownloads: true, permissions: ['geolocation'], geolocation: { latitude: 10.7769, longitude: 106.7009 } });
  await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
  const tok = dn ? pos.capToken(dn) : '';
  await ctx.addInitScript(({ tok, manDau, kho }) => {
    if (sessionStorage.getItem('da_gieo')) return;
    sessionStorage.setItem('da_gieo', '1');
    if (!manDau) localStorage.setItem('kh_ngay_man_dau', '2026-12-09');
    if (tok) { localStorage.setItem('kh_token', tok); }
    for (const [k, v] of Object.entries(kho)) localStorage.setItem(k, v);
  }, { tok, manDau, kho });
  await ganVao(ctx, pos);
  const t = await ctx.newPage();
  const loi = [];
  t.on('pageerror', (e) => loi.push('pageerror: ' + e.message.split('\n')[0]));
  t.on('console', (m) => { if (m.type() === 'error' && !BO_QUA_LOI.some((r) => r.test(m.text()))) loi.push('console: ' + m.text().slice(0, 200)); });
  t.setDefaultTimeout(5000);
  let n = 0;
  const S = {
    t, pos, ctx,
    buoc: async (ten, cho = 350) => {
      await t.waitForTimeout(cho);
      const anh = `${luong}_${co}_${String(++n).padStart(2, '0')}_${ten}.png`;
      await t.screenshot({ path: path.join(DIR, anh) }).catch(() => {});
      const chu = await t.evaluate(() => { const s = document.querySelector('.screen.active') || document.querySelector('#root'); const ph = [...document.querySelectorAll('.sheet.show, [role="dialog"], .toast.show')].map((x) => x.innerText).join(' | '); return ((s ? s.innerText : '') + (ph ? `\n[PHỦ] ${ph}` : '')).replace(/\n{2,}/g, '\n'); }).catch(() => '');
      NK.push({ luong, co, buoc: ten, anh, url: await t.evaluate(() => location.pathname + location.search).catch(() => ''), loi: loi.splice(0), chu: chu.slice(0, 1600) });
    },
    ghi: (chu) => QUAN_SAT.push({ luong, co, chu }),
    bam: async (chu, { trong = '', exact = false } = {}) => { const l = (trong ? t.locator(trong) : t).getByText(chu, { exact }).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click(); },
    nut: async (sel) => { const l = t.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click(); },
    co: async (sel) => (await t.locator(sel).filter({ visible: true }).count()) > 0,
    dongPhu: async () => { await t.waitForTimeout(300); const x = t.locator('.sheet.show').getByText('Để sau', { exact: true }); if (await x.count()) { await S.buoc('bang_qua_chao_mung', 0); await x.first().click(); } },
    tab: async (ten) => { await t.locator('.tabbar .tab, .mr-tren button', { hasText: ten }).filter({ visible: true }).first().click(); },
    url: () => t.evaluate(() => location.pathname + location.search),
  };
  try { await chay(S); } catch (e) {
    S.ghi(`DỪNG GIỮA CHỪNG: ${String(e.message).split('\n')[0]}`);
    await S.buoc('dung_giua_chung', 0);
  }
  if (loi.length) NK.push({ luong, co, buoc: 'cuoi', anh: '', url: '', loi: loi.splice(0), chu: '' });
  await ctx.close();
}

// ── Luồng 1: khách vãng lai ──
async function luong1(S) {
  const { t } = S;
  await t.goto(URL0 + '/'); await S.buoc('man_mo', 600);
  await S.bam('Bỏ qua'); await S.buoc('trang_chu', 600);
  await t.mouse.wheel(0, 900); await S.buoc('trang_chu_cuon');
  await S.tab('Menu'); await S.buoc('menu', 600);
  await S.nut('.cat-tiles .ct:nth-child(2)'); await S.buoc('menu_loc_nhom');
  await S.bam('Tất cả', { trong: '.cat-tiles' }).catch(() => {});
  await t.locator('.search-box input').fill('tra'); await S.buoc('menu_tim_tra_khong_dau');
  await t.locator('.search-box input').fill('zzz'); await S.buoc('menu_tim_khong_thay');
  await t.locator('.search-box input').fill('');
  await S.tab('Trang chủ'); await S.bam('Ngủ ngon'); await S.buoc('loc_nhu_cau_ngu_ngon', 500);
  await S.bam('Trà Lục Bảo'); await S.buoc('trang_mon', 500);
  await S.nut('.tcard:not(.dis)'); await S.nut('.tcard.on .tstep button[aria-label]:last-child'); await S.buoc('chon_topping_2_phan');
  await S.nut('.tcard.dis').catch(() => {}); await S.buoc('topping_het_khong_chon');
  await S.bam('Ít đá'); await t.locator('.note-in').fill('Ít đá, thêm gừng'); await S.buoc('ghi_chu');
  await S.nut('.qty-ctrl button[aria-label]:last-child'); await S.buoc('so_luong_2');
  await S.nut('.detail-addcart'); await S.buoc('da_them_quay_lai', 600);
  await S.tab('Giỏ hàng'); await S.buoc('gio_hang', 600);
  const coNut = await S.co('.checkout-btn'); if (coNut) { await S.nut('.checkout-btn'); await S.buoc('bam_tiep_tuc_moi_dang_nhap', 600); }
  else S.ghi('giỏ không có nút tiếp tục');
  await t.goto(URL0 + '/uudai'); await S.buoc('uu_dai_vang_lai', 700);
  await t.goto(URL0 + '/taikhoan'); await S.buoc('tai_khoan_vang_lai_chuyen_dang_nhap', 600);
}
// ── Luồng 2: đăng ký mới → mật khẩu → quên / đổi mật khẩu → PIN ──
async function luong2(S) {
  const { t } = S;
  await t.goto(URL0 + '/dangnhap'); await S.buoc('dang_nhap', 500);
  await t.fill('#sdt', '0987654321'); await S.bam('Nhận mã qua Zalo'); await S.buoc('nhap_ma', 500);
  await t.fill('#ma', '111111'); await S.nut('form button[type="submit"]'); await S.buoc('ma_sai', 500);
  await t.fill('#ma', '123456'); await S.nut('form button[type="submit"]'); await S.buoc('thong_tin_cua_ban', 500);
  await t.fill('#ten', 'Mai'); await S.bam('chị', { exact: true, trong: '.xh-hang' }); await t.fill('#dia-chi', '12 Lê Lợi, Quận 1');
  await t.check('.dy-o input[type="checkbox"]'); // KH-IOS-WEB-2: ô đồng ý Chính sách riêng tư bắt buộc (chat thêm khi gộp 07.12)
  await S.buoc('thong_tin_da_dien');
  await S.nut('form button[type="submit"]'); await S.buoc('tao_mat_khau', 600);
  await t.fill('#mat-khau-moi', '123'); await t.fill('#mat-khau-lai', '124'); await S.buoc('mk_lech');
  await t.fill('#mat-khau-moi', 'maimai88'); await t.fill('#mat-khau-lai', 'maimai88'); await S.buoc('mk_khop');
  await S.nut('form button[type="submit"]'); await S.buoc('dang_ky_xong', 900);
  if (await S.co('.sheet.show')) { await S.bam('Để sau'); await S.buoc('dong_bang_qua_chao', 400); }
  await S.tab('Tài khoản'); await S.buoc('tai_khoan', 700);
  await S.bam('Đăng xuất'); await S.buoc('da_dang_xuat', 700);
  S.ghi(`sau Đăng xuất: localStorage = ${await t.evaluate(() => Object.keys(localStorage).sort().join(','))}`);
  await t.goto(URL0 + '/dangnhap'); await S.buoc('dang_nhap_may_nho_so', 500);
  await t.fill('#mat-khau', 'saimatkhau'); await S.nut('form button[type="submit"]'); await S.buoc('mk_sai', 500);
  await t.fill('#mat-khau', 'maimai88'); await S.nut('form button[type="submit"]'); await S.buoc('dang_nhap_mk_xong', 800);
  // quên mật khẩu: đăng xuất → "Nhận mã qua Zalo" → mã → đặt mật khẩu mới
  await t.goto(URL0 + '/taikhoan'); await t.waitForTimeout(500); await S.bam('Đăng xuất'); await t.waitForTimeout(400);
  await t.goto(URL0 + '/dangnhap'); await t.waitForTimeout(400); await S.bam('Nhận mã qua Zalo'); await S.buoc('quen_mk_nhan_ma', 500);
  await t.fill('#ma', '123456'); await S.nut('form button[type="submit"]'); await S.buoc('quen_mk_dat_moi', 800);
  await t.fill('#mat-khau-moi', 'maimoi99'); await t.fill('#mat-khau-lai', 'maimoi99'); await S.nut('form button[type="submit"]'); await S.buoc('quen_mk_xong', 900);
  // đổi mật khẩu + đặt PIN
  await t.goto(URL0 + '/taikhoan/matkhau'); await S.buoc('man_mat_khau_pin', 800);
  await t.fill('#mk-cu', 'maimoi99').catch(() => S.ghi('Đổi mật khẩu: không có ô mật khẩu cũ'));
  await t.fill('#mk-moi', 'maimoi77'); await t.fill('#mk-lai', 'maimoi77'); await S.nut('#matkhau form button[type="submit"]'); await S.buoc('doi_mk_xong', 800);
  await S.bam('Đặt mã PIN', { exact: true }); await S.buoc('pin_bang', 400);
  const cham = async (so) => { for (const c of so) await t.locator('.pin-pad button', { hasText: new RegExp(`^${c}$`) }).click(); await t.locator('.pin-ok').click(); };
  await cham('1234'); await S.buoc('pin_nhap_lai', 300);
  await cham('1234'); await S.buoc('pin_xong', 700);
  S.ghi(`PIN POS giả sau đặt: ${S.pos.khach.get('0987654321').pin}`);
}
// ── Luồng 3: đặt đơn nhận tại quán ──
async function themMon(S, ten, so = 1) {
  const { t } = S;
  await t.goto(URL0 + '/menu'); await t.waitForTimeout(400);
  await S.bam(ten, { trong: '#catGrid' });
  await t.waitForTimeout(300);
  for (let i = 1; i < so; i++) await S.nut('.qty-ctrl button[aria-label]:last-child');
  await S.nut('.detail-addcart'); await t.waitForTimeout(400);
}
async function pin(t, so) { await t.waitForTimeout(250); await t.keyboard.type(so); await t.keyboard.press('Enter'); }
async function luong3(S) {
  const { t, pos } = S;
  await t.goto(URL0 + '/trangchu'); await t.waitForTimeout(800); await S.dongPhu();
  await themMon(S, 'Trà Lục Bảo'); await themMon(S, 'Tàu hũ Gừng');
  await t.goto(URL0 + '/giohang'); await S.buoc('gio_2_mon', 900);
  const oMa = t.locator('#cart input, .screen.active input').filter({ visible: true }).first();
  await oMa.fill('GIAM10'); await S.bam('Áp dụng', { exact: true }); await S.buoc('ma_giam_GIAM10', 900);
  await S.nut('.screen.active .checkout-btn'); await S.buoc('thanh_toan', 1000);
  await t.mouse.wheel(0, 800); await S.buoc('thanh_toan_cuon', 300);
  // (a) trả ví đủ? ví 50.000 < tổng → vi_qr
  S.ghi(`ví trước: ${pos.khach.get('0909123456').so_du_vi}`);
  const viBat = await t.locator('.the-vi .switch.on').count();
  if (!viBat && await S.co('.the-vi')) await S.nut('.the-vi');
  await S.buoc('bat_vi', 600);
  await S.nut('.nut-dat'); await S.buoc('bang_pin', 500);
  await pin(t, '1357'); await S.buoc('dat_vi_qr_xong', 1500);
  const ma1 = pos.khach.get('0909123456').don[0];
  S.ghi(`đơn 1: ${ma1 && JSON.stringify({ ma: ma1.ma, cach: ma1.cach_tra, tong: ma1.tong, giu: ma1.giu_vi, con: ma1.con_lai, vc: ma1.than.vouchers, mg: ma1.than.ma_giam })}`);
  await t.mouse.wheel(0, 700); await S.buoc('theo_doi_da_tra_cuon', 300);
  S.ghi(`sau đơn 1: ví ${pos.khach.get('0909123456').so_du_vi}`);
  // (b) đơn 2: ví không đủ → ví + QR; PIN sai rồi đúng; rồi HUỶ đơn chờ (ví nhả)
  await themMon(S, 'Tàu hũ Gừng');
  await t.goto(URL0 + '/giohang'); await t.waitForTimeout(700); await S.buoc('gio_truoc_dat_2', 200);
  await S.nut('.screen.active .checkout-btn'); await S.buoc('thanh_toan_2_vi_qr', 1000);
  await S.nut('.nut-dat'); await S.buoc('bang_pin_2', 500);
  await pin(t, '0000'); await S.buoc('pin_sai', 900);
  await pin(t, '1357'); await S.buoc('dat_vi_qr_xong', 1500);
  const d2 = pos.khach.get('0909123456').don[0];
  S.ghi(`đơn 2: ${JSON.stringify({ ma: d2.ma, cach: d2.cach_tra, tong: d2.tong, giu: d2.giu_vi, con: d2.con_lai })}, ví còn ${pos.khach.get('0909123456').so_du_vi}`);
  await S.bam('Huỷ đơn', { exact: true }); await S.buoc('hoi_huy', 500);
  const xn = t.locator('.sheet.show button, [role="dialog"] button, .hoi-xoa button').filter({ hasText: /Huỷ|Hủy/ }).filter({ visible: true });
  if (await xn.count()) { await xn.last().click(); }
  await S.buoc('da_huy', 1200);
  S.ghi(`sau huỷ: ${d2.tien_trinh}, ví ${pos.khach.get('0909123456').so_du_vi}`);
  // (c) đơn 3 chỉ QR, tiền về
  await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1000);
  if (await t.locator('.the-vi .switch.on').count()) await S.nut('.the-vi');
  await S.buoc('thanh_toan_chi_qr', 400);
  await S.nut('.nut-dat'); await S.buoc('dat_qr_xong', 1500);
  const d3 = pos.khach.get('0909123456').don[0]; pos.traTien('0909123456', d3.ma);
  S.ghi(`đơn 3: ${JSON.stringify({ ma: d3.ma, cach: d3.cach_tra, tong: d3.tong })}`);
  await t.waitForTimeout(6500); await S.buoc('sau_tien_ve', 300);
  await t.goto(URL0 + '/taikhoan/donhang'); await S.buoc('lich_su_don', 900);
  await t.goto(URL0 + '/giohang'); await S.buoc('gio_sau_tien_ve', 700);
}
// ── Luồng 4: giao Ahamove ──
async function luong4(S) {
  const { t, pos } = S;
  await t.goto(URL0 + '/trangchu'); await t.waitForTimeout(800); await S.dongPhu();
  await themMon(S, 'Trà Lục Bảo', 2);
  await t.goto(URL0 + '/thanhtoan'); await S.buoc('thanh_toan', 1000);
  await S.bam('Giao tận nơi'); await S.buoc('chon_giao', 700);
  await S.nut('.gh-gps'); await S.buoc('lay_vi_tri_gps', 1500);
  if (await S.co('.gh-bo-vi-tri')) { await S.nut('.gh-bo-vi-tri'); await S.buoc('bo_vi_tri', 500); }
  await t.fill('.gh-dia-chi', '12 Lê Lợi'); await t.locator('.gh-phuong').fill('Bến Ng'); await S.buoc('go_phuong', 700);
  if (await S.co('.gh-ds-o')) await S.nut('.gh-ds-o'); else S.ghi('Ô phường: gõ "Bến Ng" không ra gợi ý');
  await S.buoc('chon_phuong', 400);
  S.ghi(`người nhận điền sẵn: ${await t.locator('.gh-ten').inputValue()} / ${await t.locator('.gh-sdt').inputValue()}`);
  await S.nut('.gh-tinh'); await S.buoc('tinh_phi', 1500);
  if (await S.co('.gh-dung')) { await S.nut('.gh-dung'); await S.buoc('dung_dia_chi', 800); }
  await t.mouse.wheel(0, 1200); await S.buoc('bang_tien_giao', 500);
  const bg = pos.goi.filter((g) => g.duong === '/gio/bao-gia').slice(-1)[0];
  S.ghi(`báo giá giao cuối: ${bg && JSON.stringify(bg.than)}`);
  S.ghi(`báo phí gửi: ${JSON.stringify(pos.goi.filter((g) => g.duong === '/giao/bao-phi').map((g) => g.than))}`);
  if (await t.locator('.the-vi .switch.on').count()) await S.nut('.the-vi');
  await S.nut('.nut-dat'); await S.buoc('dat_giao_xong', 1800);
  const d = pos.khach.get('0909123456').don[0];
  S.ghi(`đơn giao: ${d && JSON.stringify({ ma: d.ma, cach_nhan: d.cach_nhan, tong: d.tong, giao: d.giao })}`);
  if (d) { pos.traTien('0909123456', d.ma); d.giao.trang_thai = 'co_tai_xe'; d.giao.tai_xe = { ten: 'Nguyễn Văn Tài', sdt: '0901112223', bien_so: '59X1-123.45' }; }
  await t.waitForTimeout(6500); await S.buoc('theo_doi_co_tai_xe', 300);
}
// ── Luồng 5: ví, thẻ, quà, điểm, giới thiệu, nhận điểm bằng mã bill ──
async function luong5(S) {
  const { t, pos } = S;
  await t.goto(URL0 + '/trangchu'); await t.waitForTimeout(800); await S.dongPhu();
  await t.goto(URL0 + '/uudai'); await S.buoc('uu_dai', 900);
  await t.goto(URL0 + '/uudai/vi'); await S.buoc('vi', 900);
  await t.goto(URL0 + '/uudai/vi?nap=1'); await S.buoc('chon_goi_nap', 700);
  await t.goto(URL0 + '/uudai/vi/nap?goi=1'); await S.buoc('thanh_toan_nap', 1000);
  await S.nut('.nut-dat'); await S.buoc('nap_qr', 1500);
  const dn = pos.khach.get('0909123456').don[0]; pos.traTien('0909123456', dn.ma); await t.waitForTimeout(6500); await S.buoc('nap_tien_ve', 300);
  S.ghi(`ví sau nạp: ${pos.khach.get('0909123456').so_du_vi}`);
  await t.goto(URL0 + '/uudai/hang?h=1'); await S.buoc('hang_bac', 900);
  await t.goto(URL0 + '/uudai/hang/thanhtoan?h=1&thang=6'); await S.buoc('thanh_toan_the', 1000);
  await S.nut('.nut-dat'); await S.buoc('the_qr', 1500);
  const dt = pos.khach.get('0909123456').don[0]; pos.traTien('0909123456', dt.ma); await t.waitForTimeout(6500); await S.buoc('the_tien_ve', 300);
  await t.goto(URL0 + '/uudai/thequa'); await S.buoc('the_qua', 900);
  await t.goto(URL0 + '/uudai/thequa/mua?menh=1'); await S.buoc('mua_the_qua', 1000);
  await S.nut('.nut-dat'); await S.buoc('the_qua_qr', 1500);
  const dg = pos.khach.get('0909123456').don[0]; pos.traTien('0909123456', dg.ma); await t.waitForTimeout(6500); await S.buoc('the_qua_tien_ve', 300);
  await t.goto(URL0 + '/nhanqua?ma=ABCD-EFGH-JKLM'); await S.buoc('nhan_qua_link', 1000);
  S.ghi(`địa chỉ sau mở link nhận quà: ${await S.url()}`);
  const nhan = t.locator('.screen.active button').filter({ hasText: /Nhận|Nhập/ }).filter({ visible: true });
  if (await nhan.count()) { await nhan.first().click(); await S.buoc('nhan_qua_xong', 1000); }
  await t.goto(URL0 + '/uudai'); await t.waitForTimeout(800);
  if (await S.co('.dq-nut')) { await S.nut('.dq-nut'); await S.buoc('doi_qua', 900); } else S.ghi('Ưu đãi: không có nút Đổi quà (hien.dq mặc định tắt)');
  await t.goto(URL0 + '/taikhoan/moiban'); await S.buoc('moi_ban_be', 900);
  await t.goto(URL0 + '/tai?ma=BILL123'); await S.buoc('tai_ma_bill', 1000);
  S.ghi(`địa chỉ sau /tai?ma=: ${await S.url()}`);
  const nd = t.locator('.screen.active button, .screen.active [role="button"]').filter({ hasText: /điểm/i }).filter({ visible: true });
  if (await nd.count()) { await nd.first().click(); await S.buoc('tai_vao_diem', 1000); }
  const nhanD = t.locator('.screen.active button').filter({ hasText: /Nhận điểm/ }).filter({ visible: true });
  if (await nhanD.count()) { await nhanD.first().click(); await S.buoc('nhan_diem_xong', 1000); }
  S.ghi(`điểm sau: ${pos.khach.get('0909123456').diem}`);
}
// ── Luồng 6: tiện ích + đăng xuất + khách khác ──
async function luong6(S) {
  const { t, pos } = S;
  await t.goto(URL0 + '/trangchu'); await t.waitForTimeout(800); await S.dongPhu();
  await t.goto(URL0 + '/tracnghiem'); await S.buoc('trac_nghiem', 900);
  await S.nut('.sex'); await S.nut('.screen.active .checkout-btn'); await S.buoc('trac_nghiem_bat_dau', 700);
  for (let i = 0; i < 90 && /\/lam/.test(await S.url()); i++) {
    if (await S.co('.tc-opt.abcd')) { const o = t.locator('.tc-opt.abcd').filter({ visible: true }); await o.nth(i % 4 === 0 ? 3 : i % 3).click().catch(() => {}); await t.waitForTimeout(260); if (i === 10) await S.buoc('trac_nghiem_cau_11', 50); continue; }
    if (await S.co('.tc-opt')) { await S.buoc('trac_nghiem_khi_hau', 100); await S.nut('.tc-opt'); await S.bam('Xem kết quả'); await t.waitForTimeout(600); break; }
    await t.waitForTimeout(300);
  }
  await S.buoc('trac_nghiem_ket_qua', 800);
  const dy = t.locator('.screen.active button').filter({ hasText: /Đồng ý/ }).filter({ visible: true });
  if (await dy.count()) { await dy.first().click(); await S.buoc('dong_y_luu', 700); }
  const tren = t.locator('.screen.active button').filter({ hasText: /Trên 80/ }).filter({ visible: true });
  if (await tren.count()) { await tren.first().click(); await S.buoc('phu_hop_tren_80', 700); await t.mouse.wheel(0, 1200); await S.buoc('goi_y_mon', 400); }
  else S.ghi('Kết quả trắc nghiệm: không thấy nút "Trên 80%"');
  const doi = t.locator('.screen.active').getByText('Đổi', { exact: true }).filter({ visible: true });
  if (await doi.count()) { await doi.first().click(); await t.waitForTimeout(300); const duoi = t.locator('.screen.active button').filter({ hasText: /Dưới 80/ }).filter({ visible: true }); if (await duoi.count()) { await duoi.first().click(); await S.buoc('phu_hop_duoi_80', 600); } }
  S.ghi(`gửi POS kết quả trắc nghiệm? ${pos.goi.filter((g) => /trac/.test(g.duong)).map((g) => g.pt + ' ' + g.duong).join(', ') || 'không'}`);
  await t.goto(URL0 + '/kehoach'); await S.buoc('ke_hoach', 900);
  await t.goto(URL0 + '/kehoach/vankhan'); await S.buoc('van_khan', 900);
  await t.goto(URL0 + '/kehoach/ngayle'); await S.buoc('ngay_le', 900);
  await t.goto(URL0 + '/kehoach/uongthuoc'); await S.buoc('uong_thuoc', 900);
  await S.bam('＋ Thêm').catch(() => {}); await S.buoc('them_thuoc', 600);
  const oThuoc = t.locator('.sheet.show input[type="text"], .sheet.show input:not([type])').first();
  if (await oThuoc.count()) { await oThuoc.fill('Thuốc bổ'); const luu = t.locator('.sheet.show button').filter({ hasText: /Lưu|Thêm/ }).filter({ visible: true }); if (await luu.count()) await luu.last().click(); await S.buoc('da_them_thuoc', 700); }
  S.ghi(`localStorage trước đăng xuất: ${await t.evaluate(() => Object.keys(localStorage).sort().join(','))}`);
  await t.goto(URL0 + '/taikhoan'); await t.waitForTimeout(600); await S.bam('Đăng xuất'); await S.buoc('dang_xuat', 800);
  S.ghi(`localStorage sau đăng xuất: ${await t.evaluate(() => Object.keys(localStorage).sort().join(','))}`);
  await t.goto(URL0 + '/dangnhap'); await t.waitForTimeout(500);
  if (await S.co('.mk-so')) { await S.bam('Không phải bạn?'); }
  await t.fill('#sdt', '0912000111'); await t.fill('#mat-khau', 'matkhau2'); await S.nut('form button[type="submit"]'); await S.buoc('khach_khac_dang_nhap', 1200);
  S.ghi(`localStorage khách khác: ${await t.evaluate(() => Object.keys(localStorage).sort().join(','))}`);
  await t.goto(URL0 + '/kehoach'); await S.buoc('khach_khac_ke_hoach', 900);
  await t.goto(URL0 + '/tracnghiem'); await S.buoc('khach_khac_trac_nghiem', 900);
}
// ── Luồng 7: /admin ──
async function luong7(S) {
  const { t, pos } = S;
  await t.goto(URL0 + '/admin'); await S.buoc('admin_dang_nhap', 700);
  await t.fill('input[name="ten"]', 'linh'); await t.fill('input[name="mat_khau"]', 'sai'); await S.nut('#qt-dang-nhap button[type="submit"]'); await S.buoc('admin_sai_mk', 500);
  await t.fill('input[name="mat_khau"]', 'dung'); await S.nut('#qt-dang-nhap button[type="submit"]'); await S.buoc('admin_bang', 800);
  await S.bam('Bật Chế độ sửa'); await S.buoc('che_do_sua_trang_chu', 1000);
  await S.bam('Đi tới màn', { trong: '.cms-bar' }); await S.buoc('di_toi_man', 600);
  const dsMan = ['', ...await t.locator('#sheetCms .cs-go button').evaluateAll((d) => d.map((x) => x.innerText.trim()))];
  S.ghi(`Đi tới màn: ${dsMan.length} mục — ${dsMan.slice(0, 60).join(' · ')}`);
  // đi một vòng mọi màn trong danh sách, chụp ảnh từng màn
  const tong = dsMan.length;
  for (let i = 1; i < (process.env.IT_MAN ? 2 : tong); i++) {
    if (!(await t.locator('#sheetCms').filter({ visible: true }).count())) { await S.bam('Đi tới màn', { trong: '.cms-bar' }).catch(() => {}); await t.waitForTimeout(300); }
    const nut = t.locator('#sheetCms .cs-go button').nth(i - 1);
    if (!(await nut.count())) continue;
    await nut.click().catch(() => {}); await t.waitForTimeout(500);
    await S.buoc(`man_${i}_${dsMan[i].replace(/[^\p{L}\p{N}]+/gu, '_').slice(0, 30)}`, 300);
  }
  // sửa chữ banner Trang chủ → Lưu → Cập nhật toàn bộ
  await t.goto(URL0 + '/trangchu'); await t.locator('.cms-bar').waitFor().catch(() => {});
  await t.locator('[data-nd="home.needs"]').first().scrollIntoViewIfNeeded().catch(() => {}); await t.waitForTimeout(1200);
  const but = t.locator('.cms-lop .cms-pen[data-but="home.needs"]');
  if (await but.count()) {
    await but.first().click(); await t.locator('[data-bang-sua="home.needs"] input.cs-in').fill('Chọn trà theo nhu cầu'); await S.buoc('sua_chu', 400);
    await S.nut('[data-bang-sua="home.needs"] .cs-next'); await S.buoc('luu_nhap', 700);
    await S.nut('[data-bang-sua="home.needs"] .cs-h button').catch(() => {});
  } else S.ghi('Không thấy bút ✎ của home.needs trên Trang chủ');
  // ẩn khối Giờ vàng qua "Chữ của màn này"
  await S.bam('Chữ của màn này', { trong: '.cms-bar' }); await t.waitForTimeout(500);
  const dongAn = t.locator('[data-chu-man="hien.home.gv"]');
  if (await dongAn.count()) { await dongAn.click(); await t.waitForTimeout(400); await S.buoc('bang_an_khoi', 300); const cb = t.locator('[data-bang-sua="hien.home.gv"] input[type="checkbox"]'); if (await cb.count()) { await cb.click(); await S.nut('[data-bang-sua="hien.home.gv"] .cs-next'); await S.buoc('an_khoi_gio_vang', 700); } await S.nut('[data-bang-sua="hien.home.gv"] .cs-h button').catch(() => {}); }
  else S.ghi('Chữ của màn này: không có dòng hien.home.gv');
  // ẩn một khối
  const anKhoi = t.locator('.cms-lop .cms-pen[data-but^="hien."]');
  S.ghi(`bút công tắc ẩn/hiện trên Trang chủ: ${await anKhoi.count()}`);
  await S.bam('Cập nhật toàn bộ', { trong: '.cms-bar' }); await S.buoc('xem_lai_cap_nhat', 700);
  await t.locator('#sheetCms .cs-pub').click().catch(() => {}); await S.buoc('da_cap_nhat', 900);
  S.ghi(`kho ND: ${pos.nd.ban.length} bản, đang chạy ${pos.nd.dangChay}`);
  // xem như khách (máy khác, không vé)
  const ctx2 = await t.context().browser().newContext({ viewport: { width: 390, height: 844 } });
  await ganVao(ctx2, pos); await ctx2.addInitScript(() => localStorage.setItem('kh_ngay_man_dau', '2026-12-09'));
  const k = await ctx2.newPage(); await k.goto(URL0 + '/trangchu'); await k.waitForTimeout(1500);
  await k.screenshot({ path: path.join(DIR, 'L7_390_khach_thay_ban_moi.png') });
  S.ghi(`khách thấy: "${await k.locator('[data-nd="home.needs"]').first().textContent().catch(() => '')}" · ô Giờ vàng ${await k.locator('[data-nd^="home.gv"], .gv-mini').count()}`);
  // bản thứ hai: sửa lại chữ → Cập nhật, rồi quay lại bản 1 ở Lịch sử
  await t.locator('[data-nd="home.needs"]').first().scrollIntoViewIfNeeded().catch(() => {}); await t.waitForTimeout(800);
  if (await but.count()) { await but.first().click(); await t.locator('[data-bang-sua="home.needs"] input.cs-in').fill('Bản hai — chữ thử'); await S.nut('[data-bang-sua="home.needs"] .cs-next'); await t.waitForTimeout(600); await S.nut('[data-bang-sua="home.needs"] .cs-h button').catch(() => {}); }
  await S.bam('Cập nhật toàn bộ', { trong: '.cms-bar' }); await t.waitForTimeout(500); await t.locator('#sheetCms .cs-pub').click().catch(() => {}); await S.buoc('cap_nhat_ban_2', 900);
  await t.goto(URL0 + '/admin/lichsu'); await S.buoc('lich_su', 900);
  await t.locator('.cs-hi').nth(1).click().catch(() => {}); await S.buoc('xem_ban_1', 700);
  const ql = t.getByText('Quay lại bản này').filter({ visible: true });
  S.ghi(`Lịch sử: ${await ql.count()} nút "Quay lại bản này" (cần ≥ 2 bản mới có)`);
  if (await ql.count()) { await ql.last().click(); await S.buoc('hoi_quay_lai', 400); await t.locator('.cs-next').filter({ hasText: 'Quay lại' }).click().catch(() => {}); await S.buoc('da_quay_lai', 900); }
  await k.goto(URL0 + '/trangchu'); await k.waitForTimeout(1500);
  await k.screenshot({ path: path.join(DIR, 'L7_390_khach_sau_quay_lai.png') });
  S.ghi(`khách sau quay lại: "${await k.locator('[data-nd="home.needs"]').first().textContent().catch(() => '')}" · kho ${pos.nd.ban.length} bản, chạy ${pos.nd.dangChay}`);
  await ctx2.close();
}
// ── Luồng 8: tình huống xấu ──
async function luong8(S) {
  const { t, pos } = S;
  await t.goto(URL0 + '/trangchu'); await t.waitForTimeout(800); await S.dongPhu();
  pos.tinh.dong = true;
  await t.goto(URL0 + '/trangchu'); await S.buoc('quan_dong_trang_chu', 900);
  await themMon(S, 'Trà Lục Bảo');
  await t.goto(URL0 + '/thanhtoan'); await S.buoc('quan_dong_thanh_toan', 1000);
  pos.tinh.dong = false; pos.tinh.hetHang = 'TLB';
  await t.goto(URL0 + '/menu'); await S.buoc('mon_het_menu', 900);
  await t.goto(URL0 + '/giohang'); await S.buoc('mon_het_gio_hang', 900);
  await t.goto(URL0 + '/thanhtoan'); await S.buoc('mon_het_thanh_toan', 1000);
  pos.tinh.hetHang = ''; pos.tinh.loi500 = true;
  await t.goto(URL0 + '/menu'); await S.buoc('pos_500_menu', 1200);
  await t.goto(URL0 + '/thanhtoan'); await S.buoc('pos_500_thanh_toan', 1200);
  await t.goto(URL0 + '/taikhoan'); await S.buoc('pos_500_tai_khoan', 1200);
  pos.tinh.loi500 = false; pos.tinh.cham = 3000;
  await t.goto(URL0 + '/taikhoan/donhang'); await S.buoc('mang_cham_0_5s', 500); await S.buoc('mang_cham_4s', 3500);
  pos.tinh.cham = 0;
  // bấm "Đặt" hai lần nhanh (QR)
  await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1500);
  if (await t.locator('.the-vi .switch.on').count()) await S.nut('.the-vi');
  const soTruoc = pos.goi.filter((g) => g.pt === 'POST' && g.duong === '/don').length;
  await t.locator('.nut-dat').dblclick().catch(() => {}); await S.buoc('bam_dat_hai_lan', 1800);
  const guiDon = pos.goi.filter((g) => g.pt === 'POST' && g.duong === '/don').slice(soTruoc);
  S.ghi(`bấm Đặt 2 lần: ${guiDon.length} POST /don, ${[...new Set(guiDon.map((g) => g.than.khoa_gui))].length} khoá gửi; số đơn của khách: ${pos.khach.get('0909123456').don.length}`);
  // tải lại trang giữa chừng (đang ở Theo dõi đơn QR)
  await t.reload(); await S.buoc('tai_lai_theo_doi', 1500);
  // huỷ đơn chờ để đặt tiếp
  if (await S.co('.nut-huy')) { await S.nut('.nut-huy'); await t.waitForTimeout(1200); }
  // hết phiên giữa thanh toán
  await themMon(S, 'Tàu hũ Gừng');
  await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1200); await S.buoc('truoc_het_phien', 100);
  pos.tinh.hetPhien = true;
  await S.nut('.nut-dat').catch(() => {}); await S.buoc('het_phien_bam_dat', 1500);
  if (await S.co('.pin-sheet')) { await pin(t, '1357'); await S.buoc('het_phien_sau_pin', 1500); }
  S.ghi(`hết phiên: địa chỉ ${await S.url()}, giỏ ${await t.evaluate(() => localStorage.getItem('kh_gio'))}, bản ghi gửi ${await t.evaluate(() => localStorage.getItem('kh_don_gui'))}`);
  pos.tinh.hetPhien = false;
  await t.evaluate((x) => localStorage.setItem('kh_token', x), pos.capToken('0909123456'));
  await t.goto(URL0 + '/thanhtoan'); await S.buoc('dang_nhap_lai_thanh_toan', 1500);
  // Back / Tiến
  await t.goto(URL0 + '/menu'); await t.waitForTimeout(500); await S.bam('Trà Phổ Nhĩ Táo Đỏ', { trong: '#catGrid' }); await t.waitForTimeout(500);
  await t.goBack(); await S.buoc('back_ve_menu', 600); await t.goForward(); await S.buoc('tien_ve_mon', 600);
  await t.goto(URL0 + '/khong-co-trang-nay'); await S.buoc('trang_la', 600);
}
const LUONG = { 1: luong1, 2: luong2, 3: luong3, 4: luong4, 5: luong5, 6: luong6, 7: luong7, 8: luong8 };
const CO_LUONG = { 1: [390, 360, 430, 1280], 2: [390, 360, 430, 1280], 3: [390, 360, 430, 1280] };
const DN_LUONG = { 3: '0909123456', 4: '0909123456', 5: '0909123456', 6: '0909123456', 8: '0909123456' };

if (require.main === module) (async () => {
  const pw = require('playwright');
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const chon = process.argv.slice(2).map(Number).filter(Boolean);
  const chiCo = process.env.CO ? process.env.CO.split(',').map(Number) : null;
  for (const so of (chon.length ? chon : Object.keys(LUONG).map(Number))) {
    for (const co of (chiCo || CO_LUONG[so] || [390])) {
      await may(trinh, `L${so}`, co, { dn: DN_LUONG[so] || null, manDau: so === 1 }, LUONG[so]);
    }
  }
  await trinh.close();
  const f = path.join(DIR, `nhat_ky_${chon.join('_') || 'tat_ca'}.json`);
  fs.writeFileSync(f, JSON.stringify({ NK, QUAN_SAT }, null, 1));
  for (const x of NK) console.log(`[${x.luong} ${x.co}] ${x.buoc} ${x.url} ${x.loi.length ? '⚠ ' + x.loi.join(' ‖ ') : ''}`);
  for (const q of QUAN_SAT) console.log(`QS [${q.luong} ${q.co}] ${q.chu}`);
  console.log('nhật ký:', f);
})();
module.exports = { may };
