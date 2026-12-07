#!/usr/bin/env node
// THỬ KH-SUA-TONG-4 — 5 lỗi lặt vặt của đợt rà toàn App (viec/KH-THU-TONG-1/bao_cao_loi.md): T-06 biểu tượng cửa hàng hỏng đường vẽ, T-08 chính tả "hủy" → "huỷ",
// T-09 màn Hỗ trợ không trắng, T-11 Enter xác nhận PIN trên máy tính, T-12 giỏ hàng 360 px.
// Phần 1 (luôn chạy): kiểm đường vẽ SVG, chữ mặc định, mã nguồn. Phần 2 (Chromium, POS giả viec/KH-THU-TONG-1/pos_gia.js): T-06, T-09, T-11, T-12 trên App thật.
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng). Chạy: node cong_cu/thu_KHSUATONG4.js → dòng cuối "n đạt · m hỏng".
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

// Số toạ độ mỗi lệnh của thuộc tính `d` (SVG path): lệnh nào thiếu / thừa số là sai.
const SO_THAM_SO = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
function loiDuongVe(d) {
  const lenh = [...d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)];
  if (!lenh.length || /^[^a-zA-Z]/.test(d.trim())) return 'không bắt đầu bằng lệnh';
  for (const [, l, phan] of lenh) {
    const n = SO_THAM_SO[l.toLowerCase()];
    if (n === undefined) return `lệnh lạ ${l}`;
    // cờ cung viết dính ("010") được tách riêng: với A/a, hai cờ 0|1 có thể đứng liền không dấu cách
    let so;
    if (l.toLowerCase() === 'a') {
      // đọc tuần tự, KHÔNG quay lui: bảy giá trị mỗi cung, hai cờ là MỘT ký tự 0|1 (có thể dính liền "010")
      so = []; let vt = 0;
      const boQua = () => { while (vt < phan.length && /[\s,]/.test(phan[vt])) vt++; };
      const doc = (re) => { boQua(); const m = re.exec(phan.slice(vt)); if (!m) return false; so.push(m[0]); vt += m[0].length; return true; };
      const SO = /^-?(?:\d+\.?\d*|\.\d+)/, CO = /^[01]/;
      while (boQua(), vt < phan.length) {
        for (const re of [SO, SO, SO, CO, CO, SO, SO]) if (!doc(re)) return 'cung thiếu số';
      }
    } else {
      so = phan.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [];
      if (n === 0 ? so.length : so.length === 0 || so.length % n) return `lệnh ${l} có ${so.length} số (cần bội của ${n})`;
    }
  }
  return '';
}

let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch (e) { /* thiếu POS giả */ }
const SDT = '0909123456';

(async () => {
  console.log('Phần 1 — đường vẽ, chữ mặc định, mã nguồn');
  const sprite = docTho('src/noiDung/bieuTuongMua.js').replace(/\\"/g, '"');
  const dd = [...sprite.matchAll(/\bd="([^"]*)"/g)].map((m) => m[1]);
  const hong6 = dd.map((d) => ({ d, l: loiDuongVe(d) })).filter((x) => x.l);
  k(`T-06 mọi đường vẽ d= trong bieuTuongMua.js (${dd.length}) có đủ toạ độ cho từng lệnh (kể cả cung A/a đủ 7 số)`, dd.length >= 30 && hong6.length === 0, hong6.map((x) => `${x.l}: …${x.d.slice(-30)}`).join(' | '));
  const iStore = /<symbol id="i-store"[\s\S]*?<\/symbol>/.exec(sprite);
  k('T-06 biểu tượng i-store còn đủ: mái (tq-d + viền), thân nhà, cửa (≥ 4 đường vẽ)', !!iStore && (iStore[0].match(/<path /g) || []).length >= 5);

  const chuHuy = /(?<![\p{L}])hủy(?![\p{L}])/iu;
  const nd = fs.readdirSync(path.join(GOC, 'src/noiDung/nd')).filter((f) => f.endsWith('.js'));
  const coHuy = [];
  const quet = (dir) => { for (const f of fs.readdirSync(path.join(GOC, dir), { withFileTypes: true })) {
    if (f.isDirectory()) quet(path.join(dir, f.name)); else if (/\.(js|jsx|json)$/.test(f.name)) { docTho(path.join(dir, f.name)).split('\n').forEach((dong, i) => { if (chuHuy.test(dong.replace(/\/\/.*$/, ''))) coHuy.push(`${path.join(dir, f.name)}:${i + 1}`); }); }
  } };
  quet('src/noiDung');
  k(`T-08 không còn chữ "hủy" trong src/noiDung/** (${nd.length} tệp nd/*.js đã quét) — chuẩn là "huỷ"`, coHuy.length === 0, coHuy.join(', '));
  k('T-08 nhãn đơn dh.nhan.huy mặc định = "Đã huỷ" (khoá giữ nguyên)', /dh\('dh\.nhan\.huy',[^']*'[^']*',\s*'Đã huỷ'\)/.test(docTho('src/noiDung/nd/donHang.js')));

  const hoTro = docTho('src/pages/HoTro.jsx');
  k('T-09 HoTro.jsx luôn vẽ dòng Chính sách (không nằm trong danh sách lọc theo liên hệ) → màn không bao giờ trắng', /\{hang\.map[\s\S]*?\)\)\}\s*<div className="support-row" \{\.\.\.bam\(moChinhSach\)\}/.test(hoTro));

  const css = docTho('src/giaoDien/giaoDien.css');
  k('T-12 CSS: gợi ý ô mã (::placeholder) cỡ 12.5px của demo + nút Tiếp tục ≤ 380px bớt lề ngang', /\.promo-box input::placeholder\s*\{[^}]*font-size:\s*12\.5px/.test(css) && /@media[^{]*max-width:\s*380px[^{]*\{[^}]*\.checkout-btn/.test(css));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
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
  async function may(ten, { rong = 390, dn = SDT, sua = null } = {}, chay) {
    const pos = taoPos(); if (sua) sua(pos);
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    const tk = dn ? pos.capToken(dn) : '';
    await ctx.addInitScript(({ tk }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-09');
      if (tk) localStorage.setItem('kh_token', tk);
    }, { tk });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(15000);
    const loiTrang = [], loiConsole = [];
    t.on('pageerror', (e) => loiTrang.push(e.message));
    t.on('console', (m) => { if (m.type() === 'error') loiConsole.push(m.text()); });
    try { await chay({ t, pos, loiConsole }); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loiTrang.length === 0, loiTrang[0]);
    await ctx.close();
  }
  const boQua = async (t) => { await t.getByText('Để sau', { exact: true }).click({ timeout: 2500 }).catch(() => {}); };

  await may('T-06/T-09 màn có biểu tượng', {}, async ({ t, loiConsole }) => {
    await t.goto(URL0 + '/taikhoan/hotro'); await boQua(t);
    await doi(t, async () => (await t.locator('.support-row').count()) >= 1);
    await t.goto(URL0 + '/menu'); await boQua(t); await t.waitForTimeout(500);
    k('T-06 mở App (Hỗ trợ, Menu): console KHÔNG có lỗi `attribute d`', !loiConsole.some((m) => /attribute d/.test(m)), loiConsole.find((m) => /attribute d/.test(m)));
    await t.goto(URL0 + '/taikhoan/hotro'); await boQua(t);
    k('T-09 /taikhoan/hotro mở thẳng: có tiêu đề + ≥ 1 dòng (không trắng), nút quay lại còn', await doi(t, async () => (await t.locator('.support-row').count()) >= 1) && /Liên hệ hỗ trợ/.test(await chu(t)) && (await t.locator('.screen.active [aria-label]').count()) > 0);
    k('T-09 dòng Chính sách bảo vệ dữ liệu luôn có (kể cả khi chưa khai số / Zalo / email)', /chính sách/i.test(await chu(t)));
  });

  await may('T-11 PIN bằng bàn phím', { sua: (pos) => { pos.khach.get(SDT).pin = null; } }, async ({ t, pos }) => {
    await t.goto(URL0 + '/taikhoan/matkhau'); await boQua(t);
    await t.getByText('Đặt mã PIN', { exact: true }).first().click();
    await t.locator('.pin-sheet').waitFor();
    // tiêu điểm còn ở dòng "Đặt mã PIN" phía sau bảng (như khi khách máy tính chạm / Tab tới dòng đó) — đây là chỗ lỗi
    await t.keyboard.type('1234');
    const dot = await t.locator('.pin-dots i.on').count();
    await t.keyboard.press('Enter');
    k('T-11 gõ 1234 → đủ 4 chấm; Enter → sang bước nhập lại (như chạm "Xác nhận")', dot === 4 && await doi(t, async () => /Nhập lại/i.test(await chu(t, '.pin-sheet h3')) && (await t.locator('.pin-dots i.on').count()) === 0), (await chu(t, '.pin-sheet h3')));
    await t.keyboard.type('1234'); await t.keyboard.press('Enter');
    k('T-11 gõ lại 1234 + Enter → POS nhận PIN, bảng hiện "Xong"', await doi(t, async () => pos.khach.get(SDT).pin === '1234' && (await t.locator('.pin-sheet .checkout-btn.giua').count()) === 1));
    await t.keyboard.press('Enter');
    k('T-11 màn "Đã lưu": Enter = Xong, bảng đóng và KHÔNG mở lại', await doi(t, async () => (await t.locator('.pin-sheet').count()) === 0) && (await t.waitForTimeout(400), (await t.locator('.pin-sheet').count()) === 0));
  });

  await may('K5 Enter trên dòng menu vẫn mở', {}, async ({ t }) => {
    await t.goto(URL0 + '/taikhoan/matkhau'); await boQua(t);
    const dong = t.locator('.screen.active [role="button"]', { hasText: /mã PIN/ }).first();
    await dong.waitFor(); await dong.focus(); await t.keyboard.press('Enter');
    k('K5 Enter trên dòng "mã PIN" (bam) vẫn mở bảng PIN như cũ', await doi(t, async () => (await t.locator('.pin-sheet').count()) === 1));
    await t.keyboard.press('Escape');
    k('K5 Esc đóng bảng PIN', await doi(t, async () => (await t.locator('.pin-sheet').count()) === 0));
  });

  for (const rong of [360, 390, 430]) {
    await may(`T-12 giỏ ${rong}`, { rong }, async ({ t }) => {
      await t.goto(URL0 + '/menu'); await boQua(t);
      await t.locator('#catGrid').getByText('Trà Lục Bảo').first().click(); await t.locator('.detail-addcart').waitFor();
      await t.click('.qty-ctrl button[aria-label]:last-child'); await t.click('.detail-addcart'); await t.waitForTimeout(600);
      await t.locator('.tabbar .tab', { hasText: 'Giỏ hàng' }).click();
      await doi(t, async () => /\d\.\d{3}đ →/.test(await chu(t, '.screen.active .checkout-btn')));
      const o = await t.evaluate(() => {
        const bt = document.querySelector('.screen.active .checkout-btn');
        const hang = (e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight === 'normal' ? parseFloat(getComputedStyle(e).fontSize) * 1.3 : getComputedStyle(e).lineHeight));
        const i = document.querySelector('.screen.active .promo-box input');
        const ph = getComputedStyle(i, '::placeholder');
        const c = document.createElement('canvas').getContext('2d'); c.font = `${ph.fontWeight} ${ph.fontSize} ${ph.fontFamily}`;
        const cs = getComputedStyle(i);
        return { so_dong: [...bt.children].map(hang), cao: bt.getBoundingClientRect().height, chu_ph: c.measureText(i.placeholder).width,
          cho: i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ngang: document.documentElement.scrollWidth };
      });
      k(`T-12 ${rong}px: nút Tiếp tục — chữ + giá mỗi phần MỘT dòng (cao ${Math.round(o.cao)}px)`, o.so_dong.every((x) => x === 1), JSON.stringify(o.so_dong));
      k(`T-12 ${rong}px: gợi ý ô mã vừa ô (${Math.round(o.chu_ph)} ≤ ${Math.round(o.cho)}px), không tràn ngang`, o.chu_ph <= o.cho && o.ngang <= rong, JSON.stringify(o));
    });
  }
  await trinh.close();
  await PG.dungApp.dung?.();
}
