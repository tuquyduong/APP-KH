#!/usr/bin/env node
// THỬ KH-THE-ANH-1 (chủ quán 08.12): ảnh thẻ hạng của POS là thẻ HOÀN CHỈNH → thẻ lớn chỉ hiện ảnh + khung −% (kiểu theo hạng:
// Vàng viên nâu đậm chữ vàng kem · Kim Cương viên trắng ánh xanh chữ xanh đậm · hạng khác nền mờ chữ trắng); App không ghi chữ nào khác lên ảnh.
// Menu › Thẻ thành viên: hạng bán được trước, hạng CHỈ CẤP có giảm xếp cuối + nhãn "Thẻ khách hàng đặc biệt · Không bán".
// Phần 1 (luôn chạy): hàm thuần, nguồn, CSS, danh mục. Phần 2 (Chromium, POS giả viec/KH-THU-TONG-1/pos_gia.js): 360 · 390 · 430.
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng). LUU_ANH_DIR=… → chụp Menu › Thẻ thành viên.
// Chạy: node cong_cu/thu_KHTHEANH1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
const tong = () => { console.log(`\n${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); };

let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }
const NHAN = 'Thẻ khách hàng đặc biệt · Không bán';

(async () => {
  console.log('Phần 1 — hàm thuần, nguồn, CSS, danh mục');
  const H = await nap('src/giaHang.js');
  const ND = await nap('src/noiDung/nd.js');
  const DM = await nap('src/noiDung/nd/index.js');
  const HANG = [
    { id: 1, ten: 'Thường', phan_tram: 0, chi_cap: false, goi: [{ so_thang: 1, gia: 1000 }] },
    { id: 3, ten: 'Kim Cương', phan_tram: 10, chi_cap: true, goi: [] },
    { id: 2, ten: 'Vàng', phan_tram: 4, chi_cap: false, goi: [{ so_thang: 1, gia: 100000 }] },
    { id: 4, ten: 'VIP 0%', phan_tram: 0, chi_cap: true, goi: [] },
    { id: 5, ten: 'Bạc', phan_tram: 2, chi_cap: false, goi: [] },
  ];
  k('A1 hangMenuThe: hạng bán được trước (Vàng), hạng chỉ cấp có giảm cuối (Kim Cương); bỏ 0% và hạng không gói không chỉ cấp',
    J((H.hangMenuThe ? H.hangMenuThe(HANG) : []).map((h) => h.id)) === J([2, 3]), H.loiNap || J((H.hangMenuThe ? H.hangMenuThe(HANG) : []).map((h) => h.id)));
  k('A1 hangMenuThe: không phải mảng → [] (POS chưa trả)', H.hangMenuThe && J(H.hangMenuThe(null)) === '[]' && J(H.hangMenuThe({})) === '[]');

  const thv = boCT(docTho('src/components/TheHoiVien.jsx'));
  const dongAnh = (thv.match(/if \(anh\) return[^\n]*/) || [''])[0];
  k('A2 TheHoiVien.jsx: có ảnh POS → thẻ lớn chỉ {ảnh}{khung %}, lớp co-anh chi-anh; không thv-than / thv-van / logo / tên hạng trên ảnh',
    /chi-anh/.test(dongAnh) && /\{nen\}\{giam\}<\/div>/.test(dongAnh) && !/thv-than|thv-van|thv-ten|home\.logo/.test(dongAnh), dongAnh);
  k('A2 khung % dùng chung mục the.thv.giam (sửa được chữ ở /admin), số % lấy từ POS (hang.phan_tram)', /const giam = coGiam && <span className="thv-giam" \{\.\.\.ndDau\('the\.thv\.giam'\)\}>\{nd\('the\.thv\.giam', \{ phanTram: hang\.phan_tram \}\)\}/.test(thv));
  k('A2 ban.khongBan: thẻ tự vẽ bỏ "Giá thẻ / Từ …" (chỉ còn Xem chi tiết); câu đọc riêng menu.the.ariaKhongBan', /!ban\.khongBan && <>/.test(thv) && /ban\.khongBan \? 'menu\.the\.ariaKhongBan'/.test(thv));
  const menu = boCT(docTho('src/pages/Menu.jsx'));
  k('A3 Menu.jsx: danh sách thẻ = hangMenuThe; hạng chi_cap → ban { khongBan } + <Chu k="menu.the.khongBan"> dưới thẻ',
    /hangMenuThe\(dsHang\)/.test(menu) && /h\.chi_cap === true\) return <div key=\{h\.id\}><TheHoiVienChung hang=\{h\} co="lon" ban=\{\{ khongBan: true, mo \}\} \/><Chu k="menu\.the\.khongBan"/.test(menu));

  const anhPos = docTho('src/giaoDien/anh_pos.css').replace(/\s/g, '');
  const theCss = docTho('src/giaoDien/the_hoi_vien.css').replace(/\s/g, '');
  k('A4 anh_pos.css: khung % trên ảnh đặt tuyệt đối góc phải trên, chỉ hình học (không màu — K9)',
    /\.thv\.chi-anh\.thv-giam\{position:absolute;top:6cqw;right:6\.4cqw;z-index:2;/.test(anhPos) && !/#[0-9a-f]{3,8}\b|rgba?\(/i.test(docTho('src/giaoDien/anh_pos.css').replace(/\/\*[\s\S]*?\*\//g, '')));
  k('A4 the_hoi_vien.css: Vàng #3F2412 / chữ #F8E9BD; Kim Cương #EEF1F7 / chữ #1F2E52; hạng khác giữ nền mờ chữ trắng (.thv.hong .thv-giam)',
    /\.thv\.vang\.chi-anh\.thv-giam\{background:#3F2412;color:#F8E9BD;/.test(theCss) && /\.thv\.kc\.chi-anh\.thv-giam\{background:#EEF1F7;color:#1F2E52;/.test(theCss) && /\.thv\.hong\.thv-giam\{background:rgba\(255,255,255,\.18\)\}/.test(theCss));

  const muc = (k2) => (DM.DANH_MUC || []).find((m) => m.khoa === k2) || {};
  k(`A5 danh mục: menu.the.khongBan = "${NHAN}" (sửa được ở /admin), cùng nhóm màn với menu.the.ten`,
    muc('menu.the.khongBan').macDinh === NHAN && muc('menu.the.khongBan').man === muc('menu.the.ten').man && muc('menu.the.khongBan').loai === 'chu', J(muc('menu.the.khongBan')));
  k('A5 danh mục: menu.the.ariaKhongBan có {hang} {phanTram}; kiemDanhMuc toàn danh mục không lỗi',
    /\{hang\}/.test(muc('menu.the.ariaKhongBan').macDinh || '') && /\{phanTram\}/.test(muc('menu.the.ariaKhongBan').macDinh || '') && ND.kiemDanhMuc && ND.kiemDanhMuc(DM.DANH_MUC).length === 0);

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  return tong();
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0, ANH_V43 } = PG;
  ANH_V43.hang[3] = 'the-vang'; // Kim cương (chỉ cấp) cũng có ảnh POS — chỉ trong tiến trình bài này
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(60); } return false; };
  const ev = (t, f, a) => t.evaluate(f, a).catch(() => null);
  const luu = process.env.LUU_ANH_DIR;
  async function may(ten, { rong = 390, anh = true } = {}, chay) {
    const pos = taoPos();
    pos.tinh.anhV43 = anh;
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript(() => { if (sessionStorage.getItem('da_gieo')) return; sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loiTrang = [];
    t.on('pageerror', (e) => loiTrang.push(e.message));
    const mo = async (d) => { await t.goto(URL0 + d); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {}); };
    try { await chay({ t, mo }); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loiTrang.length === 0, loiTrang[0]);
    await ctx.close();
  }
  const docThe = (t) => ev(t, () => [...document.querySelectorAll('.screen.active .the-luoi .thv')].map((x) => {
    const g = x.querySelector('.thv-giam'), rg = g && g.getBoundingClientRect(), R = x.getBoundingClientRect(), cs = g && getComputedStyle(g);
    const sau = x.parentElement && x.parentElement.classList.contains('the-luoi') ? null : x.nextElementSibling;
    return { doc: x.getAttribute('aria-label'), lop: x.className, chuApp: !!x.querySelector('.thv-than, .thv-van, .thv-ten'), anh: !!x.querySelector('img.thv-anh'), chu: x.innerText.trim(),
      giam: g && g.innerText, nen: cs && cs.backgroundColor, mau: cs && cs.color, gocPhai: !!rg && rg.right <= R.right && rg.top >= R.top && rg.left > R.left + R.width / 2 && rg.bottom < R.top + R.height / 2,
      nhan: sau && sau.classList.contains('the-khong-ban') ? sau.innerText.trim() : null };
  }));
  for (const rong of [360, 390, 430]) {
    await may(`ảnh POS ${rong}`, { rong }, async ({ t, mo }) => {
      await mo('/menu/the-thanh-vien');
      await doi(t, async () => (await t.locator('.screen.active .the-luoi .thv.chi-anh').count()) === 3);
      await t.waitForTimeout(400);
      const ds = (await docThe(t)) || [];
      const [bac, vang, kc] = ds;
      k(`B1 [${rong}] Menu › Thẻ thành viên: 3 thẻ theo thứ tự Bạc · Vàng · Kim cương (chỉ cấp cuối)`, ds.length === 3 && /Bạc/.test(bac.doc) && /Vàng/.test(vang.doc) && /Kim cương/.test(kc.doc), J(ds.map((x) => x.doc)));
      k(`B2 [${rong}] mọi thẻ chỉ ảnh + khung %: lớp chi-anh, có ảnh, không chữ App nào khác (chữ trên thẻ chỉ là "−N%")`, ds.every((x) => /chi-anh/.test(x.lop) && x.anh && !x.chuApp && x.chu === x.giam), J(ds.map((x) => [x.chu, x.chuApp])));
      k(`B3 [${rong}] số % theo POS: −5% · −10% · −15%`, ds.map((x) => x.giam).join(' ') === '−5% −10% −15%', J(ds.map((x) => x.giam)));
      k(`B4 [${rong}] kiểu khung: Bạc nền mờ chữ trắng · Vàng nâu đậm chữ vàng kem · Kim cương trắng ánh xanh chữ xanh đậm`,
        bac.nen === 'rgba(255, 255, 255, 0.18)' && bac.mau === 'rgb(255, 255, 255)' && vang.nen === 'rgb(63, 36, 18)' && vang.mau === 'rgb(248, 233, 189)' && kc.nen === 'rgb(238, 241, 247)' && kc.mau === 'rgb(31, 46, 82)',
        J(ds.map((x) => [x.nen, x.mau])));
      k(`B5 [${rong}] khung % nằm trong thẻ, góc phải trên`, ds.every((x) => x.gocPhai), J(ds.map((x) => x.gocPhai)));
      k(`B6 [${rong}] dưới thẻ Kim cương có nhãn "${NHAN}"; thẻ bán được không có nhãn`, kc.nhan === NHAN && !bac.nhan && !vang.nhan, J(ds.map((x) => x.nhan)));
      k(`B7 [${rong}] không tràn ngang`, await ev(t, () => document.documentElement.scrollWidth <= window.innerWidth) === true);
      if (luu) { fs.mkdirSync(luu, { recursive: true }); await t.screenshot({ path: path.join(luu, `menu_the_${rong}.png`), fullPage: false }); }
      await t.locator('.screen.active .the-luoi .thv.kc').click();
      k(`B8 [${rong}] bấm thẻ Kim cương → màn hạng /uudai/hang?h=3`, await doi(t, async () => /\/uudai\/hang\?h=3$/.test(t.url())), t.url());
    });
  }
  await may('không ảnh 390', { anh: false }, async ({ t, mo }) => {
    await mo('/menu/the-thanh-vien');
    await doi(t, async () => (await t.locator('.screen.active .the-luoi .thv').count()) === 3);
    const ds = (await docThe(t)) || [];
    const kc = ds[2] || {};
    k('C1 POS chưa có ảnh: thẻ App tự vẽ như cũ (không chi-anh, có chữ App); Kim cương cuối, không dòng "Giá thẻ / Từ", có nhãn dưới thẻ',
      ds.length === 3 && ds.every((x) => !/chi-anh/.test(x.lop) && x.chuApp) && /Kim cương/.test(kc.doc) && !/Giá thẻ|Từ /.test(kc.chu) && /Xem chi tiết/.test(kc.chu) && kc.nhan === NHAN, J(ds.map((x) => [x.doc, x.chu, x.nhan])));
    k('C1 thẻ bán được vẫn có "Giá thẻ / Từ …"', /Từ 150\.000đ/.test((ds[0] || {}).chu || ''), (ds[0] || {}).chu);
    if (luu) await t.screenshot({ path: path.join(luu, 'menu_the_khong_anh_390.png'), fullPage: false });
  });
  await trinh.close();
}
