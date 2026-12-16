#!/usr/bin/env node
// KH-GIO-HN — giờ mở cửa hôm nay hiện HH:mm dù POS trả giờ đầy đủ "YYYY-MM-DDTHH:mm:ss" (chat Thông báo website 14.12, mục 4).
// Phần 1 tĩnh. Phần 2 Chromium (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA, không tính hỏng).
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };

console.log('Phần 1 — tĩnh');
const pl = docTho('src/components/PhapLy.jsx');
k('A1 dungGioHomNay lấy giờ:phút bằng gioPhut (dùng lại của Giờ vàng), trả { mo, dong } mới, không trả nguyên hom_nay',
  /import \{ gioPhut \} from '\.\.\/gioVang\.js';/.test(pl) && /const mo = gioPhut\(gh && gh\.hom_nay && gh\.hom_nay\.mo\), dong = gioPhut\(gh && gh\.hom_nay && gh\.hom_nay\.dong\);/.test(pl)
  && /return mo && dong \? \{ mo, dong \} : null;/.test(pl) && !/\? gh\.hom_nay : null/.test(pl));
k('A2 mô tả /admin hien.vt.nap nhắc khối "Nạp tiền vào ví" ở Ưu đãi + Menu', /hien\('hien\.vt\.nap', '[^']*khối "Nạp tiền vào ví" ở Ưu đãi \+ Menu'\)/.test(docTho('src/noiDung/nd/viTien.js')));

async function trinhDuyet(pw) {
  console.log('Phần 2 — Chromium');
  const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const CA = [
    ['B1 giờ đầy đủ (POS thật 14.12)', { mo: '2026-12-14T07:00:00', dong: '2026-12-14T18:00:00' }, '07:00', '18:00'],
    ['B2 qua nửa đêm (đóng ngày hôm sau)', { mo: '2026-12-14T18:00:00', dong: '2026-12-15T01:30:00' }, '18:00', '01:30'],
    ['B3 dạng HH:mm cũ', { mo: '07:00', dong: '22:00' }, '07:00', '22:00'],
    ['B4 không đọc được → ẩn dòng', { mo: 'abc', dong: '' }, null, null],
  ];
  for (const rong of [390, 1280]) {
    for (const [ten, hn, mo, dong] of CA) {
      const pos = taoPos();
      const goc = pos.traLoiKh;
      pos.traLoiKh = (pt, d, tv, th, au) => { const x = goc(pt, d, tv, th, au); if (pt === 'GET' && d === '/gio-hoat-dong' && x.st === 200) x.o.hom_nay = hn; return x; };
      const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
      await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
      await ganVao(ctx, pos);
      const t = await ctx.newPage(); t.setDefaultTimeout(8000);
      const loi = []; t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
      try {
        await t.goto(`${URL0}/ve-tu-quy-duong`); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {});
        await t.waitForTimeout(1200);
        const chu = await t.evaluate(() => { const e = document.querySelector('[data-nd="ve.gio.phu"]'); return e ? e.innerText.trim() : null; });
        if (mo) k(`${ten} [${rong}] /ve-tu-quy-duong: "Hôm nay ${mo} – ${dong}"`, chu === `Hôm nay ${mo} – ${dong}`, chu);
        else k(`${ten} [${rong}] /ve-tu-quy-duong: không có dòng giờ (không bịa)`, chu === null, chu);
        const toanTrang = await t.evaluate(() => document.body.innerText);
        k(`${ten} [${rong}] cả trang không còn chuỗi giờ máy "T07:00:00"`, !/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(toanTrang));
      } catch (e) { k(`${ten} [${rong}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
      k(`${ten} [${rong}] không lỗi JS`, loi.length === 0, JSON.stringify(loi));
      await ctx.close();
    }
  }
  await trinh.close();
}

(async () => {
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('Phần 2 — BỎ QUA (KHONG_TRINH_DUYET=1)');
  else { let pw = null; try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('Phần 2 — BỎ QUA (không có Playwright)'); else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack)); }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
