#!/usr/bin/env node
// THỬ KH-LAN-1 — gạt con lăn giờ / ngày thì màn hình đứng yên (chủ quán 28.12.2026 19:39: "nhiều lúc gạt qua là gạt cả màn hình lên xuống luôn").
// Phần 1 (luôn chạy): mã + hàm thuần. Phần 2: cú vuốt THẬT (chạm qua CDP) trong Chromium. Chạy: node cong_cu/thu_KHLAN1.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); } };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const tepJsx = (d) => fs.readdirSync(path.join(GOC, d), { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? tepJsx(`${d}/${x.name}`) : [`${d}/${x.name}`])).filter((f) => f.endsWith('.jsx'));

(async () => {
  console.log('Phần 1 — mã');
  const BX = doc('src/components/BanhXoay.jsx'), CSS = doc('src/giaoDien/bang_ngay.css');
  const L = await import('file://' + path.join(GOC, 'src/lanSo.js')).catch(() => ({}));
  const cho = L.choDung || (() => NaN);
  k('A1 thả không đà → số gần nhất', cho(36 * 5 + 10, 0, 24) === 180 && cho(36 * 5 + 20, 0, 24) === 216);
  k('A2 gạt mạnh trôi xa hơn, đúng chiều', cho(180, 1, 60) > 180 + 36 * 4 && cho(720, -1, 60) < 720 - 36 * 4 && cho(180, 2, 60) > cho(180, 1, 60));
  k('A3 không trôi quá số đầu / số cuối', cho(30, -5, 24) === 0 && cho(36 * 20, 9, 24) === 23 * 36);
  k('A4 mọi khung `.bx` đều đi qua `Khung` (giữ cú gạt), không chỗ nào tự dựng', tepJsx('src').every((f) => (doc(f).match(/className="bx"/g) || []).length === (f.endsWith('BanhXoay.jsx') ? 1 : 0)) && (BX.match(/<Khung>/g) || []).length === 4);
  k('A6 (KH-NHAC-4) cột phút đủ 60 số, không làm tròn; đang lăn chuột bảng mà trôi qua con lăn thì bảng cuộn tiếp', /DS_PHUT = Array\.from\(\{ length: 60 \}/.test(BX) && !/\/ 5\) \* 5/.test(BX) && /lucTrang < 250\) \{ \(z\.closest\('\.panel'\)/.test(doc('src/lanSo.js')));
  k('A5 trình duyệt không tự cuộn trong khung con lăn', /\.bx\{ touch-action:none;/.test(CSS) && /\.bx-cot\{[^}]*overscroll-behavior:contain;[^}]*touch-action:none;/.test(CSS) && !/scroll-snap/.test(CSS));

  console.log('Phần 2 — Chromium');
  let pw = null; try { pw = process.env.KHONG_TRINH_DUYET === '1' ? null : require('playwright'); } catch { /* không có */ }
  if (!pw) console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 hoặc không có Playwright');
  else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = require('../viec/KH-THU-TONG-1/pos_gia.js');
  const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const mo = async (rong, cao, duong, cham = true) => {
    const pos = taoPos();
    const ctx = await b.newContext({ viewport: { width: rong, height: cao }, hasTouch: cham, isMobile: cham, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript((tok) => { localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); localStorage.setItem('kh_token', tok); }, pos.capToken('0909123456'));
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(6000); t.loi = []; t.on('pageerror', (e) => t.loi.push(e.message));
    await t.goto(URL0 + duong); await t.waitForTimeout(700);
    const x = t.locator('.sheet.show').getByText('Để sau', { exact: true }); if (await x.count()) await x.first().click();
    const cdp = await ctx.newCDPSession(t);
    t.vuot = async (vx, vy, dy, buoc = 10, cho = 1000) => {
      const g = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y === null ? [] : [{ x: vx, y }] });
      await g('touchStart', vy); for (let i = 1; i <= buoc; i++) { await g('touchMove', vy + (dy * i) / buoc); await t.waitForTimeout(16); } await g('touchEnd', null); await t.waitForTimeout(cho);
    };
    return { t, ctx };
  };
  // mọi thứ cuộn được ngoài con lăn: vị trí phải y nguyên
  const viTri = (t) => t.evaluate(() => [scrollY, ...[...document.querySelectorAll('*')].filter((e) => !e.closest('.bx') && e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)).map((e) => Math.round(e.scrollTop))].join());
  const so = (t) => t.locator('.bx .bx-cot').evaluateAll((a) => a.map((e) => e.getAttribute('aria-valuetext')).join(':'));
  const lech = (t) => t.locator('.bx .bx-cot').evaluateAll((a) => a.every((e) => e.scrollTop % 36 === 0 && e.children[e.scrollTop / 36].textContent === e.getAttribute('aria-valuetext')));
  const moGio = async (t) => { await t.locator('.cd:not(.out)', { has: t.locator('b', { hasText: /^20$/ }) }).first().click(); await t.waitForTimeout(400); await t.getByLabel('Tên việc').fill('Mua hoa'); await t.locator('.bx').waitFor(); await t.waitForTimeout(300); };
  try {
    for (const [rong, cao] of [[320, 480], [390, 460]]) {
      const { t, ctx } = await mo(rong, cao, '/kehoach'); await moGio(t);
      await t.locator('.bx').evaluate((e) => e.scrollIntoView({ block: 'center' })); await t.waitForTimeout(200);
      const v0 = await viTri(t), z = await t.locator('.bx').boundingBox(), cot = await t.locator('.bx-cot').evaluateAll((a) => a.map((e) => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; })), y = z.y + z.height / 2;
      const kq = []; const lam = async (ten, ...v) => { await t.vuot(...v); const s = await so(t), v1 = await viTri(t); kq.push([ten, s, v1 === v0 ? '' : `màn trôi ${v0} → ${v1}`, await lech(t)]); return s; };
      const cuonDuoc = await t.evaluate(() => { const p = document.querySelector('.bang-noi .panel'); return p.scrollHeight > p.clientHeight + 20; });
      const a = await lam('cột giờ lên', cot[0], y, -72, 20); const b1 = await lam('khe giữa, sát cột phút', (cot[0] + cot[1]) / 2 + 3, y, -72, 20);
      const c = await lam('mép trái khung', z.x + 4, y, -72, 20); const d = await lam('mép phải khung', z.x + z.width - 4, y, 72, 20);
      for (let i = 0; i < 4; i++) await lam('quá số cuối', cot[0], y, -200, 5); const e1 = await so(t); for (let i = 0; i < 5; i++) await lam('quá số đầu', cot[0], y, 200, 5); const e2 = await so(t);
      const troi = kq.filter((x) => x[2]);
      k(`B1 ${rong}px: gạt giữa cột, khe giữa, mép khung, quá số đầu / cuối → bảng và trang đứng yên (bảng đang cuộn được)`, cuonDuoc && troi.length === 0, JSON.stringify([cuonDuoc, troi]));
      const g = (s, i) => +s.split(':')[i];
      k(`B2 ${rong}px: gạt cột nào cột đó đổi, đúng chiều; luôn dừng đúng một số`, g(a, 0) > 8 && g(a, 1) === 0 && g(b1, 1) > 0 && g(b1, 0) === g(a, 0) && g(c, 0) > g(b1, 0) && g(d, 1) < g(b1, 1) && g(e1, 0) === 23 && g(e2, 0) === 0 && kq.every((x) => x[3]), JSON.stringify(kq));
      await t.locator('.bx-cot').first().locator('div').nth(1).tap(); await t.waitForTimeout(500);
      k(`B3 ${rong}px: chạm vào số vẫn chọn được số đó`, (await so(t)).startsWith('01:') && (await lech(t)) && t.loi.length === 0, (await so(t)) + t.loi);
      await ctx.close();
    }
    { // gạt xong bấm Thêm ngay, không chờ con lăn trôi hết
      const { t, ctx } = await mo(390, 844, '/kehoach'); await moGio(t);
      const z = await t.locator('.bx-cot').first().boundingBox(); await t.vuot(z.x + z.width / 2, z.y + 54, -120, 5, 30);
      const hen = await so(t); await t.locator('.nv-luu').click(); await t.waitForTimeout(300);
      const luu = await t.evaluate(() => { const s = localStorage.getItem('kh_kehoach') || ''; return (s.match(/"gio":"(\d\d:\d\d)"/) || [])[1]; });
      k('B4 gạt mạnh rồi bấm nút lưu liền → lưu đúng số con lăn sẽ dừng', luu === hen && +hen.slice(0, 2) >= 11, JSON.stringify([hen, luu])); await ctx.close();
    }
    { // chạm giữ khi đang trôi: dừng lại, không nhảy
      const { t, ctx } = await mo(390, 844, '/kehoach'); await moGio(t);
      const z = await t.locator('.bx-cot').first().boundingBox(), x = z.x + z.width / 2, y = z.y + 90; await t.vuot(x, y, -140, 5, 60); await t.vuot(x, y, 0, 1, 900); const s1 = await so(t);
      k('B5 chạm vào khi con lăn đang trôi → dừng gần đó, vẫn đúng một số', (await lech(t)) && +s1.slice(0, 2) < 23, s1); await ctx.close();
    }
    { // máy tính: lăn chuột trên cột chỉ đổi số
      const { t, ctx } = await mo(1180, 560, '/kehoach', false); await moGio(t); await t.locator('.bx').evaluate((e) => e.scrollIntoView({ block: 'center' }));
      const v0 = await viTri(t), z = await t.locator('.bx-cot').nth(1).boundingBox(); await t.mouse.move(z.x + 20, z.y + 50); for (let i = 0; i < 3; i++) { await t.mouse.wheel(0, 100); await t.waitForTimeout(40); } await t.waitForTimeout(500);
      k('B6 máy tính: lăn chuột trên cột phút → chỉ phút đổi, trang đứng yên', /^08:0[1-3]$/.test(await so(t)) && (await viTri(t)) === v0 && (await lech(t)), (await so(t)) + ' ' + v0 + ' → ' + (await viTri(t))); await ctx.close();
    }
    { // con lăn ngày: tháng thiếu ngày, năm ngoài khung → chỗ dừng phải đúng giá trị lưu
      // KH-NHAC-4: sửa việc chọn ngày trên lịch; con lăn ngày còn ở Xe cộ (ngày hết hạn giấy tờ), Chu kỳ
      const xe = (ngay) => ({ id: 'x1', ten: 'Xe thử', bien: '', loai: 'xm', km: 0, nhac: false, lich: [], giayTo: [{ ten: 'Bảo hiểm thử', ngay }], nhatKy: [] });
      const moSua = async (ngay) => {
        const r = await mo(390, 844, '/trangchu'); const { t } = r;
        await t.evaluate((v) => { const k = JSON.parse(localStorage.getItem('kh_kehoach') || '{}'); localStorage.setItem('kh_kehoach', JSON.stringify({ ...k, xe: [v] })); }, xe(ngay));
        await t.goto(URL0 + '/kehoach/xeco'); await t.waitForTimeout(600); await t.locator('.veh').first().click(); await t.locator('.tl-row', { hasText: 'Bảo hiểm thử' }).locator('button').click(); await t.locator('.bang-noi .bx').waitFor(); await t.waitForTimeout(300);
        t.gatCot = async (i, dy, lan = 1) => { const z = await t.locator('.bang-noi .bx-cot').nth(i).boundingBox(); for (let n = 0; n < lan; n++) await t.vuot(z.x + z.width / 2, z.y + 54, dy, 5, n === lan - 1 ? 1300 : 200); };
        return r;
      };
      const a = await moSua('2026-02-26'); await a.t.gatCot(0, -200, 3); const s1 = await so(a.t), l1 = await lech(a.t); await a.ctx.close();
      k('C1 26/02 gạt ngày tới cuối → hiện 28, không hiện 31', s1 === '28:2:2026' && l1, s1 + l1);
      const c = await moSua('2023-05-10'); await c.t.gatCot(2, -60); const s2 = await so(c.t), l2 = await lech(c.t); await c.t.gatCot(2, 200, 2); const s3 = await so(c.t); await c.ctx.close();
      k('C2 năm 2023 (ngoài khung) gạt sang năm khác rồi gạt về được, chỗ dừng đúng năm lưu', +s2.split(':')[2] >= 2025 && l2 && s3 === '10:5:2023', JSON.stringify([s2, l2, s3]));
    }
    { // phím mũi tên lúc đang trôi; chuột thả ngoài khung; máy tắt chuyển động
      const { t, ctx } = await mo(1180, 700, '/kehoach', false); await moGio(t); await t.locator('.bx').evaluate((e) => e.scrollIntoView({ block: 'center' }));
      const z = await t.locator('.bx-cot').first().boundingBox(), x = z.x + 28, y = z.y + 54;
      await t.mouse.move(x, y); await t.mouse.down(); for (let i = 1; i <= 5; i++) { await t.mouse.move(x, y - i * 20); await t.waitForTimeout(12); } await t.mouse.up(); await t.waitForTimeout(80); await t.locator('.bx-cot').first().press('ArrowUp'); await t.waitForTimeout(1100);
      k('C3 bấm ↑ khi con lăn đang trôi → số hiện đúng số lưu', await lech(t), await so(t));
      const gatPhim = async (dy, phim) => { await t.locator('.bx-cot').first().focus(); await t.mouse.move(x, y); await t.mouse.down(); for (let i = 1; i <= 5; i++) { await t.mouse.move(x, y - (i * dy) / 5); await t.waitForTimeout(12); } await t.mouse.up(); await t.waitForTimeout(60); const hen = await so(t); await t.keyboard.press(phim); await t.waitForTimeout(1200); return [hen, await so(t), await lech(t)]; };
      const p1 = await gatPhim(-60, 'Shift'), p2 = (await gatPhim(200, 'Shift'), await gatPhim(200, 'Shift'), await gatPhim(200, 'ArrowDown'));
      k('C3b phím khác (Shift) không làm lệch; đang trôi tới 23 mà bấm ↓ → đứng đúng 23', p1[0] === p1[1] && p1[2] && p2[1].startsWith('23:') && p2[2], JSON.stringify([p1, p2]));
      await t.waitForTimeout(100); const s0 = await so(t); const top = (await t.locator('.bx').boundingBox()).y; await t.mouse.move(x, top + 1); await t.mouse.down(); await t.mouse.move(x, top - 2); await t.mouse.up(); await t.mouse.move(x, top + 30); await t.mouse.move(x, top + 80, { steps: 6 }); await t.waitForTimeout(500);
      k('C4 thả chuột ngoài khung rồi rê qua → giờ không đổi', (await so(t)) === s0, s0 + ' → ' + (await so(t)));
      await t.emulateMedia({ reducedMotion: 'reduce' }); await t.mouse.move(x, y); await t.mouse.down(); for (let i = 1; i <= 4; i++) await t.mouse.move(x, y + i * 18); await t.mouse.up(); await t.waitForTimeout(60);
      k('C5 máy tắt chuyển động: dừng ngay, không trôi', await lech(t), await so(t)); await ctx.close();
    }
  } finally { await b.close(); }
}
