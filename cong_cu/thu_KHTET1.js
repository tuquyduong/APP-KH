#!/usr/bin/env node
// THỬ KH-TET-1 — áo Tết: tự bật 23 tháng Chạp → mùng 10 (âm lịch, giờ POS), "bật ngay" ở /admin, 9 chỗ khoác áo mỗi chỗ một công tắc, ảnh / chữ sửa được.
// Phần 1: hàm thuần + đọc nguồn · Phần 2: App thật trong Chromium (POS giả).
// Chạy: node cong_cu/thu_KHTET1.js → dòng cuối "n đạt · m hỏng". KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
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
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);

(async () => {
  console.log('Phần 1 — hàm thuần + đọc nguồn');
  const D = await nap('src/dipLe.js').catch(() => null);
  k('A1 dipLe.js có (trongTet, namTet, dipDangBat, CHO_TET)', !!D && typeof D.trongTet === 'function' && typeof D.dipDangBat === 'function');
  if (D) {
    k('A1 Tết Đinh Mùi: 30/01/2027 (23 Chạp) → 15/02/2027 (mùng 10) bật; 29/01 và 16/02 tắt', D.trongTet('2027-01-30') && D.trongTet('2027-02-06T08:00:00') && D.trongTet('2027-02-15 23:59:00') && !D.trongTet('2027-01-29') && !D.trongTet('2027-02-16'));
    k('A1 Tết Mậu Thân 2028: 19/01 → 04/02 bật; 18/01, 05/02 tắt', D.trongTet('2028-01-19') && D.trongTet('2028-02-04') && !D.trongTet('2028-01-18') && !D.trongTet('2028-02-05'));
    k('A1 tên năm: trong Tết 2027 → "Đinh Mùi"; xem trước tháng 11 âm 2026 → Tết sắp tới "Đinh Mùi"; ngày hỏng → ""', D.namTet('2027-02-06') === 'Đinh Mùi' && D.namTet('2027-01-31') === 'Đinh Mùi' && D.namTet('2026-12-25') === 'Đinh Mùi' && D.namTet('abc') === '');
    k('A2 dipDangBat: theo lịch trong Tết → tet; ngoài Tết → null; tắt theo lịch → null; bật ngay → tet ngoài lịch', D.dipDangBat('2027-02-06') === 'tet' && D.dipDangBat('2026-12-25') === null
      && D.dipDangBat('2027-02-06', { theoLich: false }) === null && D.dipDangBat('2026-12-25', { batNgay: true }) === 'tet' && D.dipDangBat('', {}) === null);
    k('A3 đủ 9 chỗ khoác áo (chủ quán 24.12 giữ cả 9)', JSON.stringify(D.CHO_TET) === JSON.stringify(['manMo', 'goc', 'chao', 'banner', 'the', 'nen', 'roi', 'tab', 'nut']));
  }
  const DM = await nap('src/noiDung/nd/index.js').catch(() => null);
  const ds = (DM && DM.DANH_MUC) || [];
  const muc = (x) => ds.find((m) => m.khoa === x);
  k('A3 mỗi chỗ một công tắc hien.dip.tet.<chỗ>, bật sẵn; "tự theo lịch" bật sẵn, "bật ngay" + "mẫu A" tắt sẵn', D && D.CHO_TET.every((c) => muc(`hien.dip.tet.${c}`) && muc(`hien.dip.tet.${c}`).macDinh === true)
    && muc('hien.dip.tet') && muc('hien.dip.tet').macDinh === true && muc('dip.tet.batNgay') && muc('dip.tet.batNgay').macDinh === false && muc('dip.tet.mauA') && muc('dip.tet.mauA').macDinh === false);
  k('A4 ảnh đổi được ở /admin (màn mở B / A, cành góc, bông thẻ, cánh rơi) — tệp có thật trong public/', ['dip.tet.anhManMo', 'dip.tet.anhManMoA', 'dip.tet.anhGoc', 'dip.tet.anhThe', 'dip.tet.anhCanh'].every((x) => muc(x) && muc(x).loai === 'anh' && fs.existsSync(path.join(GOC, 'public', muc(x).macDinh))));
  k('A4 mẫu B có nền NGANG riêng cho màn rộng (KH-DIP-2), đổi được ở /admin, tệp có thật', !!muc('dip.tet.anhNgang') && muc('dip.tet.anhNgang').loai === 'anh' && fs.existsSync(path.join(GOC, 'public', muc('dip.tet.anhNgang').macDinh)));
  k('A4 chữ sửa được: lời chúc, lời chúc Trang chủ, nhãn banner ({nam} App tự tính)', ['dip.tet.chuc', 'dip.tet.chao', 'dip.tet.nhan'].every((x) => muc(x) && muc(x).loai === 'chu') && ['dip.tet.chao', 'dip.tet.nhan'].every((x) => /\{nam\}/.test(muc(x).macDinh)));
  k('A4 màn mở áo Tết chỉ MỘT lời chúc: bỏ khoá dòng năm dip.tet.xuan (chủ quán 25.12, KH-DIP-LE)', !muc('dip.tet.xuan') && !!muc('dip.tet.chuc'));
  const dl = docTho('src/components/DipLe.jsx'), css = docTho('src/giaoDien/dip_tet.css');
  k('A5 lớp trên <html> là tetco-<chỗ> — KHÔNG trùng lớp phần tử (.tet-roi / .tet-the: trùng thì <html> ăn display:none, App trắng màn)',
    /h\.classList\.add\(`tetco-\$\{c\}`\)/.test(dl) && !/html\.dip-tet\.tet-(?!co)/.test(css) && !/classList\.add\(`tet-/.test(dl));
  k('A5 ngày lấy theo giờ POS (bayGio), không đồng hồ máy', /aoCuaNgay\(bo, hom\)/.test(dl) && /const hom = bayGio\(\)[,;]/.test(dl) && !/new Date\(/.test(dl + docTho('src/dipLe.js')));

  console.log('Phần 2 — App thật trong Chromium (dữ liệu mẫu)');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const goi = (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const cssTron = (f) => docTho(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const quet = (d) => fs.readdirSync(path.join(GOC, d), { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? quet(path.posix.join(d, x.name)) : /\.jsx?$/.test(x.name) ? [path.posix.join(d, x.name)] : []));
  const tep = new Set([...docTho('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => 'src/' + m[1]));
  for (const f of quet('src')) for (const m of docTho(f).matchAll(/import '(\.{1,2}\/(?:[\w-]+\/)*giaoDien\/[\w-]+\.css)'/g)) tep.add(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])));
  const HTML = docTho('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${[...tep].map(cssTron).join('\n')}</style></head>`);
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });

  async function mo(ten, { bay = '2026-12-28T10:00:00', nd = {}, manDau = false, khach = true, rong = 390 } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: rong > 1000 ? 800 : 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(({ nd, manDau, khach }) => {
      if (khach) localStorage.setItem('kh_token', 'tok-A');
      localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 1, gia_tri: nd }));
      if (!manDau) localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
    }, { nd, manDau, khach });
    await ctx.route('http://kh.test/**', (r) => {
      const p = new URL(r.request().url()).pathname; const json = (o) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p.startsWith('/api/kh')) {
        const d = p.slice(7);
        if (d === '/toi') return json({ success: true, khach: { sdt: '0909123456', ten: 'Linh', ngay_tao: '2026-11-01T08:00:00', xung_ho: 'chi', dia_chi: null, qr: 'QR', hang: null } });
        if (d === '/gio-hoat-dong') return json({ success: true, bay_gio: bay, dang_mo: true, nhan_don: true, hom_nay: null, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
        if (d === '/diem') return json({ success: true, points: 1250, history: [] });
        if (d === '/voucher') return json({ success: true, data: [], ma_khach_moi: [] });
        if (d === '/don') return json({ success: true, trang: 1, con_nua: false, data: [] });
        if (d === '/menu') return json({ success: true, data: [], nhu_cau_ds: [], topping_toi_da_phan: 10, nhom_ds: [], o_co_dinh: { tat_ca: null, nap: null, the: null } });
        if (d === '/gia-han') return json({ success: true, token: 'tok-A', het_han: '2027-01-19T08:00:00' });
        return json({ success: true, data: [], points: 0, history: [], dang_chay: false, mon: [] });
      }
      if (/\.[a-z0-9]+$/.test(p)) { try { return r.fulfill({ body: fs.readFileSync(path.join(GOC, 'public', decodeURIComponent(p))) }); } catch { return r.fulfill({ status: 404, body: '' }); } }
      return r.fulfill({ contentType: 'text/html', body: HTML });
    });
    const t = await ctx.newPage(); const loi = []; t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(6000);
    try { await t.goto('http://kh.test/trangchu'); await t.waitForSelector('#home .topbar'); await t.waitForTimeout(700); await chay(t); }
    catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
    k(`ca ${ten}: không lỗi JS`, loi.length === 0, loi[0]);
  }
  const lop = (t) => t.evaluate(() => document.documentElement.className);
  const coKhung = (t) => t.evaluate(() => { const r = document.querySelector('.phone').getBoundingClientRect(); return r.width > 300 && r.height > 600 && getComputedStyle(document.documentElement).display !== 'none'; });
  const chu = (t, s) => t.locator(s).first().innerText().catch(() => '');

  await mo('bat-ngay', { nd: { 'dip.tet.batNgay': true } }, async (t) => {
    const l = await lop(t);
    k('B1 bật ngay (ngoài lịch) → <html> có dip-tet + đủ 9 tetco-<chỗ>', /\bdip-tet\b/.test(l) && ['manMo', 'goc', 'chao', 'banner', 'the', 'nen', 'roi', 'tab', 'nut'].every((c) => l.includes(`tetco-${c}`)), l);
    k('B1 khung App KHÔNG bị ẩn / co về 0 (lỗi trùng lớp tet-roi)', await coKhung(t));
    k('B2 lời chúc dưới lời chào Trang chủ: "Chúc Mừng Năm Mới — Xuân Đinh Mùi" (thay khẩu hiệu)', (await chu(t, '#home .topbar .tet-chao')) === 'Chúc Mừng Năm Mới — Xuân Đinh Mùi' && (await t.locator('#home .topbar [data-nd="home.sub"]').count()) === 0);
    k('B3 nhãn "Tết Đinh Mùi" trên banner + bông mai ở thẻ hội viên + cánh mai rơi ở Trang chủ', /Tết Đinh Mùi/i.test(await chu(t, '#home .hb-one .tet-nhan')) && (await t.locator('#home .points-card .tet-the').count()) === 1 && (await t.locator('.tet-roi i').count()) === 7 && await t.locator('.tet-roi').isVisible());
    k('B3 cành mai góc màn: ::after của màn đang xem có ảnh mai_goc', /mai_goc\.webp/.test(await t.evaluate(() => getComputedStyle(document.querySelector('#home'), '::after').backgroundImage)));
    await t.locator('.tabbar .tab').nth(1).click(); await t.waitForTimeout(400);
    k('B3 sang Menu: cánh mai rơi ẩn (chỉ Trang chủ), cành góc vẫn có', !(await t.locator('.tet-roi').isVisible()) && /mai_goc\.webp/.test(await t.evaluate(() => getComputedStyle(document.querySelector('.screen.active'), '::after').backgroundImage)));
  });
  await mo('theo-lich-trong-tet', { bay: '2027-02-06T08:00:00' }, async (t) => {
    k('C1 ngày POS 06/02/2027 (mùng 1), không bật ngay → tự khoác áo Tết', /\bdip-tet\b/.test(await lop(t)) && /Xuân Đinh Mùi/.test(await chu(t, '#home .topbar .tet-chao')));
  });
  await mo('ngoai-tet', { bay: '2026-12-28T10:00:00' }, async (t) => {
    k('C2 ngoài Tết, không bật ngay → không áo (khẩu hiệu thường, không nhãn / mai / cánh rơi)', !/dip-tet|tetco-/.test(await lop(t)) && (await t.locator('.tet-nhan, .tet-the, .tet-roi, .tet-chao').count()) === 0
      && /Đông Y Dưỡng Thể/.test(await chu(t, '#home .topbar [data-nd="home.sub"]')));
  });
  await mo('tat-theo-lich', { bay: '2027-02-06T08:00:00', nd: { 'hien.dip.tet': false } }, async (t) => {
    k('C3 chủ quán tắt "tự theo lịch" → trong Tết cũng không áo', !/dip-tet/.test(await lop(t)));
  });
  await mo('tat-mot-cho', { nd: { 'dip.tet.batNgay': true, 'hien.dip.tet.roi': false, 'hien.dip.tet.banner': false } }, async (t) => {
    const l = await lop(t);
    k('C4 tắt từng chỗ (cánh rơi, banner) → chỗ đó mất, chỗ khác còn', !l.includes('tetco-roi') && !l.includes('tetco-banner') && l.includes('tetco-goc') && (await t.locator('.tet-roi, .tet-nhan').count()) === 0 && (await t.locator('.tet-the').count()) === 1);
  });
  await mo('tat-the-chao', { nd: { 'dip.tet.batNgay': true, 'hien.dip.tet.the': false, 'hien.dip.tet.chao': false } }, async (t) => {
    k('C5 tắt "bông mai thẻ" + "lời chúc Trang chủ" → không bông mai, khẩu hiệu thường; chỗ khác còn', (await t.locator('.tet-the').count()) === 0 && (await t.locator('.tet-chao').count()) === 0
      && /Đông Y Dưỡng Thể/.test(await chu(t, '#home .topbar [data-nd="home.sub"]')) && (await t.locator('.tet-nhan').count()) === 1);
    k('C7 thanh tab: mục đang chọn đỏ son (đổi biến --c, thắng màu riêng của tab)', (await t.locator('.tabbar .tab.active').evaluate((e) => getComputedStyle(e).color)) === 'rgb(179, 0, 27)');
  });
  await mo('vang-lai', { nd: { 'dip.tet.batNgay': true }, khach: false }, async (t) => {
    k('C6 khách chưa đăng nhập: thẻ mời KHÔNG có bông mai (không đè nút Đăng nhập); áo vẫn khoác', (await t.locator('.the-moi').count()) >= 1 && (await t.locator('.tet-the').count()) === 0 && /\bdip-tet\b/.test(await lop(t)));
  });
  await mo('tat-man-mo', { nd: { 'dip.tet.batNgay': true, 'hien.dip.tet.manMo': false }, manDau: true }, async (t) => {
    await t.waitForSelector('#splashOverlay', { state: 'attached' }); await t.waitForTimeout(300);
    k('C8 tắt "màn mở" → màn mở thường (không ảnh Tết, mái đình còn)', (await t.locator('.tet-mo').count()) === 0 && (await t.locator('.e3-roof').evaluate((e) => getComputedStyle(e).visibility)) === 'visible');
  });
  await mo('man-mo-b', { nd: { 'dip.tet.batNgay': true }, manDau: true }, async (t) => {
    await t.waitForSelector('#splashOverlay .tet-mo', { state: 'attached' });
    k('D1 màn mở: ảnh mẫu B phủ màn + MỘT lời chúc "Chúc Mừng Năm Mới" (bố cục thoáng, chủ quán 25.12), không khẩu hiệu; nút "Bỏ qua" vẫn bấm được (nằm trên ảnh)', /man_mo_b\.webp/.test(await t.locator('.tet-mo').getAttribute('style'))
      && (await chu(t, '.e3-brand .tet-chuc')) === 'Chúc Mừng Năm Mới' && (await t.locator('.e3-brand .khau-hieu, .e3-dv').count()) === 0
      && await t.evaluate(() => Number(getComputedStyle(document.querySelector('#skipBtn')).zIndex) > Number(getComputedStyle(document.querySelector('.tet-mo')).zIndex)));
    k('D1 thương hiệu (biểu tượng, chữ, thanh tiến trình) nằm TRÊN ảnh Tết; mái đình ẩn; mặc định không lớp nen-sang', await t.evaluate(() => {
      const z = (s) => Number(getComputedStyle(document.querySelector(s)).zIndex); return z('.e3-brand') > z('.tet-mo') && z('.e3-prog') > z('.tet-mo') && getComputedStyle(document.querySelector('.e3-roof')).visibility === 'hidden'; })
      && !/nen-sang/.test(await t.locator('.tet-mo').getAttribute('class')));
  });
  await mo('man-mo-a', { nd: { 'dip.tet.batNgay': true, 'dip.tet.mauA': true }, manDau: true }, async (t) => {
    await t.waitForSelector('#splashOverlay .tet-mo', { state: 'attached' });
    k('D2 chọn mẫu A ở /admin → ảnh thuỷ mặc + lớp nen-sang (chữ đỏ)', /man_mo_a\.webp/.test(await t.locator('.tet-mo').getAttribute('style')) && /nen-sang/.test(await t.locator('.tet-mo').getAttribute('class')));
  });
  await mo('man-mo-rong', { nd: { 'dip.tet.batNgay': true }, manDau: true, rong: 1280 }, async (t) => {
    await t.waitForSelector('#splashOverlay .tet-mo', { state: 'attached' });
    k('D3 màn rộng 1280: nền ngang phủ kín màn (KH-DIP-2, chủ quán 26.12)', await t.evaluate(() => { const e = document.querySelector('.tet-mo'), r = e.getBoundingClientRect(); return r.left <= 0 && r.width >= innerWidth && /man_mo_b_ngang/.test(getComputedStyle(e).backgroundImage); }));
  });
  await trinh.close();
}
