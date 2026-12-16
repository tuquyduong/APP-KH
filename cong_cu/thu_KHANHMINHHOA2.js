#!/usr/bin/env node
// KH-ANH-MINH-HOA-2 — điện thoại cũng hiện dòng "Hình ảnh minh hoạ…" ngay dưới ảnh món (chủ quán 16.12 13:45).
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
const J = (x) => JSON.stringify(x);

console.log('Phần 1 — tĩnh');
const vc = docTho('src/giaoDien/video.css'), tm = docTho('src/pages/TrangMon.jsx'), menu = docTho('src/noiDung/nd/menu.js');
k('A1 CSS chung (mọi cỡ màn): dòng minh hoạ tuyệt đối ngay dưới khung ảnh, 10.5px, --muted; không còn display:none ở điện thoại',
  /\.detail-hero > \.anh-minh-hoa\{ position:absolute; left:0; right:0; top:100%; margin-top:6px; text-align:center; font-size:10\.5px; color:var\(--muted\); \}/.test(vc) && !/anh-minh-hoa\{ display:none/.test(vc));
k('A2 khung ảnh chừa chỗ khi có dòng (co-minh-hoa → margin-bottom 30px), chỉ khi có ảnh POS + công tắc bật',
  /\.detail-hero\.co-minh-hoa\{ margin-bottom:30px; \}/.test(vc) && /\$\{anhTo && ndHien\('hien\.mon\.anhMinhHoa'\) \? ' co-minh-hoa' : ''\}/.test(tm));
k('A3 mô tả /admin mon.anhMinhHoa: "ngay dưới ảnh món (mọi cỡ màn)"', /cT\('mon\.anhMinhHoa', 'Trang món: dòng chữ nhỏ ngay dưới ảnh món \(mọi cỡ màn\)/.test(menu));
k('A4 sổ quyết định có dòng 16.12 13:45 (điện thoại cũng hiện)', /\*\*13:45 — [^\n]*điện thoại/.test(docTho('thiet_ke/QUYET_DINH_APPKH.md')));

async function trinhDuyet(pw) {
  console.log('Phần 2 — Chromium');
  const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
  const { taoPos, ganVao, URL0, ANH_POS } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luuAnh = process.env.LUU_ANH_DIR;
  const ev = (t, f, x) => t.evaluate(f, x).catch(() => null);
  for (const [rong, tat] of [[390, false], [360, false], [430, false], [390, true]]) {
    const ten = `[${rong}${tat ? ' tắt' : ''}]`;
    const pos = taoPos(); pos.tinh.anhV43 = true;
    const goc = pos.traLoiKh;
    pos.traLoiKh = (pt, d, tv, th, au) => { const x = goc(pt, d, tv, th, au);
      if (pt === 'GET' && d === '/menu' && x.st === 200) x.o.data = x.o.data.map((m) => m.ma === 'TLB' ? { ...m, anh: ANH_POS('nhom-tra') } : m); return x; };
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.addInitScript((nd) => { if (sessionStorage.getItem('g')) return; sessionStorage.setItem('g', '1'); localStorage.setItem('kh_ngay_man_dau', '2026-12-16');
      if (nd) localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 1, gia_tri: nd })); }, tat ? { 'hien.mon.anhMinhHoa': false } : null);
    if (tat) { pos.nd.ban.push({ so_ban: 1, gia_tri: { 'hien.mon.anhMinhHoa': false }, ghi_chu: '', nguoi: 'linh', luc: '2026-12-16T13:45:00' }); pos.nd.dangChay = 1; }
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    try {
      await t.goto(`${URL0}/mon/tra-luc-bao`); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {});
      await t.locator('#detail .detail-hero').waitFor(); await t.waitForTimeout(700);
      const d = await ev(t, () => { const h = document.querySelector('#detail .detail-hero'), e = h.querySelector('.anh-minh-hoa'), sau = h.nextElementSibling;
        const rh = h.getBoundingClientRect(), rs = sau.getBoundingClientRect(), cs = getComputedStyle(h);
        if (!e) return { co: false, le: cs.marginBottom, sauCach: rs.top - rh.bottom };
        const r = e.getBoundingClientRect(), ce = getComputedStyle(e);
        return { co: true, hien: ce.display !== 'none' && r.height > 0, duoiAnh: r.top >= rh.bottom - 1, khongDe: r.bottom <= rs.top + 0.5, motDong: r.height < 20, giua: Math.abs((r.left + r.right) / 2 - (rh.left + rh.right) / 2) < 3, co_: ce.fontSize, le: cs.marginBottom }; });
      if (!tat) {
        k(`B1 ${ten} dòng minh hoạ hiện ngay dưới ảnh, giữa, 10.5px, một dòng, không đè chip nhóm`, !!d && d.co && d.hien && d.duoiAnh && d.khongDe && d.motDong && d.giua && d.co_ === '10.5px' && d.le === '30px', J(d));
        if (luuAnh && rong === 390) await t.screenshot({ path: path.join(luuAnh, 'app_390_trang_mon.png') });
      } else {
        k(`B2 ${ten} /admin tắt → không dòng, khung ảnh về lề cũ 16px`, !!d && !d.co && d.le === '16px', J(d));
      }
    } catch (e) { k(`${ten} chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`${ten} trang không báo lỗi JS`, loi.length === 0, J(loi));
    await ctx.close();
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
