#!/usr/bin/env node
// THỬ KH-CHAN-TRANG-2 (chủ quán 11.12 chọn A): chân trang web (khối thông tin hộ kinh doanh đầy đủ) CHỈ ở Trang chủ — NĐ 52/2013 sửa bởi 85/2021 bắt công bố trên trang chủ;
// các trang khác (Chính sách, Menu, Giỏ, Ưu đãi, Về Tứ Quý Đường…) không có chân trang. /admin: nhóm "Chân trang" thuộc Trang chủ, không còn ở mọi màn.
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHCHANTRANG2.js → "n đạt · m hỏng".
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

(async () => {
  console.log('Phần 1 — nguồn + hàm thuần');
  const app = docTho('src/App.jsx');
  k('A1 App.jsx: ChanTrang chỉ vẽ khi trang === "trangchu" (và ngoài App iPhone)', /\{!trongAppIphone\(\) && trang === 'trangchu' && <ChanTrang /.test(app) && (app.match(/<ChanTrang /g) || []).length === 1);
  const MN = await nap('src/noiDung/manNhom.js');
  k('A2 /admin: nhóm "Chân trang" KHÔNG còn ở mọi màn; thuộc Trang chủ (Chữ của màn này ở Trang chủ có đủ mục chân trang)', Array.isArray(MN.NHOM_MOI_MAN) && !MN.NHOM_MOI_MAN.includes('Chân trang') && MN.NHOM_THEO_TRANG.trangchu.includes('Chân trang'), J(MN.NHOM_MOI_MAN || MN.loiNap));
  k('A2 /admin: Menu, Chính sách không liệt kê nhóm "Chân trang" (không có chữ đó trên màn)', !MN.nhomCuaTrang('menu').includes('Chân trang') && !MN.nhomCuaTrang('chinhsach').includes('Chân trang'), J(MN.nhomCuaTrang && MN.nhomCuaTrang('menu')));

  const IDX = await nap('src/noiDung/nd/index.js');
  const ctGon = (IDX.DANH_MUC || []).find((m) => m.khoa === 'ct.gon.mo');
  k('A4 (KH-CHAN-TRANG-3, chủ quán 12.12 08:41) < 1024 px Trang chủ chỉ một dòng gọn: mục ct.gon.mo "Thông tin quán ›" (nhóm Chân trang) mở trang Về Tứ Quý Đường', !!ctGon && ctGon.man === 'Chân trang' && /<button[^>]*ndDau\('ct\.gon\.mo'\)[^>]*onClick=\{\(\) => mo\('vetqd'\)\}/.test(docTho('src/components/PhapLy.jsx')), J(ctGon));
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
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  for (const rong of [390, 1440]) {
    const pos = taoPos();
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try {
      await t.goto(URL0 + '/trangchu'); await t.locator('.ctw').waitFor({ state: 'attached' });
      const chu = await t.locator('.ctw').innerText();
      // KH-CHAN-TRANG-3 (chủ quán 12.12 08:41): khối đầy đủ chỉ ở màn rộng; < 1024 px một dòng gọn có lối "Thông tin quán ›" tới trang Về Tứ Quý Đường (đủ thông tin)
      if (rong >= 1024) k(`B1 [${rong}] Trang chủ: có chân trang, đủ thông tin hộ kinh doanh từ POS (tên, số ĐKHKD, MST, người đại diện)`, [QUAN.ten_ho_kd, QUAN.so_dkhkd, QUAN.ma_so_thue, QUAN.nguoi_dai_dien].every((x) => chu.includes(x)), chu.slice(0, 200));
      else k(`B1 [${rong}] Trang chủ: chân trang một dòng gọn "© 2026 <tên hộ> · Thông tin quán ›" (KH-CHAN-TRANG-3)`, chu.replace(/\s+/g, ' ').trim() === `© 2026 ${QUAN.ten_ho_kd} · Thông tin quán ›`, chu.slice(0, 200));
      if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.evaluate(() => { const s = document.querySelector('.screens'); if (s) s.scrollTop = s.scrollHeight; }); await t.screenshot({ path: path.join(luu, `trangchu_chan_${rong}.png`) }); }
      for (const d of ['/menu', '/chinh-sach-rieng-tu', '/giohang', '/uudai', '/ve-tu-quy-duong']) {
        await t.goto(URL0 + d); await t.waitForTimeout(700);
        k(`B2 [${rong}] ${d}: KHÔNG có chân trang`, (await t.locator('.ctw').count()) === 0);
      }
      await t.goto(URL0 + '/chinh-sach-rieng-tu'); await t.waitForTimeout(500);
      await t.goto(URL0 + '/trangchu'); await t.locator('.ctw').waitFor({ state: 'attached' });
      k(`B3 [${rong}] quay lại Trang chủ: chân trang hiện lại`, (await t.locator('.ctw').count()) === 1);
    } catch (e) { k(`[${rong}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${rong}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  await trinh.close();
}
