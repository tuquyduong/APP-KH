#!/usr/bin/env node
// THỬ KH-VOUCHER-3 (hợp đồng v51, "Ghi chú v51"): POST /gio/bao-gia trả `vouchers_xet[] { ma, dung_duoc, ly_do }` cho MỌI voucher của khách.
// Giỏ hàng: voucher dung_duoc:false MỜ, không chạm được, ly_do (câu POS, data-nd-khoa) ngay dưới. Thanh toán: khối "Voucher chưa dùng được" theo vouchers_xet.
// Mã mới VOUCHER_KHONG_GIAM nằm trong voucher_loi[]. POS cũ (không trả vouchers_xet) → như trước.
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHVOUCHER3.js → "n đạt · m hỏng".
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
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

const BG = (them = {}) => ({ success: true, dong: [], tam_tinh: 70000, giam: [], phi_giao: 0, tong: 70000, ma_giam_loi: null, voucher_loi: [], ...them });

(async () => {
  console.log('Phần 1 — hàm thuần, nguồn, danh mục');
  const DD = await nap('src/datDon.js');
  const VG = await nap('src/voucherGio.js');
  const doc = DD.docBaoGia || (() => null);
  k('A1 POS cũ không trả vouchers_xet → vouchersXet null (App giữ cách cũ)', doc(BG()) && doc(BG()).vouchersXet === null && doc(BG({ vouchers_xet: 'x' })).vouchersXet === null, J(DD.loiNap));
  const x1 = doc(BG({ vouchers_xet: [{ ma: 'A', dung_duoc: true, ly_do: null }, { ma: 'B', dung_duoc: false, ly_do: 'Đơn chưa đủ tối thiểu 100.000đ (tính trên món thường)' },
    null, { ma: '', dung_duoc: false }, { ma: 'C', dung_duoc: 'false', ly_do: 'x' }, { ma: 'D', dung_duoc: false }] }));
  k('A1 vouchers_xet đọc đúng: { ma, dungDuoc, lyDo }; ly_do null / thiếu → ""; phần tử thiếu mã / dung_duoc không phải true-false bị bỏ (không đoán)',
    x1 && J(x1.vouchersXet) === J([{ ma: 'A', dungDuoc: true, lyDo: '' }, { ma: 'B', dungDuoc: false, lyDo: 'Đơn chưa đủ tối thiểu 100.000đ (tính trên món thường)' }, { ma: 'D', dungDuoc: false, lyDo: '' }]), J(x1 && x1.vouchersXet));
  k('A1 vouchers_xet rỗng → mảng rỗng (POS mới, khách không có voucher) — khác null', J(doc(BG({ vouchers_xet: [] })).vouchersXet) === '[]');
  const xet = VG.xetVoucher || (() => 'thiếu');
  k('A2 xetVoucher: POS cũ → null; mã không có trong xét → null; so mã không phân biệt hoa thường', xet(doc(BG()), 'A') === null && xet(x1, 'ZZ') === null
    && J(xet(x1, 'b')) === J({ dungDuoc: false, lyDo: 'Đơn chưa đủ tối thiểu 100.000đ (tính trên món thường)' }) && J(xet(x1, 'A')) === J({ dungDuoc: true, lyDo: '' }) && xet(null, 'A') === null, J(VG.loiNap));
  const cd = VG.dsChuaDung || (() => 'thiếu');
  const cu = doc(BG({ voucher_loi: [{ ma: 'V1', code: 'VOUCHER_CHUA_DU_DON', error: 'Lời cũ V1' }] }));
  k('A3 dsChuaDung POS cũ: nguyên voucher_loi (lời đỏ như trước)', J(cd(cu, ['V1'])) === J([{ ma: 'V1', loi: 'Lời cũ V1', xet: false }]), J(cd(cu, ['V1'])));
  const moi = doc(BG({ voucher_loi: [{ ma: 'Z0', code: 'VOUCHER_KHONG_GIAM', error: 'Voucher Z0: Không giảm được trên đơn này (0đ)' }, { ma: 'M1', code: 'VOUCHER_CHUA_DU_DON', error: 'Lời loi M1' }],
    vouchers_xet: [{ ma: 'OK', dung_duoc: true, ly_do: null }, { ma: 'Z0', dung_duoc: false, ly_do: 'Không giảm được trên đơn này (0đ)' }, { ma: 'M1', dung_duoc: false, ly_do: null },
      { ma: 'SHIP', dung_duoc: false, ly_do: 'Voucher giao hàng chỉ dùng cho đơn giao' }] }));
  k('A3 dsChuaDung v51: CHỈ mã đã gửi mà POS xét không dùng được; lời = ly_do (xet: true), thiếu ly_do → lời voucher_loi; mã không gửi (SHIP) / dùng được (OK) không hiện',
    J(cd(moi, ['OK', 'Z0', 'M1'])) === J([{ ma: 'Z0', loi: 'Không giảm được trên đơn này (0đ)', xet: true }, { ma: 'M1', loi: 'Lời loi M1', xet: false }]), J(cd(moi, ['OK', 'Z0', 'M1'])));
  k('A3 VOUCHER_KHONG_GIAM (mã mới v51) trong voucher_loi[] được đọc như mã voucher khác', moi.voucherLoi.some((x) => x.code === 'VOUCHER_KHONG_GIAM' && x.ma === 'Z0'));
  k('A3 dsChuaDung: không báo giá → rỗng; gửi trống → chỉ voucher_loi mà xét không nói "dùng được"', J(cd(null, ['A'])) === '[]' && J(cd(moi, [])) === J([{ ma: 'Z0', loi: 'Voucher Z0: Không giảm được trên đơn này (0đ)', xet: false }, { ma: 'M1', loi: 'Lời loi M1', xet: false }]), J(cd(moi, [])));

  const IDX = await nap('src/noiDung/nd/index.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  k('A4 /admin: lý do POS là mục KHOÁ (nhóm A) "gio.vc.lyDo" có chỉ đường POS — không sửa ở App', DM['gio.vc.lyDo'] && DM['gio.vc.lyDo'].khoaBoi === 'pos' && /POS/.test(DM['gio.vc.lyDo'].chiDuong || ''), J(DM['gio.vc.lyDo']));
  const gh = docTho('src/pages/GioHang.jsx'), tt = docTho('src/pages/ThanhToan.jsx'), css = docTho('src/giaoDien/voucher.css');
  k('A5 Giỏ hàng: voucher không dùng được → disabled + lớp mờ vc-tat + ly_do gắn data-nd gio.vc.lyDo (không tích, không câu đỏ)',
    /disabled=\{ship \|\| theoMa \|\| khongDung\}/.test(gh) && /ship \|\| khongDung \? ' vc-tat'/.test(gh) && /<span className="vc-ly" \{\.\.\.ndDau\('gio\.vc\.lyDo'\)\}>\{lyDo\}<\/span>/.test(gh) && /!khongDung && tt === 'dung'/.test(gh));
  k('A5 Thanh toán: khối "Voucher chưa dùng được" lấy từ dsChuaDung(bg, mã đã gửi)', /dsChuaDung\(bg, tuyGui\.vouchers\)/.test(tt) && /chuaDung\.map/.test(tt) && !/bg\.voucherLoi\.map/.test(tt));
  k('A5 CSS .vc-ly chỉ dùng biến màu của demo (chữ xám, không đỏ)', /\.vc-ly\{[^}]*color:var\(--muted\)/.test(css));
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  k('A6 hợp đồng có vouchers_xet (v51) + VOUCHER_KHONG_GIAM — App không thêm cửa mới', /vouchers_xet\[\] \{ ma, dung_duoc, ly_do \}/.test(hd) && /VOUCHER_KHONG_GIAM/.test(hd));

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

// Ví mẫu của khách Nam: 4 voucher dùng được (tối đa 3 / đơn → cái hạn muộn nhất mờ), 1 chưa đủ tối thiểu, 1 ship (đơn nhận tại quán), 1 giảm 0đ.
const VI = [
  ['VC20K', 'Giảm 20.000đ', 'tien', { discount_value: 20000, expires_at: '2026-12-20T23:59:59' }],
  ['VC10K', 'Giảm 10.000đ', 'tien', { discount_value: 10000, expires_at: '2026-12-21T23:59:59' }],
  ['VC5K', 'Giảm 5.000đ', 'tien', { discount_value: 5000, expires_at: '2026-12-22T23:59:59' }],
  ['VC3K', 'Giảm 3.000đ', 'tien', { discount_value: 3000, expires_at: '2026-12-30T23:59:59' }],
  ['MIN100', 'Giảm 15.000đ cho đơn từ 100.000đ', 'tien', { discount_value: 15000, min_order: 100000, expires_at: '2026-12-23T23:59:59' }],
  ['SHIP15', 'Giảm 15.000đ phí giao', 'ship_tien', { discount_value: 15000, giam_ship: 15000, expires_at: '2026-12-24T23:59:59' }],
  ['ZERO', 'Giảm 0đ', 'tien', { discount_value: 0, expires_at: '2026-12-25T23:59:59' }],
];
const LY = { VC3K: 'Mỗi đơn dùng tối đa 3 voucher', MIN100: 'Đơn chưa đủ tối thiểu 100.000đ (tính trên món thường)', SHIP15: 'Voucher giao hàng chỉ dùng cho đơn giao', ZERO: 'Không giảm được trên đơn này (0đ)' };

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  async function may(ten, { rong = 390, xetMoi = true } = {}, chay) {
    const pos = taoPos();
    pos.tinh.vcXet = xetMoi;
    const kh = pos.khach.get('0912000111');
    kh.vc = VI.map(([code, moTa, kieu, them]) => ({ code, mo_ta: moTa, nguon: 'doi_diem', kieu, min_order: 0, giam_ship: 0, ap_dung: 'tat_ca', chinh_chu: 1, status: 'available', discount_type: 'fixed', ...them }));
    const tok = pos.capToken('0912000111');
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((t) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); localStorage.setItem('kh_token', t); localStorage.setItem('kh_gio', '[{"ma":"TLB","so_luong":2,"ghi_chu":""}]'); }
    }, tok);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  // Ô voucher theo mã: { tich, tat, disabled, lyDo, loi, ship }
  const oVc = (t) => t.locator('#cart .vc-chon').evaluateAll((es) => Object.fromEntries(es.map((e) => [e.querySelector('.vc-ma').textContent.trim(), {
    tich: e.classList.contains('vc-co'), tat: e.classList.contains('vc-tat'), dis: e.disabled,
    ly: (e.querySelector('.vc-ly') || {}).textContent || '', lyNd: e.querySelector('.vc-ly') ? e.querySelector('.vc-ly').getAttribute('data-nd-khoa') : '',
    loi: (e.querySelector('.vc-loi') || {}).textContent || '', ship: !!e.querySelector('.vc-sap'), mo: Number(getComputedStyle(e).opacity),
  }])));
  const choVc = async (t, dk) => { for (let i = 0; i < 40; i++) { const o = await oVc(t); if (dk(o)) return o; await t.waitForTimeout(150); } return oVc(t); };
  const tranNgang = (t) => t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

  for (const rong of [360, 390, 430]) {
    await may(`v51 ${rong}`, { rong }, async (t, pos) => {
      await t.goto(URL0 + '/giohang'); await t.locator('#cart .vc-chon').first().waitFor();
      const o = await choVc(t, (x) => x.VC20K && x.VC20K.tich && x.VC3K && x.VC3K.tat);
      k(`B1 [${rong}] 3 voucher dùng được tự tích (tối đa 3 / đơn), chạm được`, ['VC20K', 'VC10K', 'VC5K'].every((m) => o[m] && o[m].tich && !o[m].tat && !o[m].dis && !o[m].ly), J(o));
      const mo = ['VC3K', 'MIN100', 'SHIP15', 'ZERO'];
      k(`B1 [${rong}] voucher POS xét không dùng được: MỜ (vc-tat, opacity < 1), KHÔNG chạm được (disabled), không tích`, mo.every((m) => o[m] && o[m].tat && o[m].dis && !o[m].tich && o[m].mo < 1), J(mo.map((m) => o[m])));
      k(`B1 [${rong}] lý do POS hiện NGUYÊN ngay dưới từng voucher mờ, gắn khoá POS (data-nd-khoa)`, mo.every((m) => o[m].ly === LY[m] && o[m].lyNd === 'pos'), J(mo.map((m) => [o[m].ly, o[m].lyNd])));
      k(`B1 [${rong}] không câu đỏ cũ / nhãn ship cũ chồng lên lý do (ZERO "0đ" không đỏ, SHIP15 không "Dùng khi đặt giao hàng")`, mo.every((m) => !o[m].loi) && !o.SHIP15.ship, J([o.ZERO, o.SHIP15]));
      k(`B1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      if (luu) {
        await t.locator('#cart .sec-head', { hasText: 'Voucher của bạn' }).scrollIntoViewIfNeeded();
        await t.screenshot({ path: path.join(luu, `gio-vc-xet_${rong}.png`) });
      }
      if (rong !== 390) return;
      const truoc = pos.goi.filter((g) => g.duong === '/gio/bao-gia').length;
      await t.locator('#cart .vc-chon', { hasText: 'MIN100' }).click({ force: true }); await t.waitForTimeout(500);
      k('B2 chạm voucher mờ: không đổi gì (không gọi báo giá lại, vẫn mờ)', pos.goi.filter((g) => g.duong === '/gio/bao-gia').length === truoc && (await oVc(t)).MIN100.tat);
      await t.locator('#cart .vc-chon', { hasText: 'VC20K' }).click();
      const o2 = await choVc(t, (x) => x.VC20K && !x.VC20K.tich && x.VC3K && x.VC3K.tich);
      // App tự chọn sẵn mọi voucher (KH-VC-2): bỏ VC20K thì VC3K vào chỗ trống → đủ 3 → VC20K (chưa chọn) mờ "tối đa 3" đúng luật POS v51.
      k('B2 bỏ VC20K → POS xét lại: VC3K hết mờ, được tích (vào chỗ trống); VC20K chưa chọn → mờ "Mỗi đơn dùng tối đa 3 voucher" (đúng luật POS)',
        o2.VC3K.tich && !o2.VC3K.tat && !o2.VC3K.ly && !o2.VC20K.tich && o2.VC20K.tat && o2.VC20K.dis && o2.VC20K.ly === LY.VC3K, J([o2.VC3K, o2.VC20K]));
      const gui = (pos.goi.filter((g) => g.duong === '/gio/bao-gia').pop() || {}).than || {};
      k('B2 App vẫn gửi voucher theo cách cũ (POS là chốt chặn — không tiêu voucher không dùng được)', Array.isArray(gui.vouchers) && !gui.vouchers.includes('VC20K') && gui.vouchers.includes('VC3K'), J(gui.vouchers));
      await t.locator('#cart .vc-chon', { hasText: 'VC3K' }).click();
      const o3 = await choVc(t, (x) => x.VC3K && !x.VC3K.tich && x.VC20K && !x.VC20K.tat);
      k('B2 muốn lấy lại VC20K: bỏ VC3K → còn chỗ → VC20K hết mờ, chạm được (2 chạm, không kẹt)', !o3.VC20K.tat && !o3.VC20K.dis && !o3.VC20K.ly, J(o3.VC20K));
      await t.locator('#cart .vc-chon', { hasText: 'VC20K' }).click();
      const o4 = await choVc(t, (x) => x.VC20K && x.VC20K.tich);
      k('B2 chạm VC20K → được tích lại', o4.VC20K.tich, J(o4.VC20K));
      await t.locator('#cart .checkout-btn:not(.btn-disabled)').click(); await t.locator('.vc-chua').waitFor(); // đi tiếp TRONG App (lựa chọn voucher nằm trong bộ nhớ trang)
      const ds = await t.locator('.vc-chua > div:not(.vc-chua-t)').evaluateAll((es) => es.map((e) => ({ lop: e.className, chu: e.textContent.trim(), khoa: (e.querySelector('[data-nd-khoa]') || {}).getAttribute ? e.querySelector('[data-nd-khoa]').getAttribute('data-nd') : '' })));
      k('B3 Thanh toán: "Voucher chưa dùng được" = các mã ĐÃ GỬI mà POS xét không dùng được, lời = ly_do (chữ xám vc-ly, khoá gio.vc.lyDo); SHIP15 (không gửi ở đơn tại quán), VC3K (khách đã bỏ) không có',
        J(ds.map((x) => x.chu)) === J([`MIN100: ${LY.MIN100}`, `ZERO: ${LY.ZERO}`]) && ds.every((x) => x.lop === 'vc-ly' && x.khoa === 'gio.vc.lyDo'), J(ds));
      k('B3 Thanh toán không tràn ngang', !(await tranNgang(t)));
      if (luu) { await t.locator('.vc-chua').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, 'thanh-toan-vc-xet_390.png') }); }
    });
  }
  for (const rong of [360, 430]) {
    await may(`v51 Thanh toán ${rong}`, { rong }, async (t) => {
      await t.goto(URL0 + '/thanhtoan'); await t.locator('.vc-chua').waitFor();
      k(`B3 [${rong}] Thanh toán: khối voucher chưa dùng được đủ 3 dòng, không tràn ngang`, (await t.locator('.vc-chua .vc-ly').count()) === 3 && !(await tranNgang(t)));
      if (luu) { await t.locator('.vc-chua').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, `thanh-toan-vc-xet_${rong}.png`) }); }
    });
  }
  await may('POS cũ', { xetMoi: false }, async (t) => {
    await t.goto(URL0 + '/giohang'); await t.locator('#cart .vc-chon').first().waitFor();
    const o = await choVc(t, (x) => x.VC20K && x.VC20K.tich);
    k('B4 POS cũ (không vouchers_xet): như trước — không ô mờ theo xét, SHIP15 nhãn "Dùng khi đặt giao hàng", voucher khác chạm được', !Object.values(o).some((x) => x.ly)
      && o.SHIP15.ship && o.SHIP15.tat && ['VC20K', 'VC3K', 'MIN100', 'ZERO'].every((m) => !o[m].dis), J(o));
    if (luu) { await t.locator('#cart .sec-head', { hasText: 'Voucher của bạn' }).scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luu, 'gio-vc-pos-cu_390.png') }); }
  });
  await trinh.close();
}
