#!/usr/bin/env node
// THỬ KH-ADMIN-3a — nút "✎ Chỉnh sửa App" ở Tài khoản nhớ theo MÁY (chủ quán 26.12 19:37: không nối tài khoản khách với quầy); danh sách có trường thêm về sau; ảnh ngang rộng hơn 1080.
// Phần 1 (luôn chạy): nạp thẳng khoNoiDung.js, nd.js với kho giả. Phần 2: App thật trong Chromium. Chạy: node cong_cu/thu_KHADMIN3A.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); } };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch((e) => ({ loi: String(e && e.message) }));
const khoGia = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x), clear: () => m.clear(), _m: m }; };
const DAU = 'kh_may_quan_tri';

(async () => {
  globalThis.localStorage = khoGia(); globalThis.sessionStorage = khoGia();
  globalThis.document = { visibilityState: 'visible', addEventListener: () => {}, querySelector: () => null };
  let tra = { status: 200, body: { success: true, ve: 've-bi-mat', het_han: '2026-12-27T08:00:00', quyen: ['nd_sua'], nguoi: { ten_dang_nhap: 'chuquan' } } };
  globalThis.fetch = async () => ({ ok: tra.status < 300, status: tra.status, json: async () => tra.body });
  const KN = await nap('src/noiDung/khoNoiDung.js'), ND = await nap('src/noiDung/nd.js'), LM = await nap('src/luuMay.js');
  const may = KN.mayQuanTri || (() => undefined), quen = KN.quenMayQuanTri || (() => {});

  console.log('A. Dấu "máy của người quản trị"');
  k('A1 máy khách bình thường: không có dấu', may() === false);
  const dung = tra; tra = { status: 401, body: { error: 'Sai', code: 'SAI_DANG_NHAP' } };
  await KN.dangNhapQT('chuquan', 'mk-sai').catch(() => {});
  k('A2 đăng nhập quản trị SAI → không ghi dấu', may() === false);
  tra = dung; await KN.dangNhapQT('chuquan', 'mk-rat-bi-mat');
  k('A3 đăng nhập quản trị đúng → có dấu, giá trị chỉ là "1" (không vé, tên, mật khẩu trong localStorage)', may() === true && localStorage.getItem(DAU) === '1' && !/ve-bi-mat|chuquan|mk-/.test([...localStorage._m.values()].join()));
  let ve = 0; KN.datKhiHetVe(() => { ve++; }); tra = { status: 401, body: { error: 'Hết hạn', code: 'CHUA_DANG_NHAP' } };
  await KN.layNhap().catch(() => {});
  k('A4 vé hết hạn → mất vé nhưng GIỮ dấu (lần sau vẫn thấy nút, vẫn phải nhập mật khẩu)', ve === 1 && !KN.coVe() && may() === true);
  tra = dung; await KN.dangNhapQT('chuquan', 'x'); KN.thoatQuanTri();
  k('A5 "✕ Thoát" trên thanh sửa → mất vé, giữ dấu', !KN.coVe() && may() === true);
  LM.xoaTatCa(localStorage); LM.doiKhach('0900000001', localStorage); LM.doiKhach('0900000002', localStorage);
  k('A6 khách đăng xuất / đổi khách trên máy đó → dấu không đổi; dấu không nằm trong dữ liệu khách', may() === true && !LM.KHOA_DU_LIEU.includes(DAU));
  quen();
  k('A7 "Thoát quản trị" ở /admin → xoá dấu', may() === false && !!KN.quenMayQuanTri && /thoatQuanTri\(\); quenMayQuanTri\(\);/.test(doc('src/pages/QuanTri.jsx')));
  const that = globalThis.localStorage; globalThis.localStorage = { getItem() { throw new Error('chặn'); }, setItem() { throw new Error('chặn'); }, removeItem() { throw new Error('chặn'); } };
  let vo = false; try { await KN.dangNhapQT('chuquan', 'x'); quen(); } catch { vo = true; }
  k('A8 kho máy bị chặn (cửa sổ riêng tư) → đăng nhập vẫn chạy, chỉ không nhớ', !vo && may() === false && KN.coVe());
  globalThis.localStorage = that; KN.thoatQuanTri();
  { // Back về trang "đông": lúc rời đi đã bật sửa thì phải tải lại (soát độc lập: đặt đơn, nhận điểm bị chặn mà không thấy thanh sửa)
    const nghe = []; let taiLai = 0; globalThis.addEventListener = (t, f) => { if (t === 'pageshow') nghe.push(f); }; const viTri = globalThis.location; globalThis.location = { reload: () => { taiLai++; }, pathname: '/', search: '' };
    tra = dung; await KN.dangNhapQT('chuquan', 'x'); KN.batDauNoiDung(); const ban = (p) => nghe.forEach((f) => f({ persisted: p }));
    ban(true); const truoc = taiLai; KN.batSua(true); ban(false); const thuong = taiLai; ban(true); const dong = taiLai; KN.thoatQuanTri(); ban(true);
    k('A10 Back về trang đông đang bật sửa → tải lại; trang khách / mở thường → không', nghe.length === 1 && truoc === 0 && thuong === 0 && dong === 1 && taiLai === 1, JSON.stringify([nghe.length, truoc, thuong, dong, taiLai]));
    delete globalThis.addEventListener; globalThis.location = viTri; }
  const nut = doc('src/components/NutSuaApp.jsx');
  k('A9 nút ở cả Tài khoản và Tài khoản khi chưa đăng nhập khách; ẩn trong App iPhone', [doc('src/pages/TaiKhoan.jsx'), doc('src/pages/TaiKhoanVangLai.jsx')].every((x) => /<NutSuaApp \/>/.test(x)) && /trongAppIphone\(\)/.test(nut));

  console.log('B. Danh sách có trường thêm về sau (Áo dịp lễ xin)');
  const m = { khoa: 'x.ds', man: 'x', ten: 'x', loai: 'danhsach', truong: { ten: 'chu', anh: 'anh', anhNgang: 'anhTrong' }, truongThem: ['anhNgang'], macDinh: [] };
  const cu = [{ ten: 'Tết', anh: '/anh/a.webp' }];
  k('B1 danh sách đã lưu (chưa có trường mới) vẫn dùng được', ND.hopLe(m, cu));
  k('B2 không khai truongThem → thiếu trường vẫn là hỏng như cũ', !ND.hopLe({ ...m, truongThem: undefined }, cu));
  k('B3 thiếu trường KHÁC, hoặc trường mới sai (ảnh ngoài) → vẫn hỏng', !ND.hopLe(m, [{ anh: '/anh/a.webp' }]) && !ND.hopLe(m, [{ ...cu[0], anhNgang: 'https://evil.test/a.png' }]) && ND.hopLe(m, [{ ...cu[0], anhNgang: '' }]));
  k('B4 hai dòng chỉ khác nhau ở "thiếu" và "trống" → coi là trùng', !ND.hopLe(m, [cu[0], { ...cu[0], anhNgang: '' }]));
  k('B5 kiemDanhMuc bắt khai sai: trường lạ, ảnh bắt buộc, khoá cấu trúc', ND.kiemDanhMuc([m]).length === 0 && ND.kiemDanhMuc([{ ...m, truongThem: ['la'] }]).length > 0 && ND.kiemDanhMuc([{ ...m, truongThem: ['anh'] }]).length > 0 && ND.kiemDanhMuc([{ ...m, khoaCauTruc: ['ten'], truongThem: ['ten'] }]).length > 0);
  { // ndDs đọc qua danh mục thật: mượn một mục danh sách, khai thêm trường rồi trả lại
    const DM = (await nap('src/noiDung/nd/index.js')).DANH_MUC, g = DM.find((x) => x.khoa === 'goiY.mon'), tr = g.truong;
    g.truong = { ...tr, them: 'chu' }; g.truongThem = ['them'];
    ND.datBanNoiDung({ so_ban: 9, gia_tri: { 'goiY.mon': [{ ma: 'A' }] } });
    const v = ND.ndDs('goiY.mon');
    k('B6 màn hình đọc ra: dòng cũ có trường mới = chuỗi rỗng; hai lần đọc cùng một mảng', v.length === 1 && v[0].ma === 'A' && v[0].them === '' && ND.ndDs('goiY.mon') === v, JSON.stringify(v));
    g.truong = tr; delete g.truongThem; ND.datBanNoiDung(null);
  }

  console.log('Phần 2 — Chromium');
  let pw = null; try { pw = process.env.KHONG_TRINH_DUYET === '1' ? null : require('playwright'); } catch { /* không có */ }
  if (!pw) console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 hoặc không có Playwright');
  else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const goi = async (contents, dir) => (await esbuild.build({ stdin: { contents, resolveDir: path.join(GOC, dir), loader: 'jsx' }, bundle: true, write: false, format: 'iife', globalName: 'M', jsx: 'automatic', logLevel: 'silent', loader: { '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } })).outputFiles[0].text;
  const app = await goi("import './main.jsx';", 'src'), nen = await goi("export { nenAnh } from './components/CheDoSuaBang.jsx';", 'src');
  const cssTron = (f) => doc(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const css = [...doc('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((x) => cssTron('src/' + x[1])).join('\n');
  const HTML = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const mo = async (rong, gieo) => {
    const ctx = await b.newContext({ viewport: { width: rong, height: 800 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((g) => { if (sessionStorage.getItem('gieo')) return; sessionStorage.setItem('gieo', '1'); localStorage.setItem('kh_ngay_man_dau', new Date().toLocaleDateString('en-CA')); for (const [x, v] of Object.entries(g.l || {})) localStorage.setItem(x, v); for (const [x, v] of Object.entries(g.s || {})) sessionStorage.setItem(x, v); }, gieo);
    await ctx.route('http://kh.test/**', (r) => {
      const u = new URL(r.request().url()), p = u.pathname, j = (o, status = 200) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: app });
      if (p === '/api/nd/nhap') return j({ success: true, so_ban: 0, nhap: [] });
      if (p.startsWith('/api/nd/')) return j({ success: true, khong_doi: true, so_ban: 0 });
      if (p === '/api/kh/toi' && /tok-A/.test(r.request().headers().authorization || '')) return j({ success: true, khach: { sdt: '0900000001', ten: 'Khách Thử', xung_ho: 'chi', hang: null, so_du_vi: 0, dong_y_phien_ban: 9999 } });
      if (p.startsWith('/api/kh')) return j({ success: true, data: [], ma_khach_moi: [], points: 0, history: [], bay_gio: '2026-12-26T20:00:00', dang_mo: true, nhan_don: true });
      return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
    });
    const t = await ctx.newPage(); const loi = []; t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(6000);
    return { t, ctx, loi };
  };
  const NUT = '.nut-sua-app', duong = (t) => t.evaluate(() => location.pathname + location.search);
  const vao = async (t) => { await t.goto('http://kh.test/taikhoan'); await t.locator('#account h1').first().waitFor(); await t.waitForTimeout(300); };
  { const { t, ctx, loi } = await mo(390, {}); await vao(t); k('C1 máy khách: Tài khoản không có nút, không lỗi trang', (await t.locator(NUT).count()) === 0 && !loi.length, loi[0]); await ctx.close(); }
  { const { t, ctx } = await mo(390, { l: { [DAU]: '1' } }); await vao(t);
    k('C2 máy có dấu, chưa đăng nhập khách → có đúng một nút', (await t.locator(NUT).count()) === 1);
    if (process.env.LUU_ANH) await t.screenshot({ path: path.join(process.env.LUU_ANH, 'tai_khoan_vang_lai_390.png') });
    await t.click(NUT).catch(() => {}); await t.waitForTimeout(400);
    k('C3 chưa có vé → màn đăng nhập quản trị, xong sẽ vào Trang chủ để sửa', (await duong(t)) === '/admin?tiep=%2Ftrangchu' && (await t.locator('#qt-dang-nhap').count()) === 1, await duong(t)); await ctx.close(); }
  for (const rong of [360, 768, 1280]) {
    const { t, ctx, loi } = await mo(rong, { l: { [DAU]: '1', kh_token: 'tok-A' }, s: { nd_ve: JSON.stringify({ ve: 'v', quyen: ['nd_sua', 'nd_cap_nhat'], nguoi: {} }) } }); await vao(t); await t.locator('.tk-ten').first().waitFor().catch(() => {});
    const o = await t.locator(NUT).first().boundingBox().catch(() => null);
    const tran = await t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    k(`C4 đã đăng nhập khách, màn ${rong}: một nút, cao ≥ 44, nằm trong màn, không tràn ngang`, !!o && o.height >= 44 && o.x >= 0 && o.x + o.width <= rong && !tran && !loi.length, JSON.stringify([o, tran, loi]));
    if (process.env.LUU_ANH) await t.screenshot({ path: path.join(process.env.LUU_ANH, `tai_khoan_${rong}.png`) });
    if (rong === 360) {
      await t.click(NUT).catch(() => {}); await t.waitForTimeout(700);
      k('C5 còn vé → vào thẳng Chế độ sửa ở Trang chủ', (await duong(t)) === '/trangchu' && (await t.locator('.cms-bar').count()) === 1, await duong(t));
      await t.goto('http://kh.test/taikhoan'); await t.locator('#account h1').first().waitFor(); await t.waitForTimeout(300);
      k('C6 đang sửa → Tài khoản không lặp thêm nút', (await t.locator('.cms-bar').count()) === 1 && (await t.locator(NUT).count()) === 0);
    }
    await ctx.close();
  }
  { // D. nén ảnh trong trình duyệt thật
    const { t, ctx } = await mo(390, {}); await t.goto('http://kh.test/taikhoan'); await t.addScriptTag({ content: nen });
    const do1 = (w, h, tiLe, rong, nhieu = false) => t.evaluate(async ([w, h, tiLe, rong, nhieu]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const x = (i * 2654435761) >>> 0; d.data[i] = x & 255; d.data[i + 1] = (x >> 8) & 255; d.data[i + 2] = (x >> 16) & 255; d.data[i + 3] = 255; } if (nhieu) g.putImageData(d, 0, 0); else { g.fillStyle = '#a33'; g.fillRect(0, 0, w, h); } const f = await new Promise((r) => c.toBlob(r, 'image/png')); const o = await M.nenAnh(f, tiLe, rong); const im = await createImageBitmap(o); return [im.width, im.height, o.size]; }, [w, h, tiLe, rong, nhieu]);
    const a = await do1(3000, 2000, '16:9'), a2 = await do1(3000, 2000, '16:9', 1500), a3 = await do1(1200, 675, '16:9', 1500), a4 = await do1(500, 300, '16:9'), a5 = await do1(3000, 2000, '9:16', 1500), a6 = await do1(400, 300, 'tự do', 1500), a7 = await do1(2400, 1350, '16:9', 1500, true);
    k('D1 mặc định vẫn 1080 (cả ảnh nhỏ), ảnh dọc vẫn 640, "tự do" không phóng to', a[0] === 1080 && a4[0] === 1080 && a5[0] === 640 && a6[0] === 400, JSON.stringify([a, a4, a5, a6]));
    k('D2 khai 1500: ảnh to → 1500; ảnh 1200 → 1200 (không phóng to); ảnh nhiều chi tiết vẫn ≤ 500 KB', a2[0] === 1500 && a3[0] === 1200 && a7[2] > 100000 && a7[2] <= 512000, JSON.stringify([a2, a3, a7]));
    await ctx.close(); }
  await b.close();
}
