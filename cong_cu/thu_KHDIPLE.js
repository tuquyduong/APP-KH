#!/usr/bin/env node
// THỬ KH-DIP-LE — áo dịp lễ tự thêm: đặt ngày (một lần / hằng năm dương / âm), trùng ngày (ngắn hơn hiện, hoặc xen kẽ), bố cục thoáng, hoa ở nút đang chọn, bảng sửa ở /admin.
// Phần 1: hàm thuần + danh mục · Phần 2: App thật + bảng sửa trong Chromium. KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA.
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

const DIP = { ten: 'Sinh nhật quán', tu: '2027-02-05', den: '2027-02-06', lap: '1', che: 'lich', xen: 'ngan', chuc: 'Cảm Ơn Quý Khách', nho: 'Tròn 1 tuổi', mau: 'xanh', nen: 'sang', anhMo: '/anh/tet/man_mo_a.webp', anhGoc: '', anhThe: '', anhRoi: '/anh/tet/canh.webp' };

(async () => {
  const D = await nap('src/dipLe.js'), N = await nap('src/noiDung/nd.js'), { DANH_MUC } = await nap('src/noiDung/nd/index.js');
  const tet = { ma: 'tet', che: 'lich' }, ten = (d) => (d ? d.ten || d.ma : null);
  console.log('Phần 1 — hàm thuần');
  k('A1 một lần: đúng hai đầu ngày; trước / sau → không', D.trongDip(DIP, '2027-02-05T00:00:00') && D.trongDip(DIP, '2027-02-06T23:59:00') && !D.trongDip(DIP, '2027-02-04') && !D.trongDip(DIP, '2027-02-07') && !D.trongDip(DIP, '2028-02-05'));
  const cn = { ...DIP, lap: 'd', tu: '2026-12-24', den: '2027-01-02' };
  k('A2 hằng năm theo dương, vắt qua năm mới: 31/12/2029, 01/01/2030 có; 03/01, 23/12 không', D.trongDip(cn, '2029-12-31') && D.trongDip(cn, '2030-01-01') && !D.trongDip(cn, '2030-01-03') && !D.trongDip(cn, '2029-12-23'));
  const tt = { ...DIP, lap: 'a', tu: '2026-09-20', den: '2026-09-25' }; // 10 → 15 tháng 8 âm năm Bính Ngọ
  k('A3 hằng năm theo âm: Trung thu 2027 (15/09) có, 16/09 không; năm nay 25/09 có', D.trongDip(tt, '2026-09-25') && D.trongDip(tt, '2027-09-15') && !D.trongDip(tt, '2027-09-16'));
  const nh = { ...DIP, lap: 'a', tu: '2028-06-20', den: '2028-06-24' }, tr = { ...DIP, lap: 'a', tu: '2028-06-25', den: '2028-06-27' }; // 2028 nhuận tháng 5 âm (từ 23/06)
  const bat = (d, nam) => { const o = []; for (let i = 0; i < 366; i++) { const x = new Date(Date.UTC(nam, 0, 1 + i)).toISOString().slice(0, 10); if (D.trongDip(d, x)) o.push(x); } return o; };
  k('A5 theo âm, đặt vắt sang / nằm trong tháng nhuận: đúng những ngày đã đặt, năm sau đúng bấy nhiêu ngày (không mặc cả năm)', bat(nh, 2028).join() === '2028-06-20,2028-06-21,2028-06-22,2028-06-23,2028-06-24' && bat(nh, 2029).length === 5 && ['2028-06-25', '2028-06-26', '2028-06-27'].every((x) => D.trongDip(tr, x)) && bat(tr, 2029).length === 3, `${bat(nh, 2028)} | ${bat(nh, 2029)} | ${bat(tr, 2029)}`);
  const gt = { ...DIP, lap: 'a', tu: '2025-01-28', den: '2025-01-30' }; // 29 tháng Chạp → mùng 2 Tết
  k('A6 theo âm vắt qua giao thừa: năm nào cũng bật quanh Tết', [2026, 2027, 2028, 2030].every((n) => { const o = bat(gt, n); return o.length === 3 && D.amLich(o[1]).m !== 6 && o.some((x) => D.amLich(x).m === 1); }), bat(gt, 2027).join());
  const daiR = { ...DIP, lap: 'a', tu: '2026-09-01', den: '2026-09-25' }, daiR2 = { ...DIP, lap: 'a', tu: '2027-08-20', den: '2027-09-15' }; // 20/7 → rằm 8; 19/7 → rằm 8
  const amCuoi = (d, n) => { const o = bat(d, n), a = D.amLich(o[o.length - 1]), b = D.amLich(o[0]); return `${b.d}/${b.m}-${a.d}/${a.m}`; };
  const nam10 = Array.from({ length: 10 }, (_, i) => 2027 + i);
  k('A7 theo âm vắt qua hai tháng (29 hay 30 ngày): năm nào cũng tới đúng rằm tháng 8, không thiếu không thừa', nam10.every((n) => amCuoi(daiR, n) === '20/7-15/8' && amCuoi(daiR2, n) === '19/7-15/8'), nam10.map((n) => amCuoi(daiR, n)).join(' '));
  k('A8 đặt trong tháng nhuận: năm đó không bật thêm ở tháng thường', bat(tr, 2028).join() === '2028-06-25,2028-06-26,2028-06-27', bat(tr, 2028).join());
  k('A4 ngày sai / ngược / trống → không bật, không vỡ', [{ tu: '' }, { den: 'x' }, { tu: '2027-03-01' }].every((x) => !D.trongDip({ ...DIP, ...x }, '2027-02-05')) && !D.trongDip(DIP, '') && D.chonDip([DIP], '') === null);
  k('B1 trùng Tết → dịp ngắn hơn hiện; hết dịp → lại Tết; ngoài cả hai → không áo', ten(D.chonDip([DIP, tet], '2027-02-05')) === 'Sinh nhật quán' && ten(D.chonDip([tet, DIP], '2027-02-05')) === 'Sinh nhật quán' && ten(D.chonDip([DIP, tet], '2027-02-07')) === 'tet' && D.chonDip([DIP, tet], '2027-03-07') === null);
  const x5 = ten(D.chonDip([{ ...DIP, xen: 'xen' }, tet], '2027-02-05')), x6 = ten(D.chonDip([{ ...DIP, xen: 'xen' }, tet], '2027-02-06'));
  k('B2 chọn xen kẽ → hai ngày liền hai áo khác nhau; cùng ngày luôn một áo', x5 !== x6 && [x5, x6].sort().join() === 'Sinh nhật quán,tet' && ten(D.chonDip([{ ...DIP, xen: 'xen' }, tet], '2027-02-05T22:00:00')) === x5);
  k('B3 "Bật ngay" thắng mọi dịp, kể cả ngoài ngày; "Tắt" → không bao giờ', ten(D.chonDip([DIP, { ...DIP, ten: 'Khác', che: 'bat', tu: '', den: '' }, tet], '2027-02-05')) === 'Khác' && D.chonDip([{ ...DIP, che: 'tat' }], '2027-02-05') === null);
  k('B4 /admin báo trùng: sinh nhật trùng Tết; dịp tháng 6 không trùng', D.dipTrung(DIP, [DIP, tet], '2026-12-25').length === 1 && D.dipTrung({ ...DIP, tu: '2027-06-01', den: '2027-06-02' }, [tet], '2026-12-25').length === 0);
  k('B5 thieuDip: tên, ngày, ngày ngược, ảnh màn mở', D.thieuDip(DIP) === '' && D.thieuDip({ ...DIP, ten: ' ' }) === 'ten' && D.thieuDip({ ...DIP, den: '' }) === 'ngay' && D.thieuDip({ ...DIP, den: '2027-01-01' }) === 'nguoc' && D.thieuDip({ ...DIP, anhMo: '' }) === 'anh');
  const m = DANH_MUC.find((x) => x.khoa === 'dip.ds');
  k('C1 danh mục dip.ds: hợp lệ; ảnh được trống nhưng KHÔNG nhận ảnh ngoài kho', N.kiemDanhMuc(DANH_MUC).length === 0 && N.hopLe(m, [DIP]) && !N.hopLe(m, [{ ...DIP, anhGoc: 'https://x.y/a.png' }]) && !N.hopLe(m, [{ ...DIP, anhMo: 'javascript:1' }]));
  k('C2 hoa ở nút: tệp có thật', ['dip.tet.anhHoa', 'dip.tet.anhHoaNha'].every((x) => fs.existsSync(path.join(GOC, 'public', DANH_MUC.find((y) => y.khoa === x).macDinh))));
  // Tần suất màn mở (chủ quán 26.12: ngày thường 10 ngày, dịp lễ mỗi ngày)
  const M = await nap('src/ngayManDau.js'), mucSo = DANH_MUC.filter((x) => /^splash\.soNgay/.test(x.khoa));
  k('H1 cách 10 ngày: xem 9 ngày trước → chưa; đúng 10 ngày (qua năm mới) → hiện; chưa xem / mốc hỏng / mốc ở tương lai → hiện', !M.canHienManDau('2026-12-26', '2027-01-04', 10) && M.canHienManDau('2026-12-26', '2027-01-05', 10) && M.canHienManDau(null, '2027-01-05', 10) && M.canHienManDau('x', '2027-01-05', 10) && M.canHienManDau('2027-02-01', '2027-01-05', 10));
  k('H2 mở từ thông báo, QR hoá đơn, link món / đơn → không màn mở; mở App / Trang chủ → có', M.moTuCua('/', '') && M.moTuCua('/trangchu', '') && !M.moTuCua('/trangchu', '?mo=don&tin=3') && !M.moTuCua('/', '?ma=ABC') && !M.moTuCua('/don/TQD1', '') && !M.moTuCua('/mon/tra', ''));
  k('H3 /admin: mặc định 10 và 1; chỉ nhận số nguyên 1–365', mucSo.map((x) => x.macDinh).join() === '10,1' && mucSo.every((x) => N.hopLe(x, '3') && ['0', '366', '', 'ba', '1.5', '-2'].every((v) => !N.hopLe(x, v))));
  // Tết Dương lịch (KH-DIP-2, chủ quán 26.12.2026: dùng áo Tết đỏ son đã chốt)
  const DL = D.DUONG_LICH || { ma: 'x', tu: '', den: '' }, mucN = (x) => DANH_MUC.find((y) => y.khoa === x);
  k('J1 Tết Dương lịch: 30/12 → hết 02/01, năm nào cũng vậy; 29/12, 03/01 không', ['2026-12-30', '2026-12-31T23:59:00', '2027-01-01', '2027-01-02T23:59:00', '2031-12-30', '2032-01-02'].every((x) => D.trongDip(DL, x)) && !['2026-12-29', '2027-01-03', '2031-12-29', '2032-01-03'].some((x) => D.trongDip(DL, x)));
  k('J2 không đụng Tết Nguyên đán (10 năm); dịp chủ quán tự thêm ngắn ngày hơn vẫn thắng', Array.from({ length: 10 }, (_, i) => 2027 + i).every((n) => bat(DL, n).filter((x) => x.startsWith(String(n))).length === 4 && bat(DL, n).every((x) => !D.trongTet(x))) && ten(D.chonDip([{ ...DIP, tu: '2027-01-01', den: '2027-01-01' }, DL, tet], '2027-01-01')) === 'Sinh nhật quán');
  k('J3 khoá /admin: tắt được, ba câu chữ riêng không nhắc năm âm; nền ngang có tệp thật', mucN('hien.dip.duongLich')?.macDinh === true && ['chuc', 'chao', 'nhan'].every((x) => mucN(`dip.duongLich.${x}`)?.loai === 'chu' && !/\{nam\}|Xuân/.test(mucN(`dip.duongLich.${x}`).macDinh)) && fs.existsSync(path.join(GOC, 'public', mucN('dip.tet.anhNgang')?.macDinh || 'khong')));
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này'); else await trinhDuyet(pw);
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

  async function mo(ten, { bay = '2026-12-28T10:00:00', nd = {}, manDau = false, khach = true, rong = 390, cao = 0, daXem = null, duong = '/trangchu', cho = '#home .topbar', iphone = false } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: cao || (rong > 1000 ? 800 : 844) }, timezoneId: 'Asia/Ho_Chi_Minh' });
    // Khung App iPhone giả: chạm thông báo lúc App tắt hẳn → cầu nối báo tin sau lần vẽ đầu
    if (iphone) await ctx.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', isPluginAvailable: () => true, Plugins: new Proxy({}, { get: () => new Proxy({}, { get: (_, f) => (f === 'addListener' ? async (ten4, cb) => { if (ten4 === 'pushNotificationActionPerformed') setTimeout(() => cb({ notification: { data: { mo: 'menu', id: '3', loai: 'khuyen_mai' } } }), 50); return { remove() {} }; } : async () => ({})) }) }) }; });
    await ctx.addInitScript(({ nd, manDau, khach, daXem }) => {
      if (daXem) { localStorage.setItem('kh_ngay_man_dau', daXem); manDau = true; }
      if (khach) localStorage.setItem('kh_token', 'tok-A');
      localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 1, gia_tri: nd }));
      if (!manDau) localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
    }, { nd, manDau, khach, daXem });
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
      if (/\.[a-z0-9]+$/.test(p)) { try { return r.fulfill({ ...(p.endsWith('.svg') ? { contentType: 'image/svg+xml' } : {}), body: fs.readFileSync(path.join(GOC, 'public', decodeURIComponent(p))) }); } catch { return r.fulfill({ status: 404, body: '' }); } }
      return r.fulfill({ contentType: 'text/html', body: HTML });
    });
    const t = await ctx.newPage(); const loi = []; t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(6000);
    try { await t.goto('http://kh.test' + duong); await t.waitForSelector(cho); await t.waitForTimeout(700); await chay(t); }
    catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
    k(`ca ${ten}: không lỗi JS`, loi.length === 0, loi[0]);
  }
  const lop = (t) => t.evaluate(() => document.documentElement.className);
  const coKhung = (t) => t.evaluate(() => { const r = document.querySelector('.phone').getBoundingClientRect(); return r.width > 300 && r.height > 600 && getComputedStyle(document.documentElement).display !== 'none'; });
  const chu = (t, s) => t.locator(s).first().innerText().catch(() => '');

  const anh = (t, ten2) => (process.env.LUU_ANH_DIR ? t.screenshot({ path: path.join(process.env.LUU_ANH_DIR, ten2 + '.png') }) : null);
  const hoa = (t) => t.evaluate(() => getComputedStyle(document.querySelector('.tabbar .tab.active'), '::after').backgroundImage);
  await mo('dip-trung-tet', { bay: '2027-02-05T08:00:00', nd: { 'dip.ds': [DIP] } }, async (t) => {
    k('D1 trùng Tết: App mặc áo sinh nhật (màu xanh, lời chúc, nhãn tên dịp), không chữ Tết', (await t.evaluate(() => document.documentElement.dataset.dipMau)) === 'xanh' && (await chu(t, '#home .tet-chao')) === 'Cảm Ơn Quý Khách — Tròn 1 tuổi' && /Sinh nhật quán/i.test(await chu(t, '.tet-nhan')));
    k('D2 ảnh bỏ trống (góc, thẻ) → không khoác chỗ đó; hình rơi có', !/tetco-goc|tetco-the\b/.test(await lop(t)) && (await t.locator('.tet-the').count()) === 0 && (await t.locator('.tet-roi i').count()) === 7);
    k('D3 tab đang chọn đổi theo màu áo', (await t.locator('.tabbar .tab.active').evaluate((e) => getComputedStyle(e).color)) === 'rgb(27, 82, 51)');
    await anh(t, 'sinhnhat_trangchu');
  });
  await mo('tet-hoa', { nd: { 'dip.tet.batNgay': true } }, async (t) => {
    k('E1 hoa ở nút: Trang chủ hoa đào, nút khác hoa mai; nằm trong nút, không che chữ', /hoa_dao\.svg/.test(await hoa(t)) && await t.evaluate(() => { const b = document.querySelector('.tabbar .tab.active'), c = getComputedStyle(b, '::after'), s = b.querySelector('span:not(.tab-so)').getBoundingClientRect(), r = b.getBoundingClientRect(); return r.top + parseFloat(c.top) + parseFloat(c.height) <= s.top + 2; }));
    await anh(t, 'tet_trangchu');
    await t.locator('.tabbar .tab').nth(1).click(); await t.waitForTimeout(500);
    k('E1 sang Menu: hoa mai', /hoa_mai\.svg/.test(await hoa(t)));
    k('E1 chỉ MỘT nút có hoa', (await t.evaluate(() => [...document.querySelectorAll('.tabbar .tab')].filter((b) => /hoa_/.test(getComputedStyle(b, '::after').backgroundImage)).length)) === 1);
  });
  await mo('ngay-thuong', {}, async (t) => { k('E2 ngày thường: không hoa, không màu áo', !/hoa_/.test(await hoa(t)) && (await t.evaluate(() => document.documentElement.dataset.dipMau)) === undefined); });
  for (const [ca, nd2, sang] of [['tet', { 'dip.tet.batNgay': true }, false], ['sinhnhat', { 'dip.ds': [{ ...DIP, che: 'bat' }] }, true]]) for (const rong of [360, 390, 430, 1280]) {
    await mo(`man-mo-${ca}-${rong}`, { nd: nd2, manDau: true, rong }, async (t) => {
      const ok = await t.waitForSelector('#splashOverlay .tet-chuc', { state: 'attached' }).then(() => true, () => false);
      const l = ok && await t.evaluate(() => { const g = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.left + r.width / 2; }; const m2 = g('#splashOverlay .tet-mo'); const w = [...document.querySelectorAll('#splashOverlay .e3-w')].map((e) => e.getBoundingClientRect()); const chuTen = (w[0].left + w[w.length - 1].right) / 2; return [g('#splashOverlay .e3-em img'), chuTen, g('#splashOverlay .tet-chuc')].map((x) => Math.abs(x - m2)); /* đo ba MẢNH chữ, không đo khung: khung giữa mà chữ tràn phải (25.12) */ });
      k(`F1 [${ca} ${rong}] màn mở thoáng: logo, tên quán, lời chúc đúng giữa (lệch < 1,5 px)`, ok && l.every((x) => x < 1.5), JSON.stringify(l));
      if (rong === 390) { await t.waitForTimeout(3400); await anh(t, `manmo_${ca}`); }
      k(`F2 [${ca} ${rong}] nền ${sang ? 'sáng' : 'tối'} → lớp chữ đúng`, (await t.locator('.tet-chuc.nen-sang').count()) === (sang ? 1 : 0));
    });
  }
  // Tết Dương lịch trên App thật + màn mở phủ kín (KH-DIP-2)
  await mo('duong-lich', { bay: '2026-12-31T09:00:00' }, async (t) => {
    const l4 = await lop(t);
    k('J4 31/12: App tự mặc áo Tết Dương lịch đủ chỗ; chữ Năm mới, không nhắc năm âm', /dip-tet/.test(await lop(t)) && ['manMo', 'goc', 'chao', 'banner', 'the', 'nen', 'roi', 'tab', 'nut'].every((c) => l4.includes(`tetco-${c}`)) && (await chu(t, '#home .tet-chao')) === 'Chúc Mừng Năm Mới — Bình an, khoẻ mạnh' && /^năm mới$/i.test(await chu(t, '.tet-nhan')) && !/Xuân|Tết/i.test((await chu(t, '#home .tet-chao')) + (await chu(t, '.tet-nhan'))));
    k('J4 lời chúc một dòng ở 390 px', await t.evaluate(() => { const e = document.querySelector('#home .tet-chao'); return e.getClientRects().length === 1 && e.offsetHeight < 26; }));
    await anh(t, 'duonglich_trangchu');
  });
  await mo('duong-lich-tat', { bay: '2026-12-31T09:00:00', nd: { 'hien.dip.duongLich': false } }, async (t) => { k('J5 tắt ở /admin → ngày thường', !/dip-tet/.test(await lop(t))); });
  await mo('het-duong-lich', { bay: '2027-01-03T00:05:00' }, async (t) => { k('J5 sang 03/01 → tự trở lại ngày thường', !/dip-tet/.test(await lop(t))); });
  const TU_THEM = { 'dip.ds': [{ ...DIP, che: 'bat' }] }, TET_BAT = { 'dip.tet.batNgay': true };
  for (const [ten3, rong, cao, nd3, ngang] of [['mtb-doc', 820, 1180, TET_BAT, false], ['mtb-ngang', 1180, 820, TET_BAT, true], ['may-tinh', 1440, 900, TET_BAT, true], ['dt-xoay-ngang', 844, 390, TET_BAT, true], ['tu-them-ngang', 1280, 800, TU_THEM, false], ['mau-a-ngang', 1280, 800, { ...TET_BAT, 'dip.tet.mauA': true }, false],
    ['doi-anh-doc', 1280, 800, { ...TET_BAT, 'dip.tet.anhManMo': '/anh/tet/man_mo_a.webp' }, false]]) await mo(`phu-kin-${ten3}`, { nd: nd3, manDau: true, rong, cao }, async (t) => {
    const l = await t.evaluate(() => { const g = (s) => document.querySelector('#splashOverlay ' + s).getBoundingClientRect(), m = g('.tet-mo'), w = [...document.querySelectorAll('#splashOverlay .e3-w')].map((e) => e.getBoundingClientRect()), c = g('.tet-chuc'), lg = g('.e3-em img'), giua = innerWidth / 2;
      return { kin: m.left <= 0 && m.top <= 0 && m.right >= innerWidth && m.bottom >= innerHeight, lech: [(lg.left + lg.right) / 2, (w[0].left + w[w.length - 1].right) / 2, (c.left + c.right) / 2].map((x) => Math.abs(x - giua)), vua: lg.top > 0 && c.bottom < innerHeight, anh: getComputedStyle(document.querySelector('#splashOverlay .tet-mo')).backgroundImage }; });
    k(`J6 [${ten3}] nền phủ kín màn; logo, tên, lời chúc đúng giữa và nằm trọn trong màn`, l.kin && l.vua && l.lech.every((x) => x < 1.5), JSON.stringify(l));
    k(`J6 [${ten3}] ${ngang ? 'dùng nền ngang' : 'dùng ảnh dọc'}`, /man_mo_b_ngang/.test(l.anh) === ngang, l.anh);
    k(`J6 [${ten3}] "Bỏ qua" vẫn bấm được`, await t.evaluate(() => { const b = document.querySelector('#skipBtn'), r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }));
    if (process.env.LUU_ANH_DIR) { await t.waitForTimeout(3600); await anh(t, `phukin_${ten3}`); }
  });
  // Bổ sung theo soát độc lập KH-DIP-2: ngày thường không bị đổi; ảnh dọc của dịp tự thêm không bị phủ nhạt; nút nằm trong cột giữa
  await mo('ngay-thuong-820', { manDau: true, rong: 820, cao: 1180, cho: '#splashOverlay' }, async (t) => { k('J7 ngày thường ở 820 px: màn mở giữ y như trước (không cố định theo màn, không lớp áo)', await t.evaluate(() => { const e = document.querySelector('#splashOverlay'); return getComputedStyle(e).position === 'absolute' && !e.querySelector('.tet-mo'); })); });
  await mo('tu-them-ro-anh', { nd: TU_THEM, manDau: true, rong: 1440, cao: 900 }, async (t) => {
    const l = await t.evaluate(() => { const m = document.querySelector('.tet-mo'), a = getComputedStyle(m, '::after').backgroundImage, b = getComputedStyle(m, '::before'), n = document.querySelector('#skipBtn').getBoundingClientRect(), c = innerWidth / 2, nua = innerHeight * 0.28; return { a, tan: b.maskImage || b.webkitMaskImage, mo: getComputedStyle(m.querySelector('b')).display, nut: n.left > c && n.right < c + nua }; });
    const rongLot = Number((/radial-gradient\(([\d.]+)vh/.exec(l.a) || [])[1]);
    k('J8 dịp tự thêm trên màn ngang: lớp lót hẹp hơn ảnh dọc (ảnh hai bên logo còn rõ), có lớp mờ hai bên, mép ảnh tan dần', rongLot > 0 && rongLot < 25 && l.mo === 'block' && /gradient/.test(l.tan), JSON.stringify(l));
    k('J8 nút "Bỏ qua" nằm trong cột giữa', l.nut);
    await anh(t, 'tuthem_1440');
  });
  const truoc = (n) => new Date(Date.now() + 7 * 3600e3 - n * 86400e3).toISOString().slice(0, 10);
  const coMan = (t) => t.locator('#splashOverlay').count();
  const DIP_NAY = { ...DIP, tu: truoc(3), den: truoc(-3) };
  for (const [ten3, them3, dung] of [['thuong-9-ngay', { daXem: truoc(9) }, 0], ['thuong-10-ngay', { daXem: truoc(10) }, 1], ['admin-3-ngay', { daXem: truoc(3), nd: { 'splash.soNgay': '3' } }, 1], ['dip-hom-qua', { daXem: truoc(1), nd: { 'dip.ds': [DIP_NAY] } }, 1],
    ['dip-hom-nay', { daXem: truoc(0), nd: { 'dip.ds': [DIP_NAY] } }, 0], ['tu-thong-bao', { manDau: true, duong: '/trangchu?mo=tin&tin=1', cho: '.phone' }, 0], ['tu-link-menu', { manDau: true, duong: '/menu', cho: '.phone' }, 0], ['iphone-cham-tin', { manDau: true, cho: '.phone', iphone: true }, 0]]) {
    await mo(ten3, them3, async (t) => { k(`H4 [${ten3}] màn mở ${dung ? 'hiện' : 'không hiện'}`, (await coMan(t)) === dung); });
  }
  for (const [mau, rgb] of [['lam', 'rgb(22, 40, 90)'], ['hong', 'rgb(122, 21, 65)'], ['do', 'rgb(120, 8, 8)']]) await mo('man-rong-' + mau, { rong: 1280, daXem: truoc(20), nd: { 'dip.ds': [{ ...DIP_NAY, mau }] } }, async (t) => {
    const o = await t.evaluate(() => { const r = document.querySelector('.tet-mo').getBoundingClientRect(); return { mau: getComputedStyle(document.querySelector('.splash-screen.e3s')).backgroundColor, kin: r.left <= 0 && r.right >= innerWidth }; });
    k(`J9 [${mau}] màn rộng: nền phủ kín, màu lót đúng màu áo (thay ca "hai bên cùng màu áo" của KH-THU-TONG-2)`, o.kin && o.mau === rgb, JSON.stringify(o));
  });
  for (const [ten3, xem3, nhanh] of [['dip-lan-dau', truoc(20), false], ['dip-ngay-sau', truoc(1), true]]) await mo(ten3, { daXem: xem3, nd: { 'dip.ds': [DIP_NAY] } }, async (t) => {
    const t0 = await t.evaluate(() => performance.now()); await t.locator('#splashOverlay').waitFor({ state: 'detached', timeout: 9000 }); const s = (await t.evaluate(() => performance.now()) - t0) / 1000;
    k(`H5 [${ten3}] ${nhanh ? 'các ngày sau ~3 giây' : 'lần đầu của dịp đủ ~6 giây'}`, nhanh ? s < 4 : s > 4.4, s.toFixed(1) + ' giây');
  });
  // Bảng sửa THẬT (CheDoSuaBang + ChonAnh thật), kho ảnh giả trả lời sau 1 giây
  const goi3 = (await esbuild.build({ stdin: { contents: `import { createRoot } from 'react-dom/client'; import Bang from './components/CheDoSuaBang.jsx'; import { DANH_MUC } from './noiDung/nd/index.js';
    const r = createRoot(document.getElementById('r')); window.__dong = () => r.unmount();
    window.__ve = (v) => r.render(<Bang m={DANH_MUC.find((m) => m.khoa === 'dip.ds')} nhap={{ gia_tri: v, luc: '', nguoi: '' }} soBan={1} coSua khiGo={(x) => { window.__go = x; }} khiDaLuu={() => {}} bao={(x) => { window.__bao = x; }} dong={() => {}} />);`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' }, bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent', loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } })).outputFiles[0].text;
  const b = await (await trinh.newContext({ viewport: { width: 390, height: 844 } })).newPage(); b.setDefaultTimeout(6000); let soAnh = 0;
  await b.route('http://kh.test/**', async (r) => { if (!r.request().url().endsWith('/anh')) return r.fulfill({ contentType: 'text/html', body: '<div id="r"></div>' }); const ma = String(++soAnh).repeat(64).slice(0, 64); await new Promise((x) => setTimeout(x, 1000)); return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ success: true, url: '/api/nd/anh/' + ma }) }); });
  const moBang = async () => { await b.goto('http://kh.test/'); await b.addScriptTag({ content: goi3 }); await b.evaluate((v) => window.__ve(v), [{ ...DIP, chuc: '', anhMo: '', anhRoi: '' }]); await b.getByText('Sửa', { exact: true }).click(); };
  const nay = () => b.evaluate(() => window.__go[0]);
  const chonTep = (k2, f) => b.locator(`[data-anh-dip=${k2}] input[type=file]`).setInputFiles(f);
  const pngNho = async (w, h) => Buffer.from(await b.evaluate(([w2, h2]) => { const c = document.createElement('canvas'); c.width = w2; c.height = h2; const x = c.getContext('2d'); x.fillStyle = '#E8403A'; x.beginPath(); x.arc(w2 / 2, h2 / 2, w2 / 3, 0, 7); x.fill(); return c.toDataURL('image/png').split(',')[1]; }, [w, h]), 'base64');
  await moBang();
  await chonTep('anhRoi', { name: 'canh.png', mimeType: 'image/png', buffer: await pngNho(40, 40) }); await b.waitForTimeout(1500);
  await chonTep('anhThe', { name: 'the.png', mimeType: 'image/png', buffer: await pngNho(150, 200) }); await b.waitForTimeout(1500);
  k('I1 hình nhỏ đúng cỡ hướng dẫn (rơi 40 × 40, thẻ 150 × 200) tải lên được', (await nay()).anhRoi !== '' && (await nay()).anhThe !== '', await b.evaluate(() => window.__bao));
  await moBang();
  await chonTep('anhMo', path.join(GOC, 'public/anh/tet/man_mo_a.webp')); await b.getByLabel('Lời chúc', { exact: true }).fill('Trăng Tròn'); await chonTep('anhRoi', path.join(GOC, 'public/anh/tet/canh.webp')); k('I5 ảnh đang tải → nút Lưu và nút về danh sách bị khoá', await b.locator('.cs-next').isDisabled() && await b.getByText('‹ Danh sách dịp').isDisabled()); await b.waitForTimeout(2600);
  k('I5 tải xong → về danh sách được', !(await b.getByText('‹ Danh sách dịp').isDisabled()));
  k('I2 đang tải ảnh mà gõ chữ + chọn ảnh khác: giữ đủ cả ba', (await nay()).chuc === 'Trăng Tròn' && (await nay()).anhMo !== '' && (await nay()).anhRoi !== '', JSON.stringify(await nay()));
  await moBang();
  await chonTep('anhMo', path.join(GOC, 'public/anh/tet/man_mo_a.webp')); await b.waitForTimeout(200); await b.evaluate(() => { window.__dong(); window.__go = 'dong'; }); await b.waitForTimeout(1800);
  k('I3 đóng bảng lúc ảnh đang tải → không mặc thử lại lên App', (await b.evaluate(() => window.__go)) === 'dong');
  k('I4 bảng dịp lễ không có nút "Về mặc định" (một chạm xoá hết dịp)', (await (async () => { await moBang(); return b.getByText('Về mặc định').count(); })()) === 0);
  // Bảng sửa: gắn thẳng DipSua với kho giả
  const goi2 = (await esbuild.build({ stdin: { contents: `import { createRoot } from 'react-dom/client'; import { useState } from 'react'; import DipSua from './components/DipSua.jsx';
    const ChonAnh = ({ doi, xet }) => <input type="file" onChange={async (e) => doi('/anh/tet/man_mo_b.webp', await xet(e.target.files[0]))} />;
    function T() { const [v, dat] = useState(window.__v); return <DipSua v={v} bao={() => {}} ChonAnh={ChonAnh} doi={(x, xem) => { window.__luu = x; window.__xem = xem; dat(x); }} />; }
    createRoot(document.getElementById('r')).render(<T />);`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' }, bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent', loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } })).outputFiles[0].text;
  const t = await (await trinh.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const loi = []; t.on('pageerror', (e) => loi.push(e.message));
  await t.setContent(`<style>${[...tep, 'src/giaoDien/che_do_sua.css'].map(cssTron).join('\n')} body{overflow:auto!important;height:auto!important;display:block!important}</style><div id="r" style="padding:12px;background:#fff"></div>`);
  await t.evaluate((v) => { window.__v = v; }, [DIP]); await t.addScriptTag({ content: goi2 });
  const luu = () => t.evaluate(() => window.__luu), xem = () => t.evaluate(() => window.__xem);
  await t.getByText('Sửa', { exact: true }).click();
  k('G1 mở dịp: App phía sau mặc thử (bản xem trước "bật ngay") nhưng bản lưu vẫn "theo lịch"', (await xem())[0].che === 'bat' && (await luu())[0].che === 'lich');
  k('G2 báo trùng Tết + có lựa chọn xen kẽ', /Trùng ngày với: Tết/.test(await t.locator('.dip-form').innerText()));
  await t.getByLabel('Khi trùng ngày với dịp khác').selectOption('xen');
  k('G2 chọn xen kẽ → lưu xen', (await luu())[0].xen === 'xen');
  await anh(t, 'bang_sua');
  await t.getByText('‹ Danh sách dịp').click(); await t.getByText('+ Thêm dịp').click();
  await t.getByLabel('Tên dịp (hiện ở nhãn banner)').fill('Trung thu'); await t.getByLabel('Bật từ ngày').fill('2027-09-10'); await t.getByLabel('Đến hết ngày').fill('2027-09-15');
  await t.locator('[data-anh-dip=anhMo] input[type=file]').setInputFiles(path.join(GOC, 'public/anh/tet/man_mo_a.webp')); await t.waitForTimeout(400);
  const moi = (await luu())[1];
  k('G3 thêm dịp mới: tên, ngày, ảnh; App tự nhận nền sáng → chữ tối', (await luu()).length === 2 && moi.ten === 'Trung thu' && moi.tu === '2027-09-10' && moi.anhMo !== '' && moi.nen === 'sang');
  await t.locator('[data-anh-dip=anhGoc] input[type=file]').setInputFiles(path.join(GOC, 'public/anh/tet/man_mo_a.webp')); await t.waitForTimeout(400);
  k('G4 hình góc có nền đặc → nhắc dùng PNG tách nền', /nền đặc/.test(await t.locator('[data-anh-dip=anhGoc]').innerText()));
  k('G4 bảng sửa 390 px không tràn ngang', await t.evaluate(() => document.documentElement.scrollWidth <= 390));
  await t.getByText('‹ Danh sách dịp').click();
  const xoa = t.locator('[data-dip="0"] .cs-go button').nth(2); await xoa.click();
  const con = (await luu()).length; await xoa.click();
  k('G5 xoá phải bấm hai lần', con === 2 && (await luu()).length === 1 && (await luu())[0].ten === 'Trung thu');
  // Trong khung sửa chung của /admin (CheDoSuaBang): thiếu ảnh màn mở → không Lưu được + nêu lý do; mở dịp → trang mặc thử
  const goiB = (await esbuild.build({ stdin: { contents: `import { createRoot } from 'react-dom/client'; import Bang from './components/CheDoSuaBang.jsx'; import { DANH_MUC } from './noiDung/nd/index.js';
    window.__ve = (v) => { const e = document.createElement('div'); document.body.replaceChildren(e); createRoot(e).render(<Bang m={DANH_MUC.find((m) => m.khoa === 'dip.ds')} nhap={{ gia_tri: v, luc: '', nguoi: '' }} soBan={1} coSua khiGo={(x) => { window.__go = x; }} khiDaLuu={() => {}} bao={() => {}} dong={() => {}} />); };`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' }, bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent', loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } })).outputFiles[0].text;
  await t.addScriptTag({ content: goiB });
  await t.evaluate((v) => window.__ve(v), [{ ...DIP, anhMo: '' }]); await t.waitForSelector('.cs-next');
  k('G7 khung /admin: thiếu ảnh màn mở → nút Lưu mờ + nói lý do', (await t.locator('.cs-next').isDisabled()) && /thiếu ảnh màn mở/.test(await t.locator('body').innerText()));
  await t.evaluate((v) => window.__ve(v), [DIP]); await t.waitForTimeout(200); await t.getByText('Sửa', { exact: true }).click();
  k('G7 đủ → Lưu được; mở dịp → trang mặc thử', !(await t.locator('.cs-next').isDisabled()) && (await t.evaluate(() => window.__go))[0].che === 'bat');
  k('G6 bảng sửa: không lỗi JS', loi.length === 0, loi[0]);
  await trinh.close();
}
