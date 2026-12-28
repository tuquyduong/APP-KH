#!/usr/bin/env node
// THỬ KH-DAUMAN-1 — trình bày thống nhất ở mọi màn (chủ quán 28.12: tên màn "Điều kiện giao dịch chung", "Chính sách riêng tư" bị đẩy sang phải).
// Phần 1 (luôn chạy): mã. Phần 2: đi mọi màn trong Chromium ở cỡ Android 360, iPhone 390, màn to 1280 và ĐO. Chạy: node cong_cu/thu_KHDAUMAN1.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); } };
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const moiTep = (d) => fs.readdirSync(path.join(GOC, d), { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? moiTep(`${d}/${x.name}`) : [`${d}/${x.name}`]));

const MAN = doc('src/components/Man.jsx');
k('A1 thanh đầu màn con chỉ có MỘT kiểu: tên màn sát nút quay lại', /className="topbar trai"/.test(MAN) && !moiTep('src').filter((f) => f.endsWith('.jsx')).some((f) => /canTrai/.test(doc(f))));
const CSS = moiTep('src/giaoDien').filter((f) => f.endsWith('.css')).map(doc).join('\n');
k('A2 nút viền căn giữa ở mọi màn, không màn nào đặt lệch trái riêng', /\.ghost-btn\{ text-align:center; \}/.test(CSS) && !/\.ghost-btn[^{}]*\{[^}]*text-align:left/.test(CSS));
k('A3 số tiền ở bảng so sánh hạng không tách khỏi chữ "đ"', /\.ss-tien\{[^}]*white-space:nowrap/.test(CSS) && (doc('src/pages/HangThanhVien.jsx').match(/ss-tien/g) || []).length === 2);

const DUONG = ['/uudai/hang', '/thanhtoan', '/uudai/vi', '/uudai/vi/nap?goi=1', '/uudai/thequa', '/uudai/thequa/mua?menh=1', '/nhanqua', '/uudai/doi-qua', '/uudai/qua', '/uudai/qua/1', '/taikhoan/moiban', '/taikhoan/thongtin', '/taikhoan/matkhau',
  '/taikhoan/donhang', '/taikhoan/donhang/x', '/don/x', '/taikhoan/xoa', '/chinh-sach-rieng-tu', '/xoa-tai-khoan', '/dieu-kien-giao-dich', '/ve-tu-quy-duong', '/thongbao', '/taikhoan/hotro', '/mathanhvien', '/nhapma', '/tracnghiem',
  '/kehoach', '/kehoach/theomua', '/kehoach/ngayle', '/kehoach/saptoi', '/kehoach/vankhan', '/kehoach/xeco', '/kehoach/uongthuoc', '/kehoach/chuky', '/mon/khong-co-mon-nay'];
(async () => {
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
  try {
    for (const rong of [320, 360, 390, 1280]) {
      const pos = taoPos(); pos.tinh.hopTin = true;
      const ctx = await b.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
      await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
      await ctx.addInitScript((tok) => { localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); localStorage.setItem('kh_token', tok); }, pos.capToken('0909123456'));
      await ganVao(ctx, pos);
      const t = await ctx.newPage(); t.setDefaultTimeout(5000);
      const mo = async (d) => { await t.goto(URL0 + d); await t.locator('.screen.active').first().waitFor().catch(() => {}); await t.waitForTimeout(450); const x = t.locator('.sheet.show').getByText('Để sau', { exact: true }); if (await x.count()) await x.first().click().catch(() => {}); };
      const lech = [], nutLech = [], ngang = []; let soTen = 0, soNut = 0;
      for (const d of DUONG) {
        await mo(d);
        const r = await t.evaluate(() => {
          const s = document.querySelector('.screen.active'), khung = (e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
          const h = s.querySelector('.topbar h1'), n = s.querySelector('.topbar .back-btn');
          return { cach: h && n ? Math.round(khung(h).left - n.getBoundingClientRect().right) : null,
            nut: [...s.querySelectorAll('.ghost-btn')].filter((e) => e.offsetWidth && !e.querySelector('svg')).map((e) => { const a = e.getBoundingClientRect(), c = khung(e); return Math.round(Math.abs((a.left + a.right) / 2 - (c.left + c.right) / 2)); }),
            ngang: document.documentElement.scrollWidth > innerWidth || s.scrollWidth > s.clientWidth + 1 };
        });
        if (r.cach !== null) { soTen++; if (r.cach < 4 || r.cach > 16) lech.push(`${d}: ${r.cach}px`); }
        soNut += r.nut.length; if (r.nut.some((x) => x > 2)) nutLech.push(`${d}: ${r.nut}`);
        if (r.ngang) ngang.push(d);
      }
      k(`B1 [${rong}] tên màn sát nút quay lại (4–16 px) ở mọi màn có nút quay lại`, soTen >= 33 && !lech.length, `${soTen} màn · ${lech.join(' | ')}`);
      k(`B2 [${rong}] nút viền: chữ nằm giữa nút`, soNut >= 2 && !nutLech.length, `${soNut} nút · ${nutLech.join(' | ')}`);
      k(`B3 [${rong}] không màn nào bị trượt ngang`, !ngang.length, ngang.join(' | '));
      await mo('/uudai/hang');
      const ss = await t.evaluate(() => [...document.querySelectorAll('.ss-cot .ss-gia, .ss-cot .ss-loi')].filter((e) => /\d+đ$/.test(e.textContent)).map((e) => { const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(), c = e.closest('.ss-cot').getBoundingClientRect(); return { chu: e.textContent, dong: new Set([...g.getClientRects()].map((x) => Math.round(x.top))).size, trong: q.left >= c.left - 0.5 && q.right <= c.right + 0.5 }; }));
      k(`B4 [${rong}] bảng so sánh hạng: mỗi số tiền gọn một dòng, nằm trong cột`, ss.length >= 4 && ss.every((x) => x.dong === 1 && x.trong), JSON.stringify(ss));
      { // giá thẻ hàng triệu
        const t3 = await ctx.newPage(); await t3.addInitScript(() => { const f = window.fetch; window.fetch = async (...a) => { const r = await f(...a); return String(a[0]).endsWith('/api/kh/hang') ? new Response((await r.text()).replace(/450000/g, '12500000'), { status: r.status, headers: r.headers }) : r; }; });
        await t3.goto(URL0 + '/uudai/hang'); await t3.locator('.ss-cot .ss-gia').first().waitFor(); await t3.waitForTimeout(400);
        const tr = await t3.evaluate(() => [...document.querySelectorAll('.ss-cot .ss-tien')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(), c = e.closest('.ss-cot').getBoundingClientRect(); return [e.textContent, Math.round(q.right - c.right), document.documentElement.scrollWidth <= innerWidth]; }));
        k(`B8 [${rong}] giá thẻ hàng triệu vẫn nằm trong cột, trang không trượt ngang`, tr.some((x) => x[0] === '12.500.000đ') && tr.every((x) => x[1] <= 0 && x[2]), JSON.stringify(tr)); await t3.close(); }
      const gay = await t.evaluate(() => [...document.querySelectorAll('.ss-cot .ss-ten, .ss-cot .ss-gia, .ss-cot .ss-phu')].filter((e) => { const g = document.createRange(); g.selectNodeContents(e); const dong = new Set([...g.getClientRects()].map((x) => Math.round(x.top))).size, o = g.getBoundingClientRect(), c = e.closest('.ss-cot').getBoundingClientRect(); return dong > e.textContent.replace(/^\/ /, '').trim().split(/\s+/).length || o.right > c.right + 0.5; }).map((e) => e.textContent));
      k(`B7 [${rong}] bảng so sánh hạng: không chữ nào gãy giữa chừng hay tràn cột`, !gay.length, gay.join(' | '));
      await mo('/kehoach');
      k(`B5 [${rong}] ô tiện ích ở Kế hoạch: dòng nhỏ hiện đủ chữ, không "…"`, await t.evaluate(() => { const ds = [...document.querySelectorAll('.tl small')]; return ds.length >= 5 && ds.every((e) => e.scrollWidth <= e.clientWidth + 1 && getComputedStyle(e).textOverflow !== 'ellipsis'); }));
      const khe = (a, c) => t.evaluate(([x, y]) => { const p = document.querySelector(x), q = document.querySelector(y); return p && q ? Math.round(q.getBoundingClientRect().top - p.getBoundingClientRect().bottom) : null; }, [a, c]);
      const k1 = await khe('.up-strip', '.cal-card'); await mo('/uudai/qua'); const k2 = await khe('#quatoi .dq-nhac', '#quatoi .empty-note'); await mo('/kehoach/chuky');
      const giua = await t.evaluate(() => { const o = document.querySelector('.cyc-off'), a = o.getBoundingClientRect(), c = o.firstElementChild.getBoundingClientRect(); return Math.round(Math.abs((a.left + a.right) / 2 - (c.left + c.right) / 2)); });
      k(`B9 [${rong}] khối cách khối ≥ 8 px (Sắp tới – lịch, ô nhắc – Quà đã đổi); hình Chu kỳ ở giữa`, k1 >= 8 && k2 >= 8 && giua <= 2, [k1, k2, giua].join(' · '));
      const vl = await b.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' }); await vl.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await vl.clock.resume();
      await vl.addInitScript(() => localStorage.setItem('kh_ngay_man_dau', '2026-12-09')); await ganVao(vl, taoPos()); const t4 = await vl.newPage(); await t4.goto(URL0 + '/uudai'); await t4.locator('.ud-bang .o-ten').first().waitFor();
      const gayTen = await t4.evaluate(() => [...document.querySelectorAll('.ud-bang .o-ten b, .ud-bang .o-ten')].map((o) => [...o.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => { const g = document.createRange(); g.selectNodeContents(n); return [n.textContent.trim(), new Set([...g.getClientRects()].map((x) => Math.round(x.top))).size, g.getBoundingClientRect().right - (o.closest('.o') || o).getBoundingClientRect().right]; })).flat().filter(([c, d, r]) => d > c.split(/\s+/).length || r > 1));
      k(`B10 [${rong}] Ưu đãi khi chưa đăng nhập: tên thẻ không gãy giữa chữ, không tràn ô`, !gayTen.length, JSON.stringify(gayTen)); await vl.close();
      await ctx.close();
    }
    // màn Theo dõi đơn thật (đặt đơn rồi trả): các thẻ không dính nhau
    const pos = taoPos(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript((tok) => { localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); localStorage.setItem('kh_token', tok); }, pos.capToken('0909123456')); await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(5000);
    const bo = t.locator('.sheet.show').getByText('Để sau', { exact: true });
    await t.goto(URL0 + '/trangchu'); await bo.first().click().catch(() => {}); await t.goto(URL0 + '/mon/tra-luc-bao'); await t.locator('.detail-addcart').click(); await t.waitForTimeout(500); await t.goto(URL0 + '/thanhtoan'); await t.waitForTimeout(1200);
    await t.locator('.nut-dat').click(); await t.locator('#tracking .the-tong').first().waitFor();
    const ho = await t.evaluate(() => { const e = [...document.querySelectorAll('#tracking .trong-man > *')].filter((x) => x.offsetHeight), the = (x) => /\bcard\b|cart-item|order-card/.test(x.className); return e.slice(1).map((x, i) => [e[i], x]).filter(([a, c]) => the(c) && (the(a) || a.classList.contains('qr-chu'))).map(([a, c]) => Math.round(c.getBoundingClientRect().top - a.getBoundingClientRect().bottom)); });
    k('B6 Theo dõi đơn: các thẻ cách nhau ít nhất 8 px', ho.length >= 3 && ho.every((x) => x >= 8), JSON.stringify(ho)); await ctx.close();
 // giao tận nơi: ô Lưu ý giao hàng và nút "Xem thẻ đã mua" không dính khối bên cạnh — đo bằng luật CSS đang áp
    { const c2 = await b.newContext({ viewport: { width: 390, height: 844 } }); await ganVao(c2, taoPos()); const t5 = await c2.newPage(); await t5.goto(URL0 + '/chinh-sach-rieng-tu'); await t5.waitForTimeout(500);
      const m = await t5.evaluate(() => { const d = document.createElement('div'); d.innerHTML = '<div class="card">a</div><div class="card gh-luu-y">b</div><button class="checkout-btn giua">c</button><div class="sec-head" style="margin-top:0"><h2>d</h2></div>'; document.querySelector('.screen.active .trong-man').append(d); const r = [...d.children].map((e) => e.getBoundingClientRect()); return [r[1].top - r[0].bottom, r[3].top - r[2].bottom].map(Math.round); });
      k('B11 ô Lưu ý giao hàng, mục dưới nút lớn: cách ≥ 8 px', m.every((x) => x >= 8), m.join(' · ')); await c2.close(); }
  } finally { await b.close(); }
}
