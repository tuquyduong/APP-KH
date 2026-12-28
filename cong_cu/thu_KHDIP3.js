#!/usr/bin/env node
// THỬ KH-DIP-3 — 21 áo dịp lễ có sẵn: đúng ngày mọi năm, trùng ngày, chữ + ảnh + bật tắt ở /admin, ngày sale mặc định tắt, Hồ Gươm, tệp lịch cho màn khách.
// Phần 1: hàm thuần + danh mục · Phần 2: App thật trong Chromium. KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA. LUU_ANH_DIR=<thư mục> → lưu ảnh từng dịp.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const coTep = (u) => fs.existsSync(path.join(GOC, 'public', u));
const NGAY = { ongTao: '2027-01-30', valentine: '2027-02-14', ramGieng: '2027-02-20', thayThuoc: '2027-02-27', phuNu83: '2027-03-08', gioTo: '2027-04-16', le304: '2027-04-30', ngayMe: '2027-05-09', thieuNhi: '2027-06-01', doanNgo: '2027-06-09', ngayBo: '2027-06-20',
  giaDinh: '2027-06-28', vuLan: '2027-08-16', quocKhanh: '2027-09-02', trungThu: '2027-09-15', phuNu2010: '2027-10-20', halloween: '2027-10-31', nhaGiao: '2027-11-20', quanDoi: '2027-12-22', noel: '2027-12-25', sale: '2027-07-07' };

(async () => {
  const D = await nap('src/dipLe.js'), N = await nap('src/noiDung/nd.js'), { DANH_MUC } = await nap('src/noiDung/nd/index.js'), { HO_GUOM } = await nap('src/noiDung/nd/dipCoSan.js');
  const S = D.DIP_SAN || [], muc = (x) => DANH_MUC.find((y) => y.khoa === x), dip = (m) => S.find((x) => x.ma === m) || { tu: '', den: '' };
  const bat = (d, nam) => { const o = []; for (let i = 0; i < 366; i++) { const x = new Date(Date.UTC(nam, 0, 1 + i)).toISOString().slice(0, 10); if (x.startsWith(String(nam)) && D.trongDip(d, x)) o.push(x); } return o; };
  const moiDip = [...S.map((x) => ({ ...x, che: x.tat ? 'tat' : 'lich' })), { ...D.DUONG_LICH }, { ma: 'tet', che: 'lich' }];
  const ma = (x, ds = moiDip) => (D.chonDip(ds, x) || {}).ma || null;
  console.log('Phần 1 — hàm thuần');
  k('A1 đủ 21 dịp; đúng ngày chính lễ 2027 thì đúng áo đó', S.length === 21 && Object.entries(NGAY).every(([m, x]) => m === 'sale' || ma(x) === m), Object.entries(NGAY).filter(([m, x]) => ma(x) !== m).join(' '));
  k('A2 theo âm, 10 năm: Ông Táo 22–23 Chạp, rằm tháng Giêng, Giỗ Tổ, Đoan Ngọ, Vu Lan, Trung thu đúng ngày âm', S.length > 0 && Array.from({ length: 10 }, (_, i) => 2027 + i).every((n) => Object.entries({ ongTao: '23/12', ramGieng: '15/1', gioTo: '10/3', doanNgo: '5/5', vuLan: '15/7', trungThu: '15/8' }).every(([m, am]) => { const o = bat(dip(m), n), khoang = o.filter((x, i) => !i || Date.parse(x) - Date.parse(o[i - 1]) > 864e5).length, dai = (Date.parse(dip(m).den) - Date.parse(dip(m).tu)) / 864e5 + 1;
    return o.length > 0 && o.every((x) => { const a = D.amLich(x); return !a.leap; }) && o.length === dai * khoang && khoang <= 2 && o.some((x) => { const a = D.amLich(x); return `${a.d}/${a.m}` === am; }); })));
  const cnDung = (m, thang, thu) => Array.from({ length: 20 }, (_, i) => 2027 + i).every((n) => { const o = bat(dip(m), n), d = new Date(o[1] + 'T00:00:00Z'); return o.length === 2 && d.getUTCDay() === 0 && d.getUTCMonth() + 1 === thang && Math.ceil(d.getUTCDate() / 7) === thu; });
  k('A3 Ngày của Mẹ = Chủ nhật thứ hai tháng 5, Ngày của Bố = Chủ nhật thứ ba tháng 6, 20 năm liền, kèm đúng một ngày trước', cnDung('ngayMe', 5, 2) && cnDung('ngayBo', 6, 3));
  k('A4 ngày sale: 2/2 … 12/12, không có 1/1; số tự viết', bat(dip('sale'), 2027).length === 11 && !D.trongDip(dip('sale'), '2027-01-01') && D.soSale('2027-03-03T09:00:00') === '3.3' && D.soSale('2027-12-12') === '12.12' && D.soSale('2027-03-04') === '' && D.soSale('') === '');
  k('A5 trùng ngày: 23 Chạp là Ông Táo, 24 Chạp sang áo Tết; Valentine giữa Tết vẫn hiện, hôm sau về Tết; 21–22/12 Quân đội, 23/12 Noel', ma('2027-01-31') === 'tet' && ma('2027-02-12') === 'tet' && ma('2027-02-15') === 'tet' && ma('2027-12-20') === 'noel' && ma('2027-12-21') === 'quanDoi' && ma('2027-12-23') === 'noel');
  k('A6 ngày thường không áo; Tết Dương lịch vẫn 30/12 → 02/01', ['2027-01-15', '2027-03-20', '2027-07-15', '2027-11-11', '2027-12-29'].every((x) => ma(x) === null) && ma('2027-12-30') === 'duongLich' && ma('2028-01-02') === 'duongLich');
  k('A7 ngày sale MẶC ĐỊNH TẮT (chỉ bật khi có chương trình thật); 20 dịp còn lại mặc định bật', muc('hien.dip.sale')?.macDinh === false && S.filter((x) => x.ma !== 'sale').every((x) => muc(`hien.dip.${x.ma}`)?.macDinh === true));
  const rieng = { ten: 'Noel quán', tu: '2027-12-10', den: '2027-12-26', lap: 'd', che: 'lich' }, tetDs = moiDip.filter((x) => x.ma === 'tet' || x.ma === 'duongLich'), sanDs = moiDip.filter((x) => !tetDs.includes(x)), ao = (x, r = [rieng]) => D.chonAo(r, tetDs, sanDs, x);
  k('A9 dịp chủ quán tự thêm DÀI hơn cũng thắng dịp có sẵn; ngoài ngày của nó thì về dịp có sẵn; đặt "tắt" thì thôi', ao('2027-12-24') === rieng && ao('2027-12-22') === rieng && ao('2027-03-08').ma === 'phuNu83' && ao('2027-12-24', [{ ...rieng, che: 'tat' }]).ma === 'noel' && ao('2027-02-05').ma === 'tet');
  k('A11 dịp của quán đặt "xen kẽ" → thay nhau từng ngày với dịp có sẵn', new Set(['2027-12-23', '2027-12-24', '2027-12-25'].map((x) => ao(x, [{ ...rieng, xen: 'xen' }]).ten)).size === 2);
  k('A10 năm 2054 (LUNAR trả ngày âm 0): tính xong, không lặp mãi', ['2054-05-07', '2054-05-09'].every((x) => ma(x) === null || typeof ma(x) === 'string'));
  k('A8 dịp chủ quán tự thêm ngắn ngày hơn vẫn thắng dịp có sẵn', (D.chonDip([{ ten: 'Tự thêm', tu: '2027-12-24', den: '2027-12-24', lap: '1', che: 'lich' }, ...moiDip], '2027-12-24') || {}).ten === 'Tự thêm');
  const anhMuc = (m) => ['anhMo', 'anhNgang', 'anhLon', 'anhGoc', 'anhThe', 'anhNha', 'anhKhac'].map((t) => muc(`dip.${m}.${t}`));
  k('B1 danh mục hợp lệ; mỗi dịp (và Hồ Gươm) đủ bảy ảnh có tệp thật', N.kiemDanhMuc(DANH_MUC).length === 0 && S.length > 0 && [...S, HO_GUOM].every((x) => anhMuc(x.ma).every((y) => y && coTep(y.macDinh))) && S.every((x) => !x.roi.startsWith('/') || coTep(x.roi)));
  k('B2 lời chúc, dòng nhỏ, nhãn sửa được, nằm trong giới hạn; ngày sale giữ chỗ điền {so}', S.length > 0 && S.every((x) => ['chuc', 'nho', 'nhan'].every((t) => { const y = muc(`dip.${x.ma}.${t}`); return y && y.macDinh && y.macDinh.length <= y.toiDa; })) && N.hopLe(muc('dip.sale.chuc'), 'Sale {so} rồi') && !N.hopLe(muc('dip.sale.chuc'), 'Sale rồi'));
  k('B3 ảnh màn mở không quá nặng (dọc và ngang ≤ 160 KB, ảnh lớn ≤ 80 KB)', S.length > 0 && [...S, HO_GUOM].every((x) => anhMuc(x.ma).every((y, i) => fs.statSync(path.join(GOC, 'public', y.macDinh)).size <= (i < 2 ? 160e3 : 80e3))));
  k('B4 Tết Dương lịch mặc định dùng hình Hồ Gươm (chủ quán chọn 28.12.2026 13:10)', muc('dip.duongLich.hoGuom')?.macDinh === true);
  const css = docTho('src/giaoDien/dip_tet.css'), cd = new Set(S.map((x) => x.cd));
  k('B5 mọi kiểu chuyển động có luật trong CSS; máy bật giảm chuyển động → hình góc và nút đứng yên', S.length > 0 && [...cd].every((x) => x === 'roi' || css.includes(`data-dip-cd="${x}"`)) && /prefers-reduced-motion:reduce\)\{ html\.dip-tet\[data-dip-cd\]/.test(css));
  const L = require('./tao_lich_dip.js');
  k('C1 public/dip-le.json khớp mã (sửa dịp thì chạy lại cong_cu/tao_lich_dip.js)', docTho('public/dip-le.json') === L.chu(await L.taoLich()));
  const J = JSON.parse(docTho('public/dip-le.json') || '{"dip":[]}');
  k('C2 tệp lịch: 23 áo, ảnh có thật, ngày sale tắt, không giá, không số điện thoại', J.dip.length === 23 && J.dip.every((x) => coTep(x.anh_nen) && coTep(x.anh_goc) && coTep(x.anh_roi) && x.ngay.length > 0) && J.dip.find((x) => x.ma === 'sale').bat === false && !/\d{9,}|\d\.?000/.test(JSON.stringify(J)));
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này'); else await trinhDuyet(pw, S, N, DANH_MUC);
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw, S, N, DANH_MUC) {
  const esbuild = require('esbuild');
  const goi = (await esbuild.build({ stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' }, bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } })).outputFiles[0].text;
  const cssTron = (f) => docTho(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const quet = (d) => fs.readdirSync(path.join(GOC, d), { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? quet(path.posix.join(d, x.name)) : /\.jsx?$/.test(x.name) ? [path.posix.join(d, x.name)] : []));
  const tep = new Set([...docTho('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => 'src/' + m[1]));
  for (const f of quet('src')) for (const m of docTho(f).matchAll(/import '(\.{1,2}\/(?:[\w-]+\/)*giaoDien\/[\w-]+\.css)'/g)) tep.add(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])));
  const HTML = docTho('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${[...tep].map(cssTron).join('\n')}</style></head>`);
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  async function mo(ten, { bay, nd = {}, manDau = false, daXem = '', rong = 390, cao = 844, giam = false }, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: cao }, timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: giam ? 'reduce' : 'no-preference' });
    // Màn mở hiện trước khi POS trả giờ → lấy đồng hồ máy: dời đồng hồ trình duyệt tới đúng ngày cần thử
    await ctx.addInitScript((moc) => { const G = Date, lech = moc - G.now(); window.Date = class extends G { constructor(...a) { if (a.length) super(...a); else super(G.now() + lech); } static now() { return G.now() + lech; } }; }, Date.parse(bay + '+07:00'));
    await ctx.addInitScript(({ nd, manDau, daXem }) => { if (daXem) localStorage.setItem('kh_ngay_man_dau', daXem); localStorage.setItem('kh_token', 'tok-A'); localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 1, gia_tri: nd })); if (!manDau) localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); }, { nd, manDau, daXem });
    const xin = [];
    await ctx.route('http://kh.test/**', (r) => {
      const p = new URL(r.request().url()).pathname, json = (o) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(o) }); xin.push(p);
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p.startsWith('/api/kh')) {
        const d = p.slice(7);
        if (d === '/toi') return json({ success: true, khach: { sdt: '0900000000', ten: 'Linh', ngay_tao: '2026-11-01T08:00:00', xung_ho: 'chi', dia_chi: null, qr: 'QR', hang: null } });
        if (d === '/gio-hoat-dong') return json({ success: true, bay_gio: bay, dang_mo: true, nhan_don: true, hom_nay: null, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
        if (d === '/menu') return json({ success: true, data: [], nhu_cau_ds: [], topping_toi_da_phan: 10, nhom_ds: [], o_co_dinh: { tat_ca: null, nap: null, the: null } });
        if (d === '/voucher') return json({ success: true, data: [], ma_khach_moi: [] });
        return json({ success: true, trang: 1, con_nua: false, data: [], points: 0, history: [], dang_chay: false, mon: [] });
      }
      if (/\.[a-z0-9]+$/.test(p)) { try { return r.fulfill({ ...(p.endsWith('.svg') ? { contentType: 'image/svg+xml' } : {}), body: fs.readFileSync(path.join(GOC, 'public', decodeURIComponent(p))) }); } catch { return r.fulfill({ status: 404, body: '' }); } }
      return r.fulfill({ contentType: 'text/html', body: HTML });
    });
    const t = await ctx.newPage(), loi = []; t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(6000);
    try { await t.goto('http://kh.test/trangchu'); await t.waitForSelector(manDau ? '#splashOverlay' : '#home .topbar'); await t.waitForTimeout(700); await chay(t, xin); }
    catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
    if (loi.length) k(`ca ${ten}: không lỗi JS`, false, loi[0]);
  }
  const anh = (t, ten) => (process.env.LUU_ANH_DIR ? t.screenshot({ path: path.join(process.env.LUU_ANH_DIR, ten + '.png') }) : null);
  const md = (x) => DANH_MUC.find((y) => y.khoa === x).macDinh, h = (t, f) => t.evaluate(f);
  for (const d of S) {
    const nd = d.tat ? { [`hien.dip.${d.ma}`]: true } : {}, chuc = md(`dip.${d.ma}.chuc`).replace('{so}', '7.7');
    await mo(d.ma, { bay: `${NGAY[d.ma]}T09:00:00`, nd }, async (t, xin) => {
      const o = await h(t, () => { const e = document.documentElement, g = (s, p) => { const x = document.querySelector(s); return x ? getComputedStyle(x, p) : {}; };
        return { cl: e.className, mau: e.dataset.dipMau, cd: e.dataset.dipCd, chao: (document.querySelector('#home .tet-chao') || {}).innerText, nhan: (document.querySelector('.tet-nhan') || {}).textContent, lon: (document.querySelector('#home .today.photo .t-bg img') || {}).currentSrc || '', khoaLon: (document.querySelector('#home .today.photo .t-bg') || { dataset: {} }).dataset.nd, hoa: g('.tabbar .tab.active', '::after').backgroundImage, tran: document.documentElement.scrollWidth > innerWidth }; });
      k(`D [${d.ma}] ${NGAY[d.ma]}: đủ chín chỗ + ảnh lớn, đúng màu, chuyển động, lời chúc, nhãn, hình nút; không tràn ngang`, ['manMo', 'goc', 'chao', 'banner', 'the', 'nen', 'roi', 'tab', 'nut', 'hoa', 'lon'].every((c) => o.cl.includes(`tetco-${c}`)) && o.mau === d.mau && o.cd === d.cd
        && o.chao === `${chuc} — ${md(`dip.${d.ma}.nho`)}` && o.nhan === md(`dip.${d.ma}.nhan`).replace('{so}', '7.7') && o.lon.includes(`${d.anh}_lon`) && o.khoaLon === `dip.${d.ma}.anhLon` && o.hoa.includes(`${d.anh}_nha`) && !o.tran, JSON.stringify(o));
      k(`D [${d.ma}] không tải ảnh của dịp khác`, xin.filter((p) => p.startsWith('/anh/dip/')).every((p) => p.includes(`/${d.anh}_`) || p === d.roi), xin.filter((p) => p.startsWith('/anh/dip/')).join(' '));
      await anh(t, `${d.ma}_nha`);
    });
  }
  for (const [d, rong, cao] of S.flatMap((x) => [[x, 390, 844], [x, 1280, 800]]).concat([[S.find((x) => x.ma === 'phuNu83'), 360, 640], [S.find((x) => x.ma === 'phuNu83'), 820, 1180], [S.find((x) => x.ma === 'trungThu'), 1024, 768]])) {
    await mo(`man-mo-${d.ma}-${rong}`, { bay: `${NGAY[d.ma]}T09:00:00`, manDau: true, rong, cao, nd: { [`hien.dip.${d.ma}`]: true } }, async (t) => {
      await t.waitForSelector('#splashOverlay .tet-mo', { state: 'attached' });
      const o = await h(t, () => { const g = (s) => document.querySelector('#splashOverlay ' + s).getBoundingClientRect(), w = [...document.querySelectorAll('#splashOverlay .e3-w')].map((e) => e.getBoundingClientRect()), l = g('.e3-em img'), c = document.querySelector('#splashOverlay .tet-chuc'), r = document.createRange(); r.selectNodeContents(c); const q = r.getBoundingClientRect(), m = g('.tet-mo');
        return { logo: (l.left + l.right) / 2, ten: (w[0].left + w[w.length - 1].right) / 2, chuc: (q.left + q.right) / 2, trong: q.left >= 0 && q.right <= innerWidth && l.top > 0 && q.bottom < innerHeight, phai: q.right, kin: m.left <= 0 && m.right >= innerWidth && m.bottom >= innerHeight, chu: c.innerText, sang: c.classList.contains('nen-sang'), nen: getComputedStyle(document.querySelector('.tet-mo')).backgroundImage, lot: getComputedStyle(document.querySelector('.tet-mo'), '::after').display, w: innerWidth }; });
      const ngangMan = rong > cao;
      k(`E [${d.ma} ${rong}×${cao}] nền ${ngangMan ? 'ngang' : 'dọc'} phủ kín, không lớp lót; logo, tên, lời chúc thẳng một trục và nằm trong màn`, o.kin && o.lot === 'none' && o.nen.includes(`${d.anh}_${ngangMan ? 'ngang' : 'mo'}`) && Math.abs(o.logo - o.ten) < 2 && Math.abs(o.logo - o.chuc) < 2 && o.trong && o.sang === !d.toi, JSON.stringify(o));
      if (ngangMan && !d.giua) k(`E [${d.ma} ${rong}] cụm chữ ở nửa trái, không lấn sang hình`, o.phai <= o.w * 0.5, String(o.phai));
      if (process.env.LUU_ANH_DIR) { await t.waitForTimeout(3900); await anh(t, `${d.ma}_mo_${rong}`); }
    });
  }
  for (const d of S) for (const [rong, cao] of [[320, 568], [375, 667], [540, 720], [768, 1024]]) await mo(`thap-${d.ma}-${rong}`, { bay: `${NGAY[d.ma]}T09:00:00`, manDau: true, rong, cao, nd: { [`hien.dip.${d.ma}`]: true } }, async (t) => {
    await t.waitForSelector('#splashOverlay .tet-chuc', { state: 'attached' });
    const o = await h(t, () => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#splashOverlay .tet-chuc')); const q = r.getBoundingClientRect(); return { day: q.bottom / innerHeight, dinh: document.querySelector('#splashOverlay .e3-em img').getBoundingClientRect().top, hinh: q.bottom / Math.max(innerHeight, innerWidth * 1376 / 768) }; });
    k(`E2 [${d.ma} ${rong}×${cao}] máy thấp: lời chúc nằm trong 41% trên của HÌNH (hình neo mép trên) (không chạm hình), logo không bị cắt`, o.hinh <= 0.41 && o.dinh >= 0, JSON.stringify(o));
    if (process.env.LUU_ANH_DIR) { await t.waitForTimeout(3900); await anh(t, `${d.ma}_mo_${rong}`); }
  });
  for (const [ten, xem, nay, he] of [['tao-tet', '2027-01-30', '2027-01-31', undefined], ['quandoi-noel', '2027-12-22', '2027-12-23', undefined], ['noel-hai-ngay', '2027-12-23', '2027-12-25', '2'], ['tet-hai-ngay', '2027-02-01', '2027-02-05', '2']]) await mo(`nhip-${ten}`, { bay: `${nay}T09:00:00`, manDau: true, daXem: xem }, async (t) => {
    const co = await h(t, () => document.querySelector('#splashOverlay').outerHTML.match(/data-he="(\d)"/)?.[1]);
    k(`E3 [${ten}] xem ${xem}, mở lại ${nay}: màn mở ${he ? 'chạy nhanh (cùng dịp)' : 'đủ dài (áo mới)'}`, (co === '1' ? undefined : co) === he, String(co));
  });
  const cl = (t) => h(t, () => document.documentElement.className);
  await mo('sale-mac-dinh', { bay: '2027-07-07T09:00:00' }, async (t) => { k('F1 7/7, chưa bật ngày sale → ngày thường', !/dip-tet/.test(await cl(t))); });
  await mo('tat', { bay: '2027-02-14T09:00:00', nd: { 'hien.dip.valentine': false, 'hien.dip.tet': false } }, async (t) => { k('F2 tắt Valentine và áo Tết ở /admin → ngày thường', !/dip-tet/.test(await cl(t))); });
  await mo('sua-chu', { bay: '2027-12-25T09:00:00', nd: { 'dip.noel.chuc': 'Noel ấm áp', 'dip.noel.nho': 'Quán chúc chị', 'hien.dip.anhLon': false } }, async (t) => { k('F3 sửa chữ ở /admin → Trang chủ đổi theo; tắt ảnh lớn → giữ ảnh thường', (await t.locator('#home .tet-chao').innerText()) === 'Noel ấm áp — Quán chúc chị' && !/tetco-lon/.test(await cl(t))); });
  await mo('duong-lich', { bay: '2026-12-31T09:00:00', nd: { 'dip.duongLich.hoGuom': false } }, async (t) => { k('F4 31/12 tắt Hồ Gươm ở /admin: về áo đỏ son, không bố cục mới', /dip-tet/.test(await cl(t)) && (await h(t, () => document.documentElement.dataset.dipCd)) === undefined); });
  await mo('ho-guom', { bay: '2026-12-31T09:00:00' }, async (t) => { k('F5 31/12 mặc định Hồ Gươm: hình mới, chữ Năm mới giữ nguyên', (await t.locator('#home .tet-chao').innerText()) === md('dip.duongLich.chao') && (await h(t, () => document.querySelector('#home .today.photo .t-bg img').currentSrc)).includes('duong_lich_lon')); await anh(t, 'hoguom_nha'); });
  await mo('giam-chuyen-dong', { bay: '2027-12-25T09:00:00', giam: true }, async (t) => { k('F6 máy bật giảm chuyển động: không hình rơi, hình góc đứng yên', await h(t, () => getComputedStyle(document.querySelector('.tet-roi')).display === 'none' && getComputedStyle(document.querySelector('.screen.active'), '::after').animationName === 'none')); });
  await mo('bam-duoc', { bay: '2027-12-25T09:00:00' }, async (t) => { await t.locator('.tabbar .tab').nth(3).click(); await t.waitForTimeout(500); k('F7 áo không chặn bấm: sang Ưu đãi được, hình nút đổi loại', (await h(t, () => document.querySelector('.tabbar .tab.active').getAttribute('aria-current'))) === 'page' && (await h(t, () => getComputedStyle(document.querySelector('.tabbar .tab.active'), '::after').backgroundImage)).includes('noel_khac')); });
  await trinh.close();
}
