#!/usr/bin/env node
// THỬ KH-HD56 — hợp đồng /api/kh v56 ("Ghi chú v56", POS main 62b965ac, KH-CO-2): `co[].uu_dai` (giá ưu đãi từng cỡ, cùng dạng `uu_dai` của món) và
// `GET /don/:ma` `mon[].co` ("Đặt lại" đúng cỡ). App chỉ HIỂN THỊ giá — tiền khách trả do POST /gio/bao-gia / POST /don quyết.
// Phần 1 thuần (giaMotLy, giaHinhDung, monDatLai, bản chép hợp đồng). Phần 2 Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js, cờ tinh.dotCo + tinh.coUuDai)
// — KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA. Chạy: node cong_cu/thu_KHHD56.js → "n đạt · m hỏng". LUU_ANH_DIR=<thư mục> → lưu ảnh.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const thu = (f) => { try { return f(); } catch (e) { return `LỖI ${e && e.message}`; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

// Món mẫu theo "Ghi chú v56" (cùng số với POS giả): TLB đợt 20% cộng hạng — Lớn 45.000 → vãng lai 36.000 (−20%), Bạc 34.200 (−24%), Vàng 32.400 (−28%).
const UU_TLB = { gia: 28000, pt: 20, hang: [{ hang_id: 1, gia: 26600, pt: 24 }, { hang_id: 2, gia: 25200, pt: 28 }] };
const UU_LON = { gia: 36000, pt: 20, hang: [{ hang_id: 1, gia: 34200, pt: 24 }, { hang_id: 2, gia: 32400, pt: 28 }] };
const TLB = { ma: 'TLB', ten: 'Trà Lục Bảo', gia: 35000, dot: { ten: 'Khai trương', pt: 20, cong_hang: true }, gia_dot: 28000, gia_hang: [{ hang_id: 2, gia: 25200 }], uu_dai: UU_TLB,
  co: [{ ma: 'thuong', ten: 'Thường', ten_ngan: 'M', gia: 35000, gia_hang: [{ hang_id: 2, gia: 25200 }], uu_dai: UU_TLB },
    { ma: 'lon', ten: 'Lớn', ten_ngan: 'L', gia: 45000, gia_hang: [{ hang_id: 2, gia: 32400 }], uu_dai: UU_LON }],
  topping: [{ ma: 'TCH', ten: 'Trân châu', gia: 5000, gia_hang: [{ hang_id: 2, gia: 3600 }], dot: { ten: 'Khai trương', pt: 20 }, gia_dot: 4000 }] };
// TPN không đợt: v56 cỡ có khoá uu_dai = null; Giờ vàng (uu_dai món không đợt) → cỡ Lớn có uu_dai riêng
const TPN = { ma: 'TPN', ten: 'Phổ Nhĩ', gia: 39000, dot: null, gia_hang: [{ hang_id: 2, gia: 35100 }], uu_dai: null,
  co: [{ ma: 'thuong', ten: 'Thường', ten_ngan: 'M', gia: 39000, gia_hang: [{ hang_id: 2, gia: 35100 }], uu_dai: null }, { ma: 'lon', ten: 'Lớn', ten_ngan: 'L', gia: 49000, gia_hang: [{ hang_id: 2, gia: 44100 }], uu_dai: null }] };
const GV = { gia: 27300, pt: 30, hang: [{ hang_id: 2, gia: 26000, pt: 33 }] }, GV_LON = { gia: 34300, pt: 30, hang: [{ hang_id: 2, gia: 32830, pt: 33 }] };
const TPNG = { ...TPN, uu_dai: GV, co: [{ ...TPN.co[0], uu_dai: GV }, { ...TPN.co[1], uu_dai: GV_LON }] };
const boKhoa = (mon) => ({ ...mon, co: mon.co.map(({ uu_dai: _b, ...c }) => c) }); // POS v55: cỡ KHÔNG có khoá uu_dai
const VANG = { id: 2, ten: 'Vàng' }, BAC = { id: 1, ten: 'Bạc' };

(async () => {
  console.log('Phần 1 — hợp đồng, hàm thuần');
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  k('A1 bản chép v56 còn nguyên; thiet_ke/HOP_DONG_API_KH.md PHIEN_BAN ≥ 57 (bản mới nhất từ KH-HD57), có "Ghi chú v56"',
    !!hd && /^PHIEN_BAN: 56$/m.test(docTho('viec/KH-HD56/hop_dong_v56.md') || '') && +((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]) >= 57 && /### Ghi chú v56/.test(hd));
  k('A1 hợp đồng ghi `co[].uu_dai` cùng dạng `uu_dai` của món và `mon[].co` ở GET /don/:ma (khối máy đọc)',
    /`co\[\]` thêm `uu_dai`: `\{ gia, pt, hang\[\] \{ hang_id, gia, pt \} \} \| null`/.test(hd) && /"don\.mon\[\]\.co"/.test(hd));

  const GH = await nap('src/giaHang.js'), G = await nap('src/gio.js'), D = await nap('src/datDon.js');
  const g = (...a) => thu(() => GH.giaMotLy(...a));
  k('B1 v56 cỡ Lớn trong đợt: vãng lai 36000 (co[].uu_dai.gia), Bạc 34200, Vàng 32400 (dòng hạng); hạng không có dòng → uu_dai.gia',
    J([g(TLB, null, 'lon'), g(TLB, BAC, 'lon'), g(TLB, VANG, 'lon'), g(TLB, { id: 9, ten: 'X' }, 'lon')]) === J([36000, 34200, 32400, 36000]), J(GH.loiNap));
  k('B1 v56 Giờ vàng (uu_dai món không đợt, /gio-vang đang chạy): Lớn theo co[].uu_dai — Vàng 32830, vãng lai 34300',
    J([g(TPNG, VANG, 'lon', true), g(TPNG, null, 'lon', true), g(TPNG, VANG, 'lon')]) === J([32830, 34300, 32830]));
  k('B1 v56 cỡ uu_dai null + món không khuyến mãi → bảng giá cỡ: vãng lai 49000, Vàng 44100',
    J([g(TPN, null, 'lon'), g(TPN, VANG, 'lon')]) === J([49000, 44100]));
  k('B1 v56 dữ liệu lệch → null (không số sai): cỡ null mà /gio-vang đang chạy · cỡ null mà món có đợt · uu_dai sai dạng (giá chữ / pt 0)',
    J([g(TPN, VANG, 'lon', true), g({ ...TLB, co: [TLB.co[0], { ...TLB.co[1], uu_dai: null }] }, VANG, 'lon'),
      g({ ...TLB, co: [TLB.co[0], { ...TLB.co[1], uu_dai: { gia: '36000', pt: 20, hang: [] } }] }, null, 'lon'),
      g({ ...TLB, co: [TLB.co[0], { ...TLB.co[1], uu_dai: { gia: 45000, pt: 0, hang: [] } }] }, null, 'lon')]) === J([null, null, null, null]));
  k('K5 POS v55 (cỡ không có khoá uu_dai): luật cũ — Lớn + đợt + vãng lai → null, Lớn + đợt + Vàng → co[].gia_hang 32400, Lớn + Giờ vàng → null',
    J([g(boKhoa(TLB), null, 'lon'), g(boKhoa(TLB), VANG, 'lon'), g(boKhoa(TPNG), VANG, 'lon', true)]) === J([null, 32400, null]));
  k('K5 cỡ Thường không đổi: uu_dai của món (vãng lai 28000, Vàng 25200); cỡ lạ → null',
    J([g(TLB, null, ''), g(TLB, VANG, 'thuong'), g(TLB, null, 'xl')]) === J([28000, 25200, null]));
  k('B1 giaHinhDung (nút Thêm / dòng giỏ): Lớn ×2 vãng lai + Trân châu (đợt) = (36000 + 4000) × 2 = 80000',
    thu(() => G.giaHinhDung(TLB, null, 2, [{ ma: 'TCH', so_phan: 1 }], () => null, 'lon')) === 80000);

  const don = { mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo (L)', co: 'lon', so_luong: 1, ghi_chu: 'Ít đá' }, { ma: 'TLB', ten: 'Trà Lục Bảo', co: 'thuong', so_luong: 2 },
    { ma: 'CFM', ten: 'Cà phê', co: null, so_luong: 1 }, { ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 1, co: 5 }, { loai: 'the', ten: 'Thẻ', co: null, so_luong: 1 }] };
  const menu = [TLB, { ma: 'CFM', ten: 'Cà phê', gia: 39000, co: null }];
  const dl = thu(() => D.monDatLai(don, menu));
  k('B3 monDatLai mang mon[].co (chuỗi): Lớn giữ "lon"; null / thiếu / sai kiểu → không có co (cỡ Thường); dòng thẻ bỏ qua',
    J(dl) === J({ them: [{ ma: 'TLB', so_luong: 1, ghi_chu: 'Ít đá', co: 'lon' }, { ma: 'TLB', so_luong: 2, ghi_chu: '', co: 'thuong' }, { ma: 'CFM', so_luong: 1, ghi_chu: '' }, { ma: 'TLB', so_luong: 1, ghi_chu: '' }], boQua: 0 }), J(dl));
  const gio = thu(() => dl.them.reduce((a, d) => G.themMon(a, d.ma, d.so_luong, d.ghi_chu, d.topping, d.co), []));
  k('B3 vào giỏ: Lớn là dòng riêng co "lon"; "thuong" gộp vào dòng Thường (không mang co)',
    J(gio) === J([{ ma: 'TLB', so_luong: 1, ghi_chu: 'Ít đá', co: 'lon' }, { ma: 'TLB', so_luong: 3, ghi_chu: '' }, { ma: 'CFM', so_luong: 1, ghi_chu: '' }]), J(gio));
  const G56 = await nap('src/gio.js');
  k('B3 App.jsx "Đặt lại" giữ nguyên cỡ của dòng (themDong)', /them\.reduce\(themDong, gio\)/.test(docTho('src/App.jsx')) && J(G56.themDong([], { ma: 'TPN', so_luong: 2, ghi_chu: '', co: 'lon' })) === J([{ ma: 'TPN', so_luong: 2, ghi_chu: '', co: 'lon' }]));
  k('K5 đơn cũ / POS cũ (mon[] không có co) → giỏ y như trước', J(thu(() => D.monDatLai({ mon: [{ ma: 'TLB', so_luong: 2 }] }, menu))) === J({ them: [{ ma: 'TLB', so_luong: 2, ghi_chu: '' }], boQua: 0 }));
  const DD = await nap('src/dinhDang.js');
  const cau56 = 'Để tiếp tục, bạn cần đọc và đồng ý Chính sách riêng tư và Điều kiện giao dịch chung của quán';
  k('C1 lời CHUA_DONG_Y v56 của POS hiện NGUYÊN VĂN (không thay bằng chữ dự phòng)', thu(() => DD.loiTheoCode('CHUA_DONG_Y', cau56)) === cau56 && thu(() => DD.khoaLoiTheoCode('CHUA_DONG_Y', cau56)) === null);
  k('K5 POS giả mặc định: cỡ KHÔNG có khoá uu_dai (bài cũ chạy như trước); bật coUuDai thì có',
    !!PG && typeof PG.menuDotCo === 'function' && PG.menuDotCo(PG.menuGoc(), '').data.find((m) => m.ma === 'TLB').co.every((c) => !('uu_dai' in c))
    && J(PG.menuDotCo(PG.menuGoc(), '', '', true).data.find((m) => m.ma === 'TLB').co.map((c) => c.uu_dai && c.uu_dai.gia)) === J([28000, 36000]));

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  const anh = async (t, ten) => { if (luu) await t.screenshot({ path: path.join(luu, ten) }); };
  const HANG_VANG = { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2027-12-09T23:59:59' };
  async function may(ten, { rong = 390, dangNhap = false, hang = null, gv = '', don = null } = {}, chay) {
    const pos = taoPos();
    pos.tinh.dotCo = true; pos.tinh.coUuDai = true; pos.tinh.gv = gv;
    const kh = pos.khach.get('0912000111');
    if (hang) kh.hang = hang;
    if (don) kh.don = [don];
    kh.so_du_vi = 0;
    const tok = dangNhap ? pos.capToken('0912000111') : '';
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(([t]) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); if (t) localStorage.setItem('kh_token', t); }
    }, [tok]);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const giaTren = (t) => t.evaluate(() => ({ now: (document.querySelector('#detail .detail-price-row .now') || {}).textContent || '', old: (document.querySelector('#detail .detail-price-row .old') || {}).textContent || '',
    tag: (document.querySelector('#detail .detail-hero .tag') || {}).textContent || '', nut: document.querySelector('#detail .detail-addcart').textContent,
    khoa: (document.querySelector('#detail .detail-price-row') || { getAttribute: () => null }).getAttribute('data-nd-khoa') }));
  const oCo = (t) => t.locator('#detail .size-opt').evaluateAll((es) => es.map((e) => ({ ten: e.querySelector('b').textContent, on: e.classList.contains('on'), chu: e.textContent })));
  const tranNgang = (t) => t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const chonLon = async (t, duong) => {
    await t.goto(URL0 + duong); await t.locator('#detail .size-row').waitFor(); await t.waitForTimeout(1200);
    const o = await oCo(t);
    await t.locator('#detail .size-opt', { hasText: 'Lớn' }).click(); await t.waitForTimeout(250);
    return o;
  };

  for (const rong of [390, 360, 430]) {
    await may(`vãng lai ${rong}`, { rong }, async (t) => {
      const o = await chonLon(t, '/mon/tra-luc-bao');
      const gi = await giaTren(t);
      k(`B2 [${rong}] vãng lai, đợt: ô Lớn hiện giá ưu đãi cỡ 36.000đ (không còn chỉ "Lớn-20%")`, /36\.000/.test(o[1].chu), J(o));
      k(`B2 [${rong}] chọn Lớn: 36.000đ + giá gốc Lớn 45.000đ gạch + nhãn -20%; nút Thêm 36.000đ; giá gắn khoá POS`,
        /36\.000/.test(gi.now) && /45\.000/.test(gi.old) && gi.tag === '-20%' && /36\.000/.test(gi.nut) && gi.khoa === 'pos', J(gi));
      k(`B2 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await t.locator('#detail .size-row').evaluate((e) => e.scrollIntoView({ block: 'center' })); await anh(t, `trang_mon_lon_vang_lai_${rong}.png`);
    });
  }
  await may('hạng Vàng', { dangNhap: true, hang: HANG_VANG }, async (t) => {
    const o = await chonLon(t, '/mon/tra-luc-bao');
    const gi = await giaTren(t);
    k('B2 hạng Vàng: ô Lớn 32.400đ; chọn Lớn → 32.400đ + 45.000đ gạch + -28%; nút 32.400đ', /32\.400/.test(o[1].chu) && /32\.400/.test(gi.now) && /45\.000/.test(gi.old) && gi.tag === '-28%' && /32\.400/.test(gi.nut), J([o, gi]));
    await t.locator('#detail .size-row').evaluate((e) => e.scrollIntoView({ block: 'center' })); await anh(t, 'trang_mon_lon_hang_vang_390.png');
    await t.locator('#detail .detail-addcart').click(); await t.waitForTimeout(400);
    await t.goto(URL0 + '/giohang'); await t.locator('#cart .cart-item').first().waitFor(); await t.waitForTimeout(1200);
    const dong = await t.locator('#cart .cart-item').first().innerText();
    k('B2 Giỏ: dòng "Trà Lục Bảo (L)" hình dung 32.400đ', /Trà Lục Bảo \(L\)/.test(dong) && /32\.400/.test(dong), dong);
  });
  await may('Giờ vàng hạng Vàng', { dangNhap: true, hang: HANG_VANG, gv: 'TPN' }, async (t) => {
    // Luật chủ quán 20.12 (KH-GV-TRONG-TAB): giá Giờ vàng chỉ khi mở Trang món từ tab Giờ vàng; mở thẳng → giá thường (hạng)
    await chonLon(t, '/mon/tra-pho-nhi-tao-do');
    const thuong = await giaTren(t);
    k('B1 Trang món mở thẳng (không từ tab Giờ vàng), cỡ Lớn: không giá Giờ vàng 32.830đ', !/32\.830/.test(thuong.now + thuong.nut), J(thuong));
    await t.goto(URL0 + '/menu/gio-vang'); await t.locator('#catalog .prod-card', { hasText: 'Trà Phổ Nhĩ Táo Đỏ' }).first().click();
    await t.locator('#detail .size-row').waitFor(); await t.waitForTimeout(800);
    await t.locator('#detail .size-opt', { hasText: 'Lớn' }).click(); await t.waitForTimeout(250);
    const gi = await giaTren(t);
    k('B1 Giờ vàng + cỡ Lớn (v56), mở từ tab Giờ vàng: 32.830đ + 49.000đ gạch; nút 32.830đ (trước v56: không số)', /32\.830/.test(gi.now) && /49\.000/.test(gi.old) && /32\.830/.test(gi.nut), J(gi));
    await anh(t, 'trang_mon_lon_gio_vang_390.png');
  });
  const DON = { ma: 'A2001', so_hd: 'APP2001', ngay: '2026-12-11T09:00:00', tong: 129000, da_tra: 129000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', qr: null,
    tien_ve_cho_doi_soat: false, tien_ve_da_cong_vi: 0, thong_bao_tien_ve: null, hoan_vao_tai_khoan: null, ly_do_huy: null, cach_tra: 'qr', giu_vi: 0, con_lai: 0, kenh: 'app',
    cach_nhan: 'tai_quan', tra: [], so_mon: 4, mon_dau: 'Trà Lục Bảo (L)', giam: 0, giao: null, hoa_don: [], tra_qua_chao_mung: 0,
    mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo (L)', co: 'lon', so_luong: 1, don_gia: 45000, thanh_tien: 45000, ghi_chu: null },
      { ma: 'TLB', ten: 'Trà Lục Bảo', co: 'thuong', so_luong: 2, don_gia: 35000, thanh_tien: 70000, ghi_chu: null },
      { ma: 'CFM', ten: 'Cà phê Muối', co: null, so_luong: 1, don_gia: 39000, thanh_tien: 39000, ghi_chu: null }] };
  await may('Đặt lại đúng cỡ', { dangNhap: true, don: DON }, async (t) => {
    await t.goto(URL0 + '/taikhoan/donhang'); await t.locator('.reorder-btn').first().waitFor(); await t.waitForTimeout(800);
    await t.locator('.reorder-btn').first().click(); await t.waitForTimeout(1200);
    const gioMay = await t.evaluate(() => JSON.parse(localStorage.getItem('kh_gio')));
    k('B3 "Đặt lại": giỏ có dòng Lớn co "lon" + dòng Thường (không co) + Cà phê', J(gioMay) === J([{ ma: 'TLB', so_luong: 1, ghi_chu: '', co: 'lon' }, { ma: 'TLB', so_luong: 2, ghi_chu: '' }, { ma: 'CFM', so_luong: 1, ghi_chu: '' }]), J(gioMay));
    await t.locator('#cart .cart-item').first().waitFor();
    const ten = await t.locator('#cart .cart-name').allInnerTexts();
    k('B3 Giỏ sau Đặt lại: "Trà Lục Bảo (L)", "Trà Lục Bảo", "Cà phê Muối"', J(ten) === J(['Trà Lục Bảo (L)', 'Trà Lục Bảo', 'Cà phê Muối']), J(ten));
    await anh(t, 'gio_dat_lai_390.png');
  });
  await trinh.close();
}
