#!/usr/bin/env node
// KH-ANH-MINH-HOA — dòng "Hình ảnh minh hoạ…" dưới ảnh món khi xem cỡ lớn (chủ quán 14.12 10:42).
// Phần 1 tĩnh (không trình duyệt). Phần 2 Chromium + Playwright (KHONG_TRINH_DUYET=1 → bỏ qua; không có Playwright → BỎ QUA, không tính hỏng).
// Chạy: NODE_PATH=$(npm root -g) node cong_cu/thu_KHANHMINHHOA.js → "n đạt · m hỏng".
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
const CHU = 'Hình ảnh minh hoạ, sản phẩm thật có thể khác với ảnh.';

console.log('Phần 1 — tĩnh');
const menu = docTho('src/noiDung/nd/menu.js');
k('A1 danh mục: mon.anhMinhHoa (Trang món, chữ mặc định đúng ý chủ quán) + hien.mon.anhMinhHoa (battat, mặc định bật) + mon.anhTo.dong',
  menu.includes(`cT('mon.anhMinhHoa', `) && menu.includes(`'${CHU}'`) && /\{ khoa: 'hien\.mon\.anhMinhHoa', man: 'Trang món', [^\n]*loai: 'battat', macDinh: true \}/.test(menu) && menu.includes(`cT('mon.anhTo.dong', `));
const xa = docTho('src/components/XemAnhMon.jsx');
k('A2 XemAnhMon: lớp phủ .vp.anh (✕, Esc, Back), dải dưới tên món + DongMinhHoa; ảnh lỗi → đóng',
  /className="vp anh show"/.test(xa) && /className="vp-x"[^\n]*mon\.anhTo\.dong/.test(xa) && /e\.key === 'Escape'/.test(xa) && /dungGiuBack\(true, dong\)/.test(xa) && /<DongMinhHoa lop="" \/>/.test(xa) && /onError=\{dong\}/.test(xa));
k('A2 DongMinhHoa đọc công tắc hien.mon.anhMinhHoa + chữ mon.anhMinhHoa qua nd() (sửa được ở /admin, có data-nd)',
  /ndHien\('hien\.mon\.anhMinhHoa'\) \? <small className=\{lop\} \{\.\.\.ndDau\('mon\.anhMinhHoa'\)\}>\{nd\('mon\.anhMinhHoa'\)\}<\/small> : null/.test(xa));
const tm = docTho('src/pages/TrangMon.jsx');
k('A3 Trang món: chỉ khi có ảnh POS dùng được (dungAnhMon) mới chạm xem to + dòng minh hoạ; nút ▶ video chặn chạm lan lên ảnh',
  /const \[anhTo\] = dungAnhMon\(mon\);/.test(tm) && /onClick=\{anhTo \? \(\) => datXemAnh\(true\) : undefined\}/.test(tm) && /\{anhTo && <DongMinhHoa \/>\}/.test(tm)
  && /className="v-play"[^\n]*e\.stopPropagation\(\)/.test(tm) && /\{xemAnh && anhTo && <XemAnhMon /.test(tm));
const mo = docTho('src/components/MonO.jsx');
k('A3 MonO: dungAnhMon dùng chung dungAnhPos + duongAnhMon (một chỗ nhớ ảnh lỗi)', /export function dungAnhMon\(mon\) \{ return dungAnhPos\(duongAnhMon\(mon, GOC_POS\)\); \}/.test(mo));
const vc = docTho('src/giaoDien/video.css'), mr = docTho('src/giaoDien/man_rong.css');
k('A4 CSS (luật KH-ANH-MINH-HOA-2, 16.12): mọi cỡ màn hiện ngay dưới ảnh, kiểu demo #mapNote (10.5px, --muted); không còn ẩn ở điện thoại',
  /\.detail-hero > \.anh-minh-hoa\{ position:absolute;[^}]*top:100%;[^}]*font-size:10\.5px; color:var\(--muted\); \}/.test(vc) && !/anh-minh-hoa\{ display:none/.test(vc) && !/anh-minh-hoa/.test(mr)
  && /font-size:10\.5px/.test(docTho('thiet_ke/app_kh_demo.html')));
k('A5 không áp cho thẻ hạng / gói nạp / quà / thẻ quà / topping: chỉ Trang món (và màn combo — KH-COMBO-1, chỉ dòng chữ) dùng XemAnhMon, DongMinhHoa',
  fs.readdirSync(path.join(GOC, 'src'), { recursive: true }).filter((f) => /\.jsx?$/.test(f) && /XemAnhMon|DongMinhHoa/.test(docTho(path.join('src', f)))).sort().join(',') === ['components/XemAnhMon.jsx', 'pages/Combo.jsx', 'pages/TrangMon.jsx'].join(','));

async function trinhDuyet(pw) {
  console.log('Phần 2 — Chromium');
  const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
  const { taoPos, ganVao, URL0, ANH_POS } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luuAnh = process.env.LUU_ANH_DIR;
  const ev = (t, f, x) => t.evaluate(f, x).catch(() => null);
  const ANH = ANH_POS('nhom-tra');
  async function may(ten, { rong = 390, tat = false } = {}, chay) {
    const pos = taoPos();
    pos.tinh.anhV43 = true;
    if (tat) { pos.nd.ban.push({ so_ban: 1, gia_tri: { 'hien.mon.anhMinhHoa': false }, ghi_chu: '', nguoi: 'linh', luc: '2026-12-14T10:42:00' }); pos.nd.dangChay = 1; }
    const goc = pos.traLoiKh;
    pos.traLoiKh = (pt, d, tv, th, au) => {
      const x = goc(pt, d, tv, th, au);
      if (pt === 'GET' && d === '/menu' && x.st === 200) x.o.data = x.o.data.map((m) => m.ma === 'TLB' ? { ...m, anh: ANH } : m.ma === 'THH' ? { ...m, anh: ANH_POS('khong-co') } : m);
      return x;
    };
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN', deviceScaleFactor: 2 });
    await ctx.clock.install({ time: new Date('2026-12-14T10:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript((nd) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', '2026-12-14');
      if (nd) localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 1, gia_tri: nd }));
    }, tat ? { 'hien.mon.anhMinhHoa': false } : null);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    try { await chay(t); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, J(loi));
    await ctx.close();
  }
  const moMon = async (t, slug) => {
    await t.goto(`${URL0}/mon/${slug}`); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {});
    await t.locator('#detail .detail-hero').waitFor(); await t.waitForTimeout(600);
  };
  const dong = (t) => ev(t, () => { const e = document.querySelector('#detail .detail-hero > .anh-minh-hoa'); if (!e) return null; const r = e.getBoundingClientRect(), h = e.parentElement.getBoundingClientRect(), cs = getComputedStyle(e); return { chu: e.innerText, nd: e.dataset.nd, hien: cs.display !== 'none' && r.height > 0, co: cs.fontSize, mau: cs.color === (() => { const x = document.createElement('i'); x.style.color = 'var(--muted)'; e.parentElement.appendChild(x); const c = getComputedStyle(x).color; x.remove(); return c; })(), duoiAnh: r.top >= h.bottom - 1, giua: Math.abs((r.left + r.right) / 2 - (h.left + h.right) / 2) < 3 }; });
  const lop = (t) => ev(t, () => { const v = document.querySelector('.vp.anh.show'); if (!v) return null; const i = v.querySelector('.vp-anh img'), s = v.querySelector('.vp-b small'), r = i.getBoundingClientRect(); return { src: i.getAttribute('src'), ten: v.querySelector('.vp-b b').innerText, chu: s ? s.innerText : null, nd: s && s.dataset.nd, vua: r.width <= innerWidth + 1 && r.height <= innerHeight, x: !!v.querySelector('.vp-x[data-nd="mon.anhTo.dong"]') }; });

  for (const rong of [390, 360, 430]) {
    await may(`B1 [${rong}]`, { rong }, async (t) => {
      await moMon(t, 'tra-luc-bao');
      const d = await dong(t);
      k(`B1 [${rong}] điện thoại (luật 16.12): dòng minh hoạ HIỆN ngay dưới ảnh, giữa; ảnh có con trỏ phóng to`, !!d && d.hien && d.duoiAnh && d.giua && d.nd === 'mon.anhMinhHoa'
        && await ev(t, () => document.querySelector('#detail .detail-hero').classList.contains('xem-to')), J(d));
      if (luuAnh && rong === 390) await t.screenshot({ path: path.join(luuAnh, `app_390_trang_mon.png`) });
      await t.locator('#detail .detail-hero').click({ position: { x: 40, y: 40 } }); await t.waitForTimeout(400);
      const l = await lop(t);
      k(`B1 [${rong}] chạm ảnh → ảnh to vừa màn + tên món + dòng "${CHU}" (data-nd) + nút ✕`, !!l && l.src === ANH && l.ten === 'Trà Lục Bảo' && l.chu === CHU && l.nd === 'mon.anhMinhHoa' && l.vua && l.x, J(l));
      if (luuAnh && rong === 390) await t.screenshot({ path: path.join(luuAnh, `app_390_xem_anh_to.png`) });
      await t.locator('.vp.anh .vp-x').click(); await t.waitForTimeout(250);
      k(`B1 [${rong}] ✕ đóng, vẫn ở Trang món`, !(await lop(t)) && /\/mon\/tra-luc-bao$/.test(t.url()), t.url());
      await t.locator('#detail .detail-hero').click({ position: { x: 40, y: 40 } }); await t.waitForTimeout(300);
      await t.keyboard.press('Escape'); await t.waitForTimeout(250);
      k(`B1 [${rong}] Esc đóng`, !(await lop(t)));
      await t.locator('#detail .detail-hero').click({ position: { x: 40, y: 40 } }); await t.waitForTimeout(300);
      await t.goBack(); await t.waitForTimeout(400);
      k(`B1 [${rong}] Back của máy đóng ảnh to, ở lại Trang món`, !(await lop(t)) && /\/mon\/tra-luc-bao$/.test(t.url()), t.url());
    });
  }
  await may('B2 [1280]', { rong: 1280 }, async (t) => {
    await moMon(t, 'tra-luc-bao');
    const d = await dong(t);
    k('B2 [1280] máy tính: dòng minh hoạ hiện NGAY DƯỚI ảnh, giữa, 10.5px, màu var(--muted) của App', !!d && d.hien && d.duoiAnh && d.giua && d.co === '10.5px' && d.mau && d.chu === CHU, J(d));
    if (luuAnh) await t.screenshot({ path: path.join(luuAnh, 'app_1280_trang_mon.png') });
    await t.locator('#detail .detail-hero').click({ position: { x: 60, y: 60 } }); await t.waitForTimeout(400);
    const l = await lop(t);
    k('B2 [1280] chạm ảnh → ảnh to + dòng minh hoạ', !!l && l.chu === CHU && l.vua, J(l));
    if (luuAnh) await t.screenshot({ path: path.join(luuAnh, 'app_1280_xem_anh_to.png') });
  });
  await may('B3 [390] món không ảnh / ảnh lỗi', {}, async (t) => {
    await moMon(t, 'tra-pho-nhi-tao-do');
    k('B3 món chưa có ảnh POS (biểu tượng): không dòng minh hoạ, không chạm xem to', !(await dong(t)) && !(await ev(t, () => document.querySelector('#detail .detail-hero').classList.contains('xem-to'))));
    await t.locator('#detail .detail-hero').click({ position: { x: 40, y: 40 } }); await t.waitForTimeout(300);
    k('B3 chạm biểu tượng không mở gì', !(await lop(t)));
    await moMon(t, 'tau-hu-gung'); await t.waitForTimeout(600);
    k('B3 ảnh POS lỗi (404) → về biểu tượng, bỏ dòng minh hoạ + chạm xem to', !(await dong(t)) && !(await ev(t, () => document.querySelector('#detail .detail-hero').classList.contains('xem-to'))));
  });
  await may('B4 [1280] công tắc tắt', { rong: 1280, tat: true }, async (t) => {
    await moMon(t, 'tra-luc-bao');
    k('B4 /admin tắt hien.mon.anhMinhHoa → không dòng dưới ảnh', !(await dong(t)));
    await t.locator('#detail .detail-hero').click({ position: { x: 60, y: 60 } }); await t.waitForTimeout(400);
    const l = await lop(t);
    k('B4 vẫn chạm xem ảnh to, chỉ không có dòng minh hoạ', !!l && l.chu === null && l.ten === 'Trà Lục Bảo', J(l));
  });
  await trinh.close();
}

(async () => {
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('Phần 2 — BỎ QUA (KHONG_TRINH_DUYET=1)');
  else {
    let pw = null; try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('Phần 2 — BỎ QUA (không có Playwright)');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
