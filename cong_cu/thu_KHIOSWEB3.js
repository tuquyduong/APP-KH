#!/usr/bin/env node
// THỬ KH-IOS-WEB-3 — chuyển dữ liệu trên máy bằng TỆP: "Lưu dữ liệu ra tệp" / "Nhập dữ liệu từ tệp" (Tài khoản › Dữ liệu trên máy).
// Phần 1 (luôn chạy): src/chuyenDuLieu.js nạp thẳng với kho giả + đọc nguồn + danh mục chữ.
// Phần 2: App thật trong Chromium (Playwright có sẵn ở máy; không có thì "BỎ QUA"; KHONG_TRINH_DUYET=1 bỏ có chủ ý — CLAUDE.md §9). POS giả bằng page.route, không mạng ngoài.
// Chạy: node cong_cu/thu_KHIOSWEB3.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);

function kho(ban = {}, chan = false) {
  const d = { ...ban };
  const ne = () => { if (chan) throw new Error('SecurityError'); };
  return { d, getItem: (x) => { ne(); return x in d ? d[x] : null; }, setItem: (x, v) => { ne(); d[x] = String(v); }, removeItem: (x) => { ne(); delete d[x]; } };
}
function dung(xuat) {
  const esbuild = require('esbuild');
  const kq = esbuild.buildSync({
    stdin: { contents: xuat, resolveDir: path.join(GOC, 'src'), loader: 'js' }, bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'silent', loader: { '.json': 'json' },
  });
  const m = { exports: {} };
  new vm.Script(`(function (module, exports, require) {${kq.outputFiles[0].text}\n})`, { filename: 'dung.js' }).runInThisContext()(m, m.exports, require);
  return m.exports;
}

function dungJsx(xuat) {
  const esbuild = require('esbuild');
  const kq = esbuild.buildSync({
    stdin: { contents: xuat, resolveDir: path.join(GOC, 'src'), loader: 'js' }, bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'silent', jsx: 'automatic', loader: { '.json': 'json', '.css': 'empty' },
  });
  const m = { exports: {} };
  new vm.Script(`(function (module, exports, require) {${kq.outputFiles[0].text}\n})`, { filename: 'dungJsx.js' }).runInThisContext()(m, m.exports, require);
  return m.exports;
}

const SDT_A = '0901234567', SDT_B = '0912345678';
const HOM_NAY = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10); // ngày của máy chạy thử (giờ VN) — việc nằm trong khoảng App hiện
const KE_HOACH = JSON.stringify({ v: 1, viec: [{ id: 'v1', ngay: HOM_NAY, gio: '', tieu: 'Uống thuốc bổ chiều', nhac: null, xong: false }] });
const TRAC_NGHIEM = '{"gioiTinh":"nu","ngay":"2026-10-30 10:00:00"}';
const DIA_CHI = JSON.stringify([{ dia_chi: '12 Lê Lợi, Quận 1', chi_tiet: 'Tầng 3', ma: 'DH1' }]);
// Mọi khoá App lưu trên máy — kể cả khoá KHÔNG được vào tệp (giá trị là "mồi": thấy chữ này trong tệp = lộ).
const MOI = { kh_token: 'MOI-TOKEN', kh_sdt_may: SDT_A, kh_gio: 'MOI-GIO', kh_don_gui: 'MOI-DON', kh_gia_han: 'MOI-GIAHAN', kh_tom_tat: 'MOI-TOMTAT', kh_dung_vi: '1', kh_menu: 'MOI-MENU' };

(async () => {
  console.log('Phần 1 — chuyenDuLieu.js (hàm thuần, kho giả)');
  let cd = null, lm = null;
  try { cd = await nap('src/chuyenDuLieu.js'); lm = await nap('src/luuMay.js'); } catch (e) { k('nạp được src/chuyenDuLieu.js', false, e.message.split('\n')[0]); }
  if (cd && lm) {
    const dvA = lm.dauVet(SDT_A), GIO = '2026-12-02 08:30:00';
    const Kho = () => kho({ kh_kehoach: KE_HOACH, kh_tracnghiem: TRAC_NGHIEM, kh_dia_chi_giao: DIA_CHI, kh_chu: dvA, ...MOI });
    const nguon = Kho();
    const tep = cd.taoTepDuLieu(nguon, SDT_A, GIO);
    let o = null; try { o = JSON.parse(tep); } catch { /* để ca báo */ }

    k('A1 KHOA_CHUYEN: mỗi khoá đều nằm trong KHOA_DU_LIEU của luuMay.js (Đăng xuất xoá hết thứ đã xuất)', Array.isArray(cd.KHOA_CHUYEN) && cd.KHOA_CHUYEN.length > 0 && cd.KHOA_CHUYEN.every((x) => lm.KHOA_DU_LIEU.includes(x)));
    k('A1 tệp: loai, phien_ban 1, ngay ISO (giờ POS, không đổi múi), dau_vet = dauVet(sdt)', !!o && o.loai === 'TQD-du-lieu' && o.phien_ban === 1 && o.ngay === '2026-12-02T08:30:00' && o.dau_vet === dvA);
    k('A1 tệp: đúng 3 khoá khách tự nhập, giá trị GIỐNG TỪNG BYTE chuỗi máy lưu', !!o && Object.keys(o.du_lieu).sort().join() === 'kh_dia_chi_giao,kh_kehoach,kh_tracnghiem' && o.du_lieu.kh_kehoach === KE_HOACH && o.du_lieu.kh_tracnghiem === TRAC_NGHIEM && o.du_lieu.kh_dia_chi_giao === DIA_CHI);
    k('A1 KHÔNG BAO GIỜ trong tệp: token, SĐT máy, giỏ, đơn gửi, gia hạn, tóm tắt POS, công tắc ví, menu, kh_chu, số điện thoại thô', !!tep && Object.keys(MOI).every((x) => !tep.includes(x)) && !Object.values(MOI).some((v) => v.startsWith('MOI-') && tep.includes(v)) && !tep.includes(SDT_A) && !tep.includes('kh_chu'));
    k('A1 kho chặn / trống: không vỡ, tệp có du_lieu rỗng', (() => { try { return Object.keys(JSON.parse(cd.taoTepDuLieu(kho({}, true), SDT_A, GIO)).du_lieu).length === 0 && Object.keys(JSON.parse(cd.taoTepDuLieu(kho(), SDT_A, GIO)).du_lieu).length === 0; } catch { return false; } })());
    k('A1 tenTep = TQD-du-lieu-<YYYY-MM-DD>.json theo giờ POS', cd.tenTep(GIO) === 'TQD-du-lieu-2026-12-02.json');

    const ok = cd.docTepDuLieu(tep, SDT_A);
    k('A2 tệp của chính khách đang đăng nhập → ok + du_lieu + ngay', ok && ok.ok === true && ok.du_lieu.kh_kehoach === KE_HOACH && ok.ngay === '2026-12-02T08:30:00', JSON.stringify(ok).slice(0, 80));
    const loi = (s, sdt) => (cd.docTepDuLieu(s, sdt) || {}).loi;
    k('A2 không phải JSON / loai sai / không phải đối tượng → TEP_LA', loi('khong phai json', SDT_A) === 'TEP_LA' && loi(JSON.stringify({ ...o, loai: 'khac' }), SDT_A) === 'TEP_LA' && loi('[]', SDT_A) === 'TEP_LA' && loi('null', SDT_A) === 'TEP_LA');
    k('A2 phien_ban 2 → TEP_MOI_HON; phien_ban không phải số nguyên dương → TEP_LA', loi(JSON.stringify({ ...o, phien_ban: 2 }), SDT_A) === 'TEP_MOI_HON' && loi(JSON.stringify({ ...o, phien_ban: 'x' }), SDT_A) === 'TEP_LA');
    k('A2 dấu vết khác khách đang đăng nhập → KHAC_KHACH', loi(tep, SDT_B) === 'KHAC_KHACH');
    k('A2 chưa đăng nhập (không có số) → KHAC_KHACH; tệp không có dau_vet → KHAC_KHACH', loi(tep, '') === 'KHAC_KHACH' && loi(tep, undefined) === 'KHAC_KHACH' && loi(JSON.stringify({ ...o, dau_vet: '' }), '') === 'KHAC_KHACH' && loi(JSON.stringify({ ...o, dau_vet: undefined }), SDT_A) === 'KHAC_KHACH');
    k('A2 tệp > 2 MB → TEP_LON (kể cả khi không phải JSON)', loi('x'.repeat(2 * 1024 * 1024 + 1), SDT_A) === 'TEP_LON');
    const sat = JSON.stringify({ ...o, du_lieu: { kh_kehoach: JSON.stringify('a'.repeat(1900 * 1024)) } });
    k('A2 K5 tệp lớn nhưng ≤ 2 MB vẫn nhận (không chặn oan)', sat.length < 2 * 1024 * 1024 && (cd.docTepDuLieu(sat, SDT_A) || {}).ok === true);
    const la = cd.docTepDuLieu(JSON.stringify({ ...o, du_lieu: { ...o.du_lieu, kh_token: '"T"', kh_sdt_may: '"0901234567"', kh_chu: '"x"', kh_gio: '[]', __proto__x: '"1"' } }), SDT_A);
    k('A2 khoá ngoài KHOA_CHUYEN → bỏ qua, không lỗi', la.ok === true && Object.keys(la.du_lieu).sort().join() === 'kh_dia_chi_giao,kh_kehoach,kh_tracnghiem');
    const hongGt = cd.docTepDuLieu(JSON.stringify({ ...o, du_lieu: { kh_kehoach: 123, kh_tracnghiem: '{hong', kh_dia_chi_giao: DIA_CHI } }), SDT_A);
    k('A2 giá trị không phải chuỗi JSON hợp lệ → bỏ khoá đó, giữ khoá tốt', hongGt.ok === true && Object.keys(hongGt.du_lieu).join() === 'kh_dia_chi_giao');
    k('A2 du_lieu thiếu / không phải đối tượng → ok với 0 khoá (không vỡ)', (() => { try { const a = cd.docTepDuLieu(JSON.stringify({ ...o, du_lieu: null }), SDT_A), b = cd.docTepDuLieu(JSON.stringify({ ...o, du_lieu: [] }), SDT_A); return a.ok === true && b.ok === true && Object.keys(a.du_lieu).length === 0 && Object.keys(b.du_lieu).length === 0; } catch { return false; } })());

    const may2 = kho({ kh_chu: dvA, kh_token: 'TOKEN-CU', kh_kehoach: '{"cu":1}' });
    const n = cd.ghiDuLieu(may2, { ...ok.du_lieu, kh_token: '"x"', kh_chu: '"y"' });
    k('A3 ghiDuLieu ghi đè đúng khoá nhận được, trả số khoá, KHÔNG ghi khoá lạ / không đụng token, kh_chu', n === 3 && may2.d.kh_kehoach === KE_HOACH && may2.d.kh_tracnghiem === TRAC_NGHIEM && may2.d.kh_token === 'TOKEN-CU' && may2.d.kh_chu === dvA);
    k('A3 kho chặn: ghiDuLieu không vỡ, trả 0 (không đếm khoá chưa ghi)', (() => { try { return cd.ghiDuLieu(kho({}, true), ok.du_lieu) === 0; } catch { return false; } })());
    const may3 = kho({ kh_chu: dvA });
    cd.ghiDuLieu(may3, cd.docTepDuLieu(cd.taoTepDuLieu(nguon, SDT_A, GIO), SDT_A).du_lieu);
    k('A3 vòng tròn: lưu → máy mới trống → nhập → 3 khoá giống từng byte', ['kh_kehoach', 'kh_tracnghiem', 'kh_dia_chi_giao'].every((x) => may3.d[x] === nguon.d[x]));
    // Ghi dở (khoá thứ hai hỏng) → khoá đã ghi được trả lại như cũ, không để dữ liệu nửa cũ nửa mới
    const may5 = kho({ kh_kehoach: '{"cu":1}', kh_chu: dvA });
    const setGoc = may5.setItem; may5.setItem = (x, v) => { if (x === 'kh_tracnghiem') throw new Error('QuotaExceeded'); setGoc(x, v); };
    k('A3 kho hỏng giữa chừng: trả 0, khoá đã ghi được trả lại như cũ, khoá chưa ghi không xuất hiện', cd.ghiDuLieu(may5, ok.du_lieu) === 0 && may5.d.kh_kehoach === '{"cu":1}' && !('kh_tracnghiem' in may5.d) && !('kh_dia_chi_giao' in may5.d));
    const may6 = kho({ kh_chu: dvA });
    const set6 = may6.setItem; may6.setItem = (x, v) => { if (x === 'kh_tracnghiem') throw new Error('QuotaExceeded'); set6(x, v); };
    k('A3 kho trống + hỏng giữa chừng: khoá đã ghi bị GỠ (không thành chuỗi "null"), kho về như cũ', cd.ghiDuLieu(may6, ok.du_lieu) === 0 && !('kh_kehoach' in may6.d) && !('kh_tracnghiem' in may6.d) && Object.keys(may6.d).join() === 'kh_chu');
    const may4 = kho({ kh_chu: dvA, ...MOI });
    lm.xoaTatCa(may4);
    k('A3 Đăng xuất (xoaTatCa) xoá cả 3 khoá đã chuyển', cd.KHOA_CHUYEN.every((x) => !(x in may4.d)));

    console.log('Nguồn + danh mục chữ');
    const D = dungJsx("export { default as DuLieuMay } from './components/DuLieuMay.jsx'; export { renderToString } from 'react-dom/server'; export { createElement } from 'react';");
    const ve = (sdt) => D.renderToString(D.createElement(D.DuLieuMay, { sdt }));
    k('B1 chưa biết khách (hồ sơ chưa về, bản tóm tắt không có số): KHÔNG hiện dòng Lưu / Nhập', ve(undefined) === '' && ve('') === '' && ve('abc') === '');
    k('B1 biết khách: hiện cả hai dòng', ve(SDT_A).includes('Lưu dữ liệu ra tệp') && ve(SDT_A).includes('Nhập dữ liệu từ tệp'));
    const hamThuan = doc('src/chuyenDuLieu.js'), man = doc('src/components/DuLieuMay.jsx'), tk = doc('src/pages/TaiKhoan.jsx');
    k('C2 không mạng / không mã hoá giấu / không chữ khung trong hàm thuần và màn mới', !/\.hasOwn\(|\bfetch\b|XMLHttpRequest|sendBeacon|\batob\b|\bbtoa\b|\beval\b|new Function|Capacitor|messageHandlers/.test(hamThuan + man));
    k('C2 màn mới không có chữ tiếng Việt viết cứng (mọi chữ qua nd()/<Chu>)', !/[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(man.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')) && man.length > 0);
    k('B1 nút Lưu: web luôn hiện; App iPhone chỉ khi khung bản 9 (KH-TB-IOS — hàm 12 luuTep); nhánh Chia sẻ canShare({ files }) có; nút Nhập luôn hiện', /\{\(!trongAppIphone\(\) \|\| v2\) && <Dong ten="dl\.luu"/.test(man) && /luuTep\(tenTep\(/.test(man) && /navigator\.canShare && navigator\.canShare\(\{ files: \[/.test(man) && /<Dong ten="dl\.nhap"/.test(man) && !/trongAppIphone\(\) && <Dong ten="dl\.nhap"/.test(man));
    k('B1 TaiKhoan.jsx gắn <DuLieuMay /> (chỉ trong phần đã đăng nhập: trong TrangTai) và chuyenDuLieu.js có trongAppIphone (hàm tạm, hoặc lấy từ iphone.js sau khi gộp)', /import DuLieuMay from '..\/components\/DuLieuMay\.jsx'/.test(tk) && /<DuLieuMay\b/.test(tk) && /export (function|const) trongAppIphone|export \{ trongAppIphone \} from '\.\/iphone\.js'/.test(hamThuan));
    const kq = dung("export { DANH_MUC } from './noiDung/nd/index.js'; export { kiemDanhMuc } from './noiDung/nd.js';");
    const loiDm = kq.kiemDanhMuc(kq.DANH_MUC);
    const khoaCo = new Set(kq.DANH_MUC.map((m) => m.khoa));
    const khoaDung = [...new Set([...man.matchAll(/['"`]((?:dl|hien\.tk\.dulieu)[\w.]*)['"`]/g)].map((m) => m[1]))];
    const khoaThieu = khoaDung.filter((x) => !khoaCo.has(x));
    const dongMo = [...man.matchAll(/\b(?:nd|ndDau|Chu)\b[^\n]*?(?:k=)?\{?`dl\.loi\.\$\{/g)].length; // chỗ ghép khoá lỗi: kiểm bên dưới bằng tập mã lỗi
    k('B4 danh mục: kiemDanhMuc không lỗi; mọi khoá dl.* màn dùng đều có; có mục hien.tk.dulieu để ẩn/hiện', loiDm.length === 0 && khoaThieu.length === 0 && khoaCo.has('hien.tk.dulieu') && khoaDung.length > 0, (loiDm.concat(khoaThieu)).slice(0, 4).join(' · '));
    k('B4 mỗi mã lỗi của hàm thuần (TEP_LA, TEP_MOI_HON, KHAC_KHACH, TEP_LON) có câu dl.loi.<mã> trong danh mục', ['TEP_LA', 'TEP_MOI_HON', 'KHAC_KHACH', 'TEP_LON'].every((m) => khoaCo.has(`dl.loi.${m}`)) && dongMo >= 0);
  }

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } }
  if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này (hoặc KHONG_TRINH_DUYET=1) — các ca B / C1 trong trình duyệt CHƯA chạy');
  else await trinhDuyet(pw, cd, lm);

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw, cd, lm) {
  const esbuild = require('esbuild');
  const goi = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles[0].text;
  const trinh = await pw.chromium.launch();
  const GOC_URL = 'http://kh.test';
  const dvA = lm ? lm.dauVet(SDT_A) : '';
  const GIEO = { kh_kehoach: KE_HOACH, kh_tracnghiem: TRAC_NGHIEM, kh_dia_chi_giao: DIA_CHI };
  const gieo = (sdt, them = {}) => ({ ...GIEO, ...them, kh_chu: lm ? lm.dauVet(sdt) : '', kh_token: 'tok-' + sdt });

  async function ca(luu, sdt, chay) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
    const trang = await ctx.newPage();
    const loi = [];
    trang.on('pageerror', (e) => loi.push(e.message));
    await trang.addInitScript((l) => { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(l)) localStorage.setItem(x, v); } }, luu);
    const P = { sdt };
    await trang.route(`${GOC_URL}/**`, async (r) => {
      const u = new URL(r.request().url()), p = u.pathname, auth = r.request().headers().authorization || '';
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="vi"><head><meta charset="utf-8"></head><body><div id="root"></div><script src="/bundle.js"></script></body></html>' });
      const duong = p.slice('/api/kh'.length);
      if (duong === '/dang-nhap/xin-ma') return json(200, {});
      if (duong === '/dang-nhap/xac-minh') { const s = JSON.parse(r.request().postData()).sdt; P.sdt = s; return json(200, { token: 'tok-' + s, khach: { sdt: s, ten: 'Khách thử' } }); }
      if (auth && auth !== 'Bearer tok-' + P.sdt) return json(401, { error: 'Hết phiên', code: 'PHIEN_HET_HAN' });
      if (duong === '/mat-khau' && auth) return json(200, { token: 'tok-' + P.sdt });
      if (duong === '/toi' && auth) return json(200, { khach: { sdt: P.sdt, ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    try { return await chay(trang, P, loi); } catch (e) { console.log('  (gỡ lỗi) trang:', (await trang.locator('body').innerText().catch(() => '?')).replace(/\s+/g, ' ').slice(0, 400), '| lỗi trang:', loi.join('|')); throw e; } finally { await ctx.close(); }
  }
  const doc_ = (t, x) => t.evaluate((y) => localStorage.getItem(y), x);
  const chu = (t) => t.locator('body').innerText();
  const mo = async (t, duong) => { await t.goto(GOC_URL + duong); await t.waitForSelector('.phone'); };
  const LUU = 'Lưu dữ liệu ra tệp', NHAP = 'Nhập dữ liệu từ tệp';
  const dangNhapUi = async (t, sdt) => {
    await t.waitForSelector('#login #mat-khau');
    if (!(await t.locator('#login #sdt').count())) await t.getByText('Không phải bạn?', { exact: true }).click();
    await t.fill('#sdt', sdt); await t.getByText('Nhận mã qua Zalo', { exact: true }).click();
    await t.fill('#ma', '123456'); await t.getByRole('button', { name: 'Xác nhận' }).click();
    await t.waitForSelector('#login #mat-khau-moi'); await t.fill('#login #mat-khau-moi', 'matKhau1'); if (await t.locator('#login #mat-khau-lai').count()) await t.fill('#login #mat-khau-lai', 'matKhau1'); /* main có ô nhập lại mật khẩu (chat thêm khi gộp 07.12) */ await t.locator('#login .checkout-btn').click();
    await t.waitForFunction(() => !!localStorage.getItem('kh_token'));
  };
  const dinhKem = (noiDung) => ({ name: 'tep.json', mimeType: 'application/json', buffer: Buffer.from(noiDung) });
  const nhapTep = (t, noiDung) => t.locator('input[type=file]').setInputFiles(dinhKem(noiDung));

  // (a) chưa đăng nhập: không thấy mục
  await ca({}, SDT_A, async (t) => {
    await mo(t, '/taikhoan'); await t.waitForTimeout(700);
    const c = await chu(t);
    k('B1 chưa đăng nhập: không thấy "Lưu dữ liệu ra tệp" / "Nhập dữ liệu từ tệp"', !c.includes(LUU) && !c.includes(NHAP));
  });

  // (b)(c) đăng nhập → lưu → đăng xuất → đăng nhập lại → nhập
  let noiDungTep = '';
  await ca(gieo(SDT_A, MOI), SDT_A, async (t, P, loi) => {
    await mo(t, '/taikhoan'); await t.getByText(LUU, { exact: true }).waitFor({ timeout: 8000 });
    k('B1 đã đăng nhập: thấy cả hai dòng (web, không phải App iPhone)', (await chu(t)).includes(NHAP));
    let xuong = 0; t.on('download', () => { xuong++; });
    await t.getByText(LUU, { exact: true }).click();
    await t.getByText('đừng gửi cho người khác', { exact: false }).waitFor({ timeout: 4000 });
    await t.waitForTimeout(500);
    k('B2 bấm "Lưu dữ liệu ra tệp" chỉ mở bảng xác nhận có câu cảnh báo sức khoẻ — CHƯA tải gì', xuong === 0 && (await chu(t)).includes('dữ liệu sức khoẻ'));
    const [tai] = await Promise.all([t.waitForEvent('download'), t.getByRole('button', { name: 'Lưu tệp' }).click()]);
    noiDungTep = fs.readFileSync(await tai.path(), 'utf8');
    let o = null; try { o = JSON.parse(noiDungTep); } catch { /* ca báo */ }
    k('B2 bấm "Lưu tệp" → tải tệp TQD-du-lieu-<ngày>.json', /^TQD-du-lieu-\d{4}-\d{2}-\d{2}\.json$/.test(tai.suggestedFilename()), tai.suggestedFilename());
    k('B2 nội dung tệp: đúng 3 khoá, dấu vết đúng khách, không token / SĐT / giỏ / mồi', !!o && o.dau_vet === dvA && o.du_lieu.kh_kehoach === KE_HOACH && Object.keys(o.du_lieu).length === 3 && !Object.values(MOI).some((v) => v.length > 2 && noiDungTep.includes(v)) && !noiDungTep.includes('tok-' + SDT_A) && !noiDungTep.includes(SDT_A));
    k('B2 không lỗi trang trong lúc lưu', loi.length === 0, loi.join('|'));

    // đăng xuất → dữ liệu mất (§8)
    await t.getByText('Đăng xuất', { exact: true }).click(); await t.waitForTimeout(600);
    k('C1 đăng xuất: Kế hoạch trên máy bị xoá theo §8', (await doc_(t, 'kh_kehoach')) === null && (await doc_(t, 'kh_chu')) === null);
    await mo(t, '/dangnhap'); await dangNhapUi(t, SDT_A);
    await mo(t, '/taikhoan'); await t.getByText(NHAP, { exact: true }).waitFor({ timeout: 8000 });
    await nhapTep(t, noiDungTep);
    await t.getByText('Thay dữ liệu trên máy này', { exact: false }).waitFor({ timeout: 4000 });
    k('B3 hợp lệ → hỏi xác nhận có ngày của tệp, CHƯA ghi gì', (await doc_(t, 'kh_kehoach')) === null && /ngày \d{2}:\d{2} \d{2}\/\d{2}\/\d{4}/.test(await chu(t)));
    await t.evaluate(() => { window.__truocTaiLai = 1; });
    await t.getByRole('button', { name: 'Đồng ý' }).click();
    await t.waitForFunction((x) => localStorage.getItem('kh_kehoach') === x, KE_HOACH, { timeout: 8000 });
    await t.waitForSelector('.phone'); await t.waitForTimeout(800);
    k('B3 đồng ý → ghi 3 khoá giống từng byte, TẢI LẠI App (trang mới), vẫn đăng nhập đúng khách', (await t.evaluate(() => window.__truocTaiLai)) === undefined && (await doc_(t, 'kh_tracnghiem')) === TRAC_NGHIEM && (await doc_(t, 'kh_dia_chi_giao')) === DIA_CHI && (await doc_(t, 'kh_chu')) === dvA && !!(await doc_(t, 'kh_token')));
    await mo(t, '/kehoach'); await t.waitForTimeout(1500);
    k('C1 sau nhập: màn Kế hoạch hiện lại việc "Uống thuốc bổ chiều"', (await chu(t)).includes('Uống thuốc bổ chiều'));
    k('B3 sau nhập: không ghi token / SĐT máy từ tệp', (await doc_(t, 'kh_gio')) === null && (await doc_(t, 'kh_don_gui')) === null);
  });

  // (d) khách KHÁC nhập tệp của A → từ chối, không ghi gì; (e) tệp sai → câu dễ hiểu; (f) tệp lớn
  await ca(gieo(SDT_B), SDT_B, async (t) => {
    await mo(t, '/taikhoan'); await t.getByText(NHAP, { exact: true }).waitFor({ timeout: 8000 });
    await t.evaluate(() => localStorage.removeItem('kh_kehoach'));
    await nhapTep(t, noiDungTep || JSON.stringify({ loai: 'TQD-du-lieu', phien_ban: 1, ngay: '2026-12-02T08:30:00', dau_vet: dvA, du_lieu: GIEO }));
    await t.getByText('tài khoản khác', { exact: false }).waitFor({ timeout: 4000 });
    k('C1 khách KHÁC nhập tệp của A → báo "tài khoản khác", không hỏi đồng ý, không ghi gì', (await doc_(t, 'kh_kehoach')) === null && !(await chu(t)).includes('Thay dữ liệu trên máy này'));
    await t.reload(); await t.getByText(NHAP, { exact: true }).waitFor({ timeout: 8000 });
    await nhapTep(t, 'đây không phải json');
    await t.getByText('không phải tệp dữ liệu', { exact: false }).waitFor({ timeout: 4000 });
    k('B3 tệp sai → câu "không phải tệp dữ liệu của App", không ghi gì', (await doc_(t, 'kh_kehoach')) === null);
    await t.reload(); await t.getByText(NHAP, { exact: true }).waitFor({ timeout: 8000 });
    await nhapTep(t, 'x'.repeat(2 * 1024 * 1024 + 10));
    await t.getByText('quá 2 MB', { exact: false }).waitFor({ timeout: 6000 });
    k('B3 tệp quá 2 MB → câu "quá 2 MB", không ghi gì', (await doc_(t, 'kh_kehoach')) === null);
  });
  // (g) bảng Chia sẻ của máy: khách huỷ (AbortError) → không tải gì; lỗi khác → rơi về tải về
  for (const [loiShare, coTai] of [['AbortError', false], ['NotAllowedError', true]]) {
    await ca(gieo(SDT_A), SDT_A, async (t) => {
      await t.addInitScript((ten) => { navigator.canShare = () => true; navigator.share = () => Promise.reject(Object.assign(new Error('x'), { name: ten })); }, loiShare);
      let xuong = 0; t.on('download', () => { xuong++; });
      await mo(t, '/taikhoan'); await t.getByText(LUU, { exact: true }).waitFor({ timeout: 8000 });
      await t.getByText(LUU, { exact: true }).click(); await t.getByRole('button', { name: 'Lưu tệp' }).click(); await t.waitForTimeout(900);
      k(`B2 bảng Chia sẻ báo ${loiShare}: ${coTai ? 'rơi về tải về' : 'khách huỷ → không tải gì'}`, (xuong > 0) === coTai);
    });
  }
  // (h) dữ liệu máy làm tệp vượt 2 MB: báo ngay, không tạo tệp mà chính App từ chối nhập
  await ca(gieo(SDT_A, { kh_kehoach: JSON.stringify('a'.repeat(2.2 * 1024 * 1024)) }), SDT_A, async (t) => {
    let xuong = 0; t.on('download', () => { xuong++; });
    await mo(t, '/taikhoan'); await t.getByText(LUU, { exact: true }).waitFor({ timeout: 8000 });
    await t.getByText(LUU, { exact: true }).click();
    await t.getByText('quá 2 MB', { exact: false }).waitFor({ timeout: 6000 });
    k('B2 dữ liệu máy làm tệp > 2 MB: báo "quá 2 MB", không có bảng Lưu tệp, không tải gì', xuong === 0 && !(await chu(t)).includes('Lưu tệp'));
  });
  await trinh.close();
}
