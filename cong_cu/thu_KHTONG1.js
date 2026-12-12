#!/usr/bin/env node
// THỬ KH-THU-TONG-1 — bài KHOÁ: đi lại luồng 1 (khách vãng lai), 2 (đăng ký → mật khẩu), 3 (đặt đơn nhận tại quán: ví / ví + QR / huỷ / bấm Đặt hai lần),
// 7 (/admin: sửa chữ → Lưu → Cập nhật → khách thấy → Quay lại) trên App thật trong Chromium, POS giả MỘT chỗ viec/KH-THU-TONG-1/pos_gia.js (hợp đồng /api/kh + /api/nd).
// Phần 1 (luôn chạy): POS giả trả lời ĐỦ mọi cửa của khối máy đọc hợp đồng; mọi cửa api.js gọi có trong hợp đồng. Phần 2 (Chromium): bốn luồng.
// Ca "BIẾT LỖI: T-01 / T-02 / T-03" (viec/KH-THU-TONG-1/bao_cao_loi.md) đã thành ca thường ở KH-SUA-TONG-1.
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng). Chạy: node cong_cu/thu_KHTONG1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const tong = () => { console.log(`  (chạy hết ${Math.round(process.uptime())} giây — bộ kiểm cắt ở 120 giây)`); console.log(`\n${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); };

let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch (e) { /* bản gốc chưa có POS giả */ }
const SDT = '0909123456';

(async () => {
  console.log('Phần 1 — POS giả ↔ hợp đồng, cửa api.js');
  k('nạp POS giả viec/KH-THU-TONG-1/pos_gia.js', !!PG);
  if (!PG) return tong();
  let may = null;
  try { may = JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(docTho('thiet_ke/HOP_DONG_API_KH.md'))[1]); } catch { /* thiếu */ }
  k('đọc khối máy đọc của thiet_ke/HOP_DONG_API_KH.md (≥ 40 cửa)', !!may && may.cua.length >= 40, may && may.cua.length);
  if (!may) return tong();
  const P = PG.taoPos();
  const tok = P.capToken(SDT);
  const thieu = [];
  for (const c of may.cua) {
    const duong = c.duong.replace(':ma', 'A0').replace(':id', '1');
    const truoc = P.ngoaiHopDong.length;
    const x = P.traLoiKh(c.pt, duong, new URLSearchParams(), {}, c.token === true ? `Bearer ${tok}` : '');
    if (P.ngoaiHopDong.length > truoc || !x || !x.o || (x.st >= 400 && !x.o.code)) thieu.push(`${c.pt} ${c.duong}`);
  }
  k('POS giả có lời cho MỌI cửa của hợp đồng (lỗi luôn kèm `code`)', thieu.length === 0, thieu.join(', '));
  const api = docTho('src/api.js').replace(/\/\/[^\n]*/g, '');
  const cuaApi = [...api.matchAll(/goi\('(GET|POST|PUT|DELETE)', [`'](\/[^`'?]*)/g)].map((m) => `${m[1]} ${m[2].replace(/\$\{[^}]+\}/g, ':x')}`);
  const khop = (a) => may.cua.some((c) => `${c.pt} ${c.duong.replace(/:\w+/g, ':x')}` === a);
  // Cửa POS ĐÃ HẸN (DA_HEN_POS ở kiem_tra_truoc_khi_giao.js — chưa vào hợp đồng, App tự xử 404) không tính là lạ.
  const daHen = ((/const DA_HEN_POS = \[([^\]]*)\]/.exec(docTho('kiem_tra_truoc_khi_giao.js')) || [])[1] || '').match(/'[^']+'/g)?.map((x) => x.slice(1, -1).replace(/:\w+/g, ':x')) || [];
  const la = cuaApi.filter((a) => !khop(a) && !daHen.includes(a));
  k(`mọi cửa src/api.js gọi (${cuaApi.length}) có trong hợp đồng`, cuaApi.length >= 30 && la.length === 0, la.join(', '));
  const P2 = PG.taoPos();
  const bg = P2.traLoiKh('POST', '/gio/bao-gia', new URLSearchParams(), { mon: [{ ma: 'TLB', so_luong: 2 }], ma_giam: 'GIAM10', cach_nhan: 'tai_quan' }, `Bearer ${P2.capToken(SDT)}`);
  k('POS giả tự tính báo giá (2 × 35.000, mã 10 % → tổng 63.000)', bg.st === 200 && bg.o.tam_tinh === 70000 && bg.o.tong === 63000, JSON.stringify(bg.o));
  P2.tinh.hetPhien = true;
  k('công tắc hết phiên → cửa có token 401 KH_TOKEN_SAI; cửa không token vẫn 200', P2.traLoiKh('GET', '/toi', new URLSearchParams(), undefined, `Bearer ${tok}`).o.code === 'KH_TOKEN_SAI'
    && P2.traLoiKh('GET', '/gio-hoat-dong', new URLSearchParams(), undefined, '').st === 200);

  k('L1 (KH-CHAN-TRANG-3, chủ quán 12.12 09:20) /taikhoan mở cho vãng lai — màn Tài khoản rút gọn, không bắt đăng nhập ngay', /\{ trang: 'taikhoan', mau: '\/taikhoan', tab: 'taikhoan', tieuDe: 'tieuDe\.taikhoan' \}/.test(docTho('src/duongDan.js')));
  console.log('Phần 2 — App thật trong Chromium (390 × 844)');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  return tong();
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const doi = async (t, fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(60); } return false; };
  const chu = (t, sel = '.screen.active') => t.locator(sel).first().innerText().catch(() => '');
  const url = (t) => t.evaluate(() => location.pathname + location.search);
  async function may(ten, { dn = null, pos = taoPos() } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    const tk = dn ? pos.capToken(dn) : '';
    await ctx.addInitScript(({ tk }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-09');
      if (tk) localStorage.setItem('kh_token', tk);
    }, { tk });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(15000); // máy 2 lõi chạy song song nhiều việc: thao tác chờ tới 15 s, xong sớm thì đi tiếp
    const loiTrang = [];
    t.on('pageerror', (e) => loiTrang.push(e.message));
    try { await chay({ t, pos, ctx }); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loiTrang.length === 0, loiTrang[0]);
    await ctx.close();
  }
  const bamChu = async (t, s, trong = '.screen.active', exact = false) => { const l = t.locator(trong).getByText(s, { exact }).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click(); };
  const themMon = async (t, ten, so = 1) => {
    await t.goto(URL0 + '/menu'); await bamChu(t, ten, '#catGrid'); await t.locator('.detail-addcart').waitFor();
    for (let i = 1; i < so; i++) await t.click('.qty-ctrl button[aria-label]:last-child');
    await t.click('.detail-addcart'); await doi(t, async () => !/\/mon\//.test(await url(t)));
  };
  const pin = async (t, so) => { await t.locator('.pin-sheet').waitFor(); await t.keyboard.type(so); await t.keyboard.press('Enter'); };

  // ── Luồng 1: khách vãng lai ──
  await may('L1 vãng lai', {}, async ({ t, pos }) => {
    await t.goto(URL0 + '/');
    k('L1 "/" → /trangchu, Trang chủ đủ khối cho khách chưa đăng nhập (nhu cầu, Giờ vàng, Trắc nghiệm khoá)', await doi(t, async () => (await url(t)) === '/trangchu' && /Chăm sóc theo nhu cầu/.test(await chu(t)) && /Đăng nhập để mở khoá/.test(await chu(t))));
    await t.locator('.tabbar .tab', { hasText: 'Menu' }).click();
    k('L1 Menu: 6 món (kể cả topping bán riêng), có tên nhóm POS', await doi(t, async () => (await t.locator('#catGrid .grid2 > *').count()) === 6 && /Trà Đông Y/.test(await chu(t))));
    await t.locator('.cat-tiles .ct', { hasText: 'Nước ép' }).click();
    k('L1 lọc nhóm "Nước ép" → /menu/nuoc-ep, đúng 1 món', await doi(t, async () => (await url(t)) === '/menu/nuoc-ep' && (await t.locator('#catGrid .grid2 > *').count()) === 1));
    await t.locator('.cat-tiles .ct', { hasText: 'Tất cả' }).click();
    await t.fill('.search-box input', 'tra');
    k('L1 tìm "tra" (không dấu) → Trà Lục Bảo + Trà Phổ Nhĩ', await doi(t, async () => /Trà Lục Bảo/.test(await chu(t, '#catGrid')) && /Trà Phổ Nhĩ/.test(await chu(t, '#catGrid')) && !/Cà phê Muối/.test(await chu(t, '#catGrid'))));
    await t.fill('.search-box input', '');
    await t.locator('.tabbar .tab', { hasText: 'Trang chủ' }).click(); await bamChu(t, 'Ngủ ngon');
    k('L1 nhu cầu "Ngủ ngon" ở Trang chủ → Menu lọc, chỉ Trà Lục Bảo', await doi(t, async () => /Ngủ ngon/.test(await chu(t, '.active-filter-bar.show')) && (await t.locator('#catGrid .grid2 > *').count()) === 1));
    await bamChu(t, 'Trà Lục Bảo', '#catGrid');
    await t.locator('.detail-addcart').waitFor();
    k('L1 Trang món: đường dẫn /mon/tra-luc-bao, mô tả + thành phần POS', (await url(t)) === '/mon/tra-luc-bao' && /Lục bảo trà, cúc hoa/.test(await chu(t)));
    await t.click('.tcard:not(.dis)'); await t.click('.tcard.on .tstep button[aria-label]:last-child');
    await t.click('.tcard.dis').catch(() => {});
    k('L1 topping: Trân châu ×2, Thạch (hết) không chọn được; nút 45.000đ', (await t.locator('.tcard.on').count()) === 1 && /×2/.test(await chu(t, '.tcard.on')) && /45\.000đ/.test(await chu(t, '.detail-addcart')));
    await bamChu(t, 'Ít đá', '.gcn', true); await t.fill('.note-in', 'Ít đá, thêm gừng');
    await t.click('.qty-ctrl button[aria-label]:last-child');
    k('L1 2 ly → nút "Thêm vào giỏ" 90.000đ', /90\.000đ/.test(await chu(t, '.detail-addcart')));
    await t.click('.detail-addcart');
    k('L1 thêm xong quay lại Menu (giữ lọc), giỏ hiện số 2', await doi(t, async () => (await url(t)) === '/menu' && (await chu(t, '.tabbar .tab-so')) === '2'));
    await t.locator('.tabbar .tab', { hasText: 'Giỏ hàng' }).click();
    k('L1 Giỏ: dòng topping + ghi chú, vãng lai chưa có tổng POS', await doi(t, async () => /Trân châu/.test(await chu(t)) && /Ít đá, thêm gừng/.test(await chu(t))) && !pos.goi.some((g) => g.duong === '/gio/bao-gia'));
    await t.click('.screen.active .checkout-btn');
    k('L1 "Tiếp tục" khi chưa đăng nhập → /dangnhap?tiep=%2Fthanhtoan (mời đăng nhập đúng lúc)', await doi(t, async () => (await url(t)) === '/dangnhap?tiep=%2Fthanhtoan'));
    await t.goto(URL0 + '/uudai');
    k('L1 Ưu đãi mở cho vãng lai (mời đăng nhập xem điểm + lưới Ưu đãi mới — KH-UUDAI-GON: thẻ hạng ở Tài khoản)', await doi(t, async () => (await url(t)) === '/uudai' && /Đăng nhập để xem điểm, ví và voucher/.test(await chu(t))));
    await t.goto(URL0 + '/taikhoan');
    k('L1 /taikhoan khi chưa đăng nhập → màn Tài khoản rút gọn (thẻ mời Đăng nhập / Đăng ký + nhóm Hỗ trợ · Chính sách — KH-CHAN-TRANG-3)', await doi(t, async () => (await url(t)) === '/taikhoan' && (await t.locator('#account .the-moi').count()) === 1 && (await t.locator('#account .tk-gon').count()) === 2));
    await t.goto(URL0 + '/taikhoan/donhang');
    k('L1 trang con /taikhoan/donhang khi chưa đăng nhập → /dangnhap?tiep=%2Ftaikhoan%2Fdonhang (vẫn cần đăng nhập)', await doi(t, async () => (await url(t)) === '/dangnhap?tiep=%2Ftaikhoan%2Fdonhang'));
  });

  // ── Luồng 2: đăng ký mới → mật khẩu → đăng xuất → đăng nhập mật khẩu ──
  await may('L2 đăng ký', {}, async ({ t, pos }) => {
    await t.goto(URL0 + '/dangnhap?tiep=%2Fuudai'); await t.fill('#sdt', '0987654321'); await bamChu(t, 'Nhận mã qua Zalo');
    await t.fill('#ma', '111111'); await t.click('form button[type="submit"]');
    k('L2 mã sai → hiện nguyên lời POS', await doi(t, async () => /MA_SAI/.test(await chu(t, 'form [role="alert"]'))));
    await t.fill('#ma', '123456'); await t.click('form button[type="submit"]');
    k('L2 khách mới → màn "Thông tin của bạn" (Tên + xưng hô bắt buộc)', await doi(t, async () => (await t.locator('#ten').count()) === 1) && await t.locator('form button[type="submit"]').isDisabled());
    await t.fill('#ten', 'Mai'); await t.locator('.xh-hang button', { hasText: 'chị' }).click(); await t.fill('#dia-chi', '12 Lê Lợi');
    k('L2 chưa đánh ô đồng ý Chính sách → nút Hoàn tất mờ (KH-IOS-WEB-2)', await t.locator('form button[type="submit"]').isDisabled());
    await t.check('.dy-o input[type="checkbox"]');
    await t.click('form button[type="submit"]');
    await t.locator('#mat-khau-moi').waitFor();
    await t.fill('#mat-khau-moi', 'maimai88'); await t.fill('#mat-khau-lai', 'maimai87');
    k('L2 hai mật khẩu lệch → báo, nút Lưu mờ', await doi(t, async () => (await t.locator('.mk-lech').count()) === 1) && await t.locator('form button[type="submit"]').isDisabled());
    await t.fill('#mat-khau-lai', 'maimai88'); await t.click('form button[type="submit"]');
    const kh = () => pos.khach.get('0987654321');
    k('L2 đăng ký xong: POS có khách Mai (xưng hô chi, địa chỉ), mật khẩu đặt; về đúng /uudai', await doi(t, async () => (await url(t)) === '/uudai') && !!kh() && kh().xung_ho === 'chi' && kh().dia_chi === '12 Lê Lợi' && kh().mk === 'maimai88');
    k('L2 máy nhớ số (kh_sdt_may) sau đăng nhập', (await t.evaluate(() => localStorage.getItem('kh_sdt_may'))) === '0987654321');
    await t.goto(URL0 + '/taikhoan'); await bamChu(t, 'Đăng xuất');
    k('L2 Đăng xuất → ở lại Tài khoản rút gọn (KH-CHAN-TRANG-3); token xoá, số máy GIỮ', await doi(t, async () => (await url(t)) === '/taikhoan' && (await t.locator('#account .the-moi').count()) === 1) && await t.evaluate(() => !localStorage.getItem('kh_token') && localStorage.getItem('kh_sdt_may') === '0987654321'));
    await t.goto(URL0 + '/dangnhap');
    k('L2 máy nhớ số: màn đăng nhập che số "098 xxx 4321"', await doi(t, async () => /098 xxx 4321/.test(await chu(t))));
    await t.fill('#mat-khau', 'sai-mat-khau'); await t.click('form button[type="submit"]');
    k('L2 sai mật khẩu → MỘT câu chung (không lộ số có tồn tại)', await doi(t, async () => /chưa đúng/.test(await chu(t, 'form [role="alert"]'))));
    await t.fill('#mat-khau', 'maimai88'); await t.click('form button[type="submit"]');
    k('L2 đăng nhập bằng mật khẩu → Trang chủ "chị Mai"', await doi(t, async () => /chị Mai/.test(await chu(t))));
  });

  // ── Luồng 3: đặt đơn nhận tại quán ──
  await may('L3 đặt đơn', { dn: SDT }, async ({ t, pos }) => {
    const kh = pos.khach.get(SDT);
    await t.goto(URL0 + '/trangchu');
    k('L3 khách có Quà chào mừng → bảng báo quà hiện MỘT lần', await doi(t, async () => (await t.locator('.sheet.show').getByText('Để sau', { exact: true }).count()) > 0));
    await t.locator('.sheet.show').getByText('Để sau', { exact: true }).click();
    await themMon(t, 'Trà Lục Bảo'); await themMon(t, 'Tàu hũ Gừng');
    await t.goto(URL0 + '/giohang');
    k('L3 Giỏ: voucher VC20K tự chọn, tổng POS 40.000đ', await doi(t, async () => /VC20K/.test(await chu(t)) && /40\.000đ/.test(await chu(t, '.screen.active .checkout-btn'))));
    await t.locator('.screen.active input').filter({ visible: true }).first().fill('GIAM10'); await bamChu(t, 'Áp dụng', '.screen.active', true);
    k('L3 mã GIAM10 → tổng 34.000đ', await doi(t, async () => /34\.000đ/.test(await chu(t, '.screen.active .checkout-btn'))));
    await t.click('.screen.active .checkout-btn');
    await t.locator('.nut-dat').waitFor();
    if (!(await t.locator('.the-vi .switch.on').count())) await t.click('.the-vi');
    k('L3 bật ví (50.000đ đủ) → nút "Trừ ví 34.000đ", dòng Quà chào mừng 20.000đ', await doi(t, async () => /Trừ ví 34\.000đ/.test(await chu(t, '.nut-dat')) && /Quà chào mừng/.test(await chu(t))));
    await t.click('.nut-dat'); await pin(t, '1357');
    k('L3 đặt trả ví → Theo dõi đơn APP0016; POS: cach_tra vi, giữ đủ, có ma_giam + voucher', await doi(t, async () => (await url(t)) === '/don/A1001') && kh.don[0].cach_tra === 'vi' && kh.don[0].than.ma_giam === 'GIAM10' && kh.don[0].than.vouchers.includes('VC20K'));
    await doi(t, async () => /Tổng cộng/.test(await chu(t)));
    k('L3 T-01 Theo dõi đơn khi POS chưa có tờ hoá đơn (hoa_don rỗng): Chi tiết đơn có dòng "Đã giảm −26.000đ" (giam POS) để 35.000 + 25.000 khớp Tổng 34.000', await doi(t, async () => /Đã giảm\s*−26\.000đ/.test(await chu(t)) && /Tổng cộng\s*34\.000đ/.test(await chu(t)), 5000));
    k('L3 giỏ dọn sau đơn đã trả', await doi(t, async () => (await t.evaluate(() => localStorage.getItem('kh_gio'))) === '[]'));
    // ví còn 16.000 → đơn 25.000 = ví + QR; PIN sai rồi đúng; huỷ → ví nhả
    await themMon(t, 'Tàu hũ Gừng'); await t.goto(URL0 + '/thanhtoan'); await t.locator('.nut-dat').waitFor();
    if (!(await t.locator('.the-vi .switch.on').count())) await t.click('.the-vi');
    k('L3 ví thiếu → "Trừ ví 16.000đ + QR 9.000đ"', await doi(t, async () => /16\.000đ \+ QR 9\.000đ/.test(await chu(t, '.nut-dat'))));
    await t.click('.nut-dat'); await pin(t, '0000');
    k('L3 PIN sai → lời POS trong bảng PIN, chưa tạo đơn', await doi(t, async () => /PIN_SAI/.test(await chu(t, '.pin-sheet'))) && kh.don.length === 1);
    await t.keyboard.type('1357'); await t.keyboard.press('Enter');
    k('L3 đơn ví + QR: QR 9.000đ, "Đã giữ 16.000đ trong ví"', await doi(t, async () => /Đã giữ 16\.000đ/.test(await chu(t))) && kh.don[0].cach_tra === 'vi_qr' && kh.so_du_vi === 0);
    await t.click('.nut-huy'); await t.locator('.hoi-xoa .bn-xoa').click(); // T-04 (KH-SUA-TONG-1): hỏi lại một lần trước khi huỷ
    k('L3 huỷ đơn chờ → "Đã huỷ", POS nhả ví 16.000đ', await doi(t, async () => kh.don[0].tien_trinh === 'da_huy' && kh.so_du_vi === 16000 && /Đã huỷ/.test(await chu(t))));
    // bấm "Đặt" hai lần → MỘT POST /don
    await t.goto(URL0 + '/thanhtoan'); await t.locator('.nut-dat').waitFor();
    if (await t.locator('.the-vi .switch.on').count()) await t.click('.the-vi');
    await doi(t, async () => /Thanh toán qua QR/.test(await chu(t, '.nut-dat')));
    const truoc = pos.goi.filter((g) => g.pt === 'POST' && g.duong === '/don').length;
    await t.locator('.nut-dat').dblclick();
    await doi(t, async () => /\/don\//.test(await url(t)));
    await t.waitForTimeout(800);
    k('L3 bấm "Thanh toán qua QR" hai lần nhanh → đúng MỘT lần POST /don, một đơn', pos.goi.filter((g) => g.pt === 'POST' && g.duong === '/don').length === truoc + 1 && kh.don.length === 3);
    pos.traTien(SDT, kh.don[0].ma);
    k('L3 tiền QR về → Theo dõi đơn đổi "Số đơn của bạn", giỏ dọn', await doi(t, async () => /Số đơn của bạn/.test(await chu(t)) && (await t.evaluate(() => localStorage.getItem('kh_gio'))) === '[]', 20000));
    // hết phiên giữa thanh toán, món hết hàng
    await themMon(t, 'Trà Lục Bảo');
    pos.tinh.hetHang = 'TLB'; await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1500);
    k('L3 T-03 Thanh toán khi giỏ có món vừa hết hàng: báo món nào hết + nút về giỏ', await doi(t, async () => /Trà Lục Bảo vừa hết/.test(await chu(t)) && (await t.locator('.screen.active .ghost-btn', { hasText: 'Về giỏ hàng' }).count()) > 0, 5000));
    pos.tinh.hetHang = ''; await t.goto(URL0 + '/thanhtoan'); await t.locator('.nut-dat').waitFor(); await doi(t, async () => /QR|ví/.test(await chu(t, '.nut-dat')));
    pos.tinh.hetPhien = true; await t.click('.nut-dat'); if (await t.locator('.pin-sheet').count()) await pin(t, '1357');
    k('L3 401 giữa Thanh toán → mời đăng nhập lại /dangnhap?tiep=%2Fthanhtoan (KH-SUA-TONG-1 T-02); giỏ GIỮ', await doi(t, async () => (await url(t)) === '/dangnhap?tiep=%2Fthanhtoan') && /TLB/.test(await t.evaluate(() => localStorage.getItem('kh_gio'))));
    k('L3 T-02 hết phiên giữa Thanh toán: có lời báo "Phiên đăng nhập đã hết — đăng nhập lại để tiếp tục"', await doi(t, async () => /Phiên đăng nhập đã hết — đăng nhập lại để tiếp tục/.test(await t.locator('.toast.show').first().innerText().catch(() => '')), 3000));
  });

  // ── Luồng 7: /admin ──
  await may('L7 admin', {}, async ({ t, pos, ctx }) => {
    await t.goto(URL0 + '/admin'); await t.locator('#qt-dang-nhap').waitFor();
    await t.fill('input[name="ten"]', 'linh'); await t.fill('input[name="mat_khau"]', 'sai'); await t.click('#qt-dang-nhap button[type="submit"]');
    k('L7 sai mật khẩu quản trị → lời kho', await doi(t, async () => /SAI_DANG_NHAP/.test(await chu(t, '#qt-dang-nhap'))));
    await t.fill('input[name="mat_khau"]', 'dung'); await t.click('#qt-dang-nhap button[type="submit"]');
    await t.locator('#qt-bang').waitFor();
    await bamChu(t, 'Bật Chế độ sửa', '#qt-bang');
    await t.locator('.cms-bar').waitFor();
    k('L7 Chế độ sửa bật ở Trang chủ', (await url(t)) === '/trangchu');
    await t.locator('[data-nd="home.needs"]').first().scrollIntoViewIfNeeded();
    const but = t.locator('.cms-lop .cms-pen[data-but="home.needs"]');
    await doi(t, async () => (await but.count()) > 0);
    await but.first().click(); await t.locator('[data-bang-sua="home.needs"] input.cs-in').fill('Chọn trà theo nhu cầu');
    await t.click('[data-bang-sua="home.needs"] .cs-next');
    k('L7 Lưu → PUT /nhap (nháp, khách chưa thấy)', await doi(t, async () => pos.goi.some((g) => g.pt === 'PUT' && g.duong === '/nd/nhap' && g.than.khoa === 'home.needs')) && pos.nd.ban.length === 0);
    await t.click('[data-bang-sua="home.needs"] .cs-h button').catch(() => {});
    await bamChu(t, 'Cập nhật toàn bộ', '.cms-bar'); await t.locator('#sheetCms .cs-pub').click();
    k('L7 Cập nhật toàn bộ → bản 1 đang chạy', await doi(t, async () => pos.nd.dangChay === 1));
    const k2 = await ctx.browser().newContext({ viewport: { width: 390, height: 844 } }); await ganVao(k2, pos);
    await k2.addInitScript(() => localStorage.setItem('kh_ngay_man_dau', '2026-12-09'));
    const kt = await k2.newPage(); await kt.goto(URL0 + '/trangchu');
    k('L7 máy khách khác thấy chữ mới', await doi(kt, async () => (await kt.locator('[data-nd="home.needs"]').first().textContent()) === 'Chọn trà theo nhu cầu'));
    await t.locator('[data-nd="home.needs"]').first().scrollIntoViewIfNeeded(); await doi(t, async () => (await but.count()) > 0);
    await but.first().click(); await t.locator('[data-bang-sua="home.needs"] input.cs-in').fill('Bản hai'); await t.click('[data-bang-sua="home.needs"] .cs-next');
    await doi(t, async () => pos.nd.nhap.size === 1); await t.click('[data-bang-sua="home.needs"] .cs-h button').catch(() => {});
    await bamChu(t, 'Cập nhật toàn bộ', '.cms-bar'); await t.locator('#sheetCms .cs-pub').click(); await doi(t, async () => pos.nd.dangChay === 2);
    await t.goto(URL0 + '/admin/lichsu'); await t.locator('.cs-hi').nth(1).click();
    await bamChu(t, 'Quay lại bản này', '#root'); await t.locator('.cs-next', { hasText: 'Quay lại' }).click();
    k('L7 Quay lại bản 1 → bản 3 mới cùng nội dung bản 1 (không xoá gì)', await doi(t, async () => pos.nd.dangChay === 3 && pos.nd.ban.length === 3 && pos.nd.ban[2].gia_tri['home.needs'] === 'Chọn trà theo nhu cầu'));
    await kt.goto(URL0 + '/trangchu');
    k('L7 khách thấy lại chữ bản 1', await doi(kt, async () => (await kt.locator('[data-nd="home.needs"]').first().textContent()) === 'Chọn trà theo nhu cầu'));
    await k2.close();
  });
  await trinh.close();
}
