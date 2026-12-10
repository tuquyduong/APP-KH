#!/usr/bin/env node
// THỬ KH-PHAP-LY-1 (thư POS 10.12): chân trang web theo Luật TMĐT + trang Về Tứ Quý Đường + biểu tượng "Đã thông báo Bộ Công Thương" làm sẵn chờ mã online.gov.vn.
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHPHAPLY1.js → "n đạt · m hỏng".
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
const LINK = 'https://online.gov.vn/Home/WebDetails/123456';

(async () => {
  console.log('Phần 1 — hàm thuần');
  const L = await nap('src/noiDung/lienHe.js');
  const b = L.linkBct || (() => 'thiếu');
  k('A1 linkBct: nhận link online.gov.vn (http → https, có / không www)', b(LINK) === LINK && b('http://online.gov.vn/Home/WebDetails/9') === 'https://online.gov.vn/Home/WebDetails/9' && b('http://www.online.gov.vn/x.png') === 'https://www.online.gov.vn/x.png', L.loiNap);
  k('A1 linkBct: chặn mọi nơi khác (giả mạo / javascript: / trống / quá dài)', ['https://online.gov.vn.evil.com/x', 'https://evil.com/online.gov.vn', 'javascript:alert(1)', '', '   ', null, 'https://online.gov.vn/' + 'a'.repeat(300)].every((x) => b(x) === ''));
  k('A2 ngày cấp hiện NGUYÊN VĂN chữ quán gõ (hợp đồng v47 — KH-HD-47 bỏ ngayVn)', !('ngayVn' in L) && /get ngayCap\(\) \{ return tuPos\('ngayCapDkhkd'\); \}/.test(docTho('src/noiDung/lienHe.js')));
  const IDX = await nap('src/noiDung/nd/index.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  k('A3 biểu tượng BCT mặc định TRỐNG link (chưa được duyệt → không hiện); ảnh mặc định là ảnh của online.gov.vn', DM['ct.bct.link'] && DM['ct.bct.link'].macDinh === '' && b(DM['ct.bct.anh'] && DM['ct.bct.anh'].macDinh) !== '');
  k('A3 chân trang: tầng trên chỉ khẩu hiệu (chủ quán 10.12 15:19)', DM['ct.moTa'] && DM['ct.moTa'].macDinh === '{khauHieu}');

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
  async function may(ten, { rong = 390, nd = null } = {}, chay) {
    const pos = taoPos();
    if (nd) { pos.nd.ban.push({ so_ban: 1, gia_tri: nd, ghi_chu: '', nguoi: 'linh', luc: '2026-12-10T09:00:00' }); pos.nd.dangChay = 1; }
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
    await ganVao(ctx, pos);
    await ctx.route('https://online.gov.vn/**', (r) => r.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(path.join(GOC, 'public/anh/bieu-tuong-192.png')) }));
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  await may('chua-duyet', {}, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('.ctw').waitFor({ state: 'attached' });
    k('B1 chưa dán link BCT → không có biểu tượng ở chân trang lẫn trang Về', (await t.locator('.nhan-bct').count()) === 0);
    k('B2 chân trang: tầng trên chỉ khẩu hiệu "Đông Y Dưỡng Thể"', (await t.locator('.ctw-tm [data-nd="ct.moTa"]').textContent()).trim() === 'Đông Y Dưỡng Thể');
  });
  await may('da-duyet', { nd: { 'ct.bct.link': LINK } }, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('.ctw .nhan-bct').waitFor({ state: 'attached' });
    const a = await t.locator('.ctw .nhan-bct').evaluate((e) => ({ href: e.href, tg: e.target, src: e.querySelector('img').src, alt: e.querySelector('img').alt }));
    k('B3 dán link → chân trang có biểu tượng: ảnh của online.gov.vn, bấm mở trang xác nhận (tab mới)', a.href === LINK && a.tg === '_blank' && /^https:\/\/online\.gov\.vn\//.test(a.src) && a.alt === 'Đã thông báo Bộ Công Thương', J(a));
    await t.goto(URL0 + '/ve-tu-quy-duong'); await t.locator('#vetqd .nhan-bct').waitFor();
    k('B3 trang Về Tứ Quý Đường cũng có biểu tượng (trong thẻ Hộ kinh doanh)', (await t.locator('#vetqd .ve-bct .nhan-bct').count()) === 1);
    if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.screenshot({ path: path.join(luu, 've_bct_390.png'), fullPage: false }); }
  });
  await may('link-gia', { nd: { 'ct.bct.link': 'https://bocongthuong-xacnhan.com/x' } }, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('.ctw').waitFor({ state: 'attached' });
    k('B4 link không phải online.gov.vn → KHÔNG hiện biểu tượng (chống gắn nhầm / giả)', (await t.locator('.nhan-bct').count()) === 0);
  });
  await trinh.close();
}
