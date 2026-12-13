#!/usr/bin/env node
// THỬ KH-HKD-MST — chủ quán chốt 13.12 17:12 (hồ sơ thông báo website): hiện Tên hộ, Địa chỉ, MST, Ngày cấp · Nơi cấp; KHÔNG hiện Số GCN (trùng MST) và Người đại diện.
// POS bỏ tích "Hiện trên web" → trường null. Khi số GCN null: ngày / nơi cấp nối sau MST (không mất), không nhãn trống "Đăng ký kinh doanh số:" / "Người đại diện".
// Chân trang máy tính (PhapLy.jsx) + trang /ve-tu-quy-duong (VeTuQuyDuong.jsx). Đủ số GCN → như cũ (cấp nối sau số GCN).
// Phần 1 đọc nguồn; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHHKDMST.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 400) : ''}`); }
};
const J = (x) => JSON.stringify(x);
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

const DIA_CHI = 'Nhà liền kề 4, ngõ 129D đường Trương Định, phường Tương Mai, thành phố Hà Nội';
const DU = { ten: 'TỨ QUÝ ĐƯỜNG', dia_chi: DIA_CHI, dien_thoai: '024 2245 5565', zalo: null, email: 'lienhe@tuquyduong.com', ban_do: null,
  ten_ho_kd: 'Hộ kinh doanh Tứ Quý Đường', so_dkhkd: '012345678901', noi_cap_dkhkd: 'UBND phường Tương Mai', ngay_cap_dkhkd: '24/08/2025',
  ma_so_thue: '012345678901', nguoi_dai_dien: 'Chủ hộ mẫu' };
const CHON = { ...DU, so_dkhkd: null, nguoi_dai_dien: null }; // lựa chọn của chủ quán 17:12

(async () => {
  console.log('Phần 1 — nguồn');
  const IDX = await import(require('url').pathToFileURL(path.join(GOC, 'src/noiDung/nd/index.js')).href).catch(() => ({}));
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  k('A0 mục mới ct.hkd.mstDau "Mã số thuế:" (nhóm Chân trang, sửa được ở /admin)', !!DM['ct.hkd.mstDau'] && DM['ct.hkd.mstDau'].macDinh === 'Mã số thuế:' && DM['ct.hkd.mstDau'].man === 'Chân trang');
  const ph = doc('src/components/PhapLy.jsx'), ve = doc('src/pages/VeTuQuyDuong.jsx');
  k('A1 chân trang: ngày / nơi cấp nối sau số GCN khi có, sau MST khi số GCN ẩn', /\{HKD\.soDk && <>\{nhan\('ct\.hkd\.dk'\)\} \{gt\(HKD\.soDk\)\}\{cap\}<\/>\}/.test(ph) && /\{nhan\(HKD\.soDk \? 'ct\.hkd\.mst' : 'ct\.hkd\.mstDau'\)\} \{gt\(mst\)\}\{!HKD\.soDk && cap\}/.test(ph));
  k('A2 /ve-tu-quy-duong: nơi / ngày cấp nối sau số GCN khi có, sau MST khi số GCN ẩn', /\['ve\.hkd\.dk', <>\{HKD\.soDk\}\{cap\}<\/>\]/.test(ve) && /\['ve\.hkd\.mst', <>\{HKD\.mst\}\{!HKD\.soDk && cap\}<\/>\]/.test(ve));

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
  const { taoPos, ganVao, URL0, QUAN } = PG;
  await PG.dungApp();
  const QUAN_GOC = { ...QUAN };
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  async function may(ten, { rong = 1280, quan, duong = '/trangchu', cho = '.ctw' }, chay) {
    Object.assign(QUAN, QUAN_GOC, quan);
    const pos = taoPos(); pos.tinh.anhV43 = true;
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)));
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try {
      await t.goto(URL0 + duong);
      await t.locator(cho).first().waitFor({ state: 'attached' });
      await t.waitForFunction(() => /Mã số thuế|MST|Địa chỉ/.test(document.body.textContent || '')).catch(() => {});
      await t.waitForTimeout(400);
      await chay(t);
    } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
    Object.assign(QUAN, QUAN_GOC);
  }
  const dongHkd = (t) => t.evaluate(() => { const bd = document.querySelector('.ctw .ctw-hkd .ctw-bd'); return bd ? [...bd.children].map((e) => e.textContent.replace(/\s+/g, ' ').trim()) : null; });
  const dongVe = (t) => t.evaluate(() => [...document.querySelectorAll('.ve-tt')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()));

  await may('chân trang 1280 — lựa chọn 17:12', { quan: CHON }, async (t) => {
    const hk = await dongHkd(t);
    k('B1 chân trang: tên hộ · địa chỉ · "Mã số thuế: <số> · cấp ngày … tại …" · điện thoại · email; KHÔNG "Đăng ký kinh doanh số" / "Chủ hộ" trống',
      J(hk) === J([DU.ten_ho_kd, `Địa chỉ: ${DIA_CHI}`, `Mã số thuế: ${DU.ma_so_thue} · cấp ngày ${DU.ngay_cap_dkhkd} tại ${DU.noi_cap_dkhkd}`, `Điện thoại: ${DU.dien_thoai} · Email: ${DU.email}`]), J(hk));
  });
  await may('chân trang 1280 — đủ ô (như cũ)', { quan: DU }, async (t) => {
    const hk = await dongHkd(t);
    k('B2 đủ ô: số GCN kèm cấp ngày / nơi như cũ, MST trùng số GCN không lặp', J(hk) === J([DU.ten_ho_kd, `Địa chỉ: ${DIA_CHI}`, `Đăng ký kinh doanh số: ${DU.so_dkhkd} · cấp ngày ${DU.ngay_cap_dkhkd} tại ${DU.noi_cap_dkhkd}`, `Chủ hộ: ${DU.nguoi_dai_dien}`, `Điện thoại: ${DU.dien_thoai} · Email: ${DU.email}`]), J(hk));
  });
  for (const rong of [390, 1280]) {
    await may(`/ve-tu-quy-duong ${rong} — lựa chọn 17:12`, { rong, quan: CHON, duong: '/ve-tu-quy-duong', cho: '.ve-tt' }, async (t) => {
      const v = await dongVe(t);
      k(`B3 [${rong}] Về Tứ Quý Đường: Tên hộ · Địa chỉ · Mã số thuế kèm nơi / ngày cấp; không dòng Giấy chứng nhận / Người đại diện`,
        J(v) === J([`Tên hộ kinh doanh${DU.ten_ho_kd}`, `Địa chỉ${DIA_CHI}`, `Mã số thuế${DU.ma_so_thue} · ${DU.noi_cap_dkhkd} cấp ngày ${DU.ngay_cap_dkhkd}`]), J(v));
    });
  }
  await trinh.close();
}
