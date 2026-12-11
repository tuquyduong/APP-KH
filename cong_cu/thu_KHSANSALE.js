#!/usr/bin/env node
// THỬ KH-SAN-SALE (hợp đồng /api/kh v53 "Ghi chú v53" — THONG-BAO-KM-2 bước 3–4): GET /ma-san-sale (không token) → khối "Mã săn sale" ở Ưu đãi (mở cho khách vãng lai),
// "Dùng mã" → ô mã giảm của giỏ (`ma_giam` của báo giá kế), chạm tin `mo: "ma:<MÃ>"` → Ưu đãi + thẻ mã nổi / mã hết → "Mã đã hết" + Trang chủ.
// Phần 1–4 chạy ở mọi nơi (fetch / localStorage giả). Phần 5 = App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js, cờ tinh.sanSale) —
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → BỎ QUA (không tính hỏng). Ảnh: LUU_ANH_DIR=<thư mục>. Chạy: node cong_cu/thu_KHSANSALE.js → "n đạt · m hỏng".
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
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.stack).split('\n').slice(0, 2).join(' ')); } };
const napAn = async (f) => { try { return await nap(f); } catch (e) { console.log(`  (không nạp được ${f}: ${String(e && e.message).split('\n')[0]})`); return null; } };
const cho = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (x) => JSON.stringify(x);

// ── localStorage + fetch (POS giả nhỏ) ──
const khoMay = new Map();
globalThis.localStorage = { getItem: (x) => (khoMay.has(x) ? khoMay.get(x) : null), setItem: (x, v) => khoMay.set(x, String(v)), removeItem: (x) => khoMay.delete(x) };
globalThis.window = {};
const GOI = [];
const POS = { st: 200, data: [], tre: 0 }; // st: 200 · 404 (POS cũ) · 429 · 0 (mất mạng)
globalThis.fetch = async (url, o) => {
  const p = String(url).replace(/^.*\/api\/kh/, '');
  GOI.push({ pt: o.method, p, auth: (o.headers && o.headers.Authorization) || '' });
  if (POS.tre) await cho(POS.tre);
  if (POS.st === 0) throw new TypeError('mất mạng');
  if (POS.st !== 200) return { ok: false, status: POS.st, json: async () => ({ error: 'x', code: POS.st === 404 ? 'KHONG_TIM_THAY' : 'QUA_NHIEU_LAN' }) };
  return { ok: true, status: 200, json: async () => ({ success: true, data: POS.data }) };
};
const MAU = [
  { ma: 'SALE10', mo_ta: 'Giảm 10% tối đa 20.000đ cho đơn từ 50.000đ', het_han: '2026-12-31', con_luot: 25 },
  { ma: 'FREESHIP', mo_ta: 'Giảm 15.000đ phí giao cho đơn từ 80.000đ', het_han: null, con_luot: 7 },
  { ma: 'TRA_MOI', mo_ta: 'Giảm 5.000đ mỗi ly trà mới', het_han: '2027-01-05', con_luot: null },
];

(async () => {
  console.log('Phần 1 — src/maSanSale.js (hàm thuần)');
  const S = await napAn('src/maSanSale.js');
  await thu('A1 docMaSanSale: đúng 4 trường { ma, moTa, hetHan, conLuot }, giữ thứ tự POS, mo_ta nguyên văn', () => {
    const ds = S.docMaSanSale({ data: MAU });
    return [J(ds) === J([{ ma: 'SALE10', moTa: MAU[0].mo_ta, hetHan: '2026-12-31', conLuot: 25 }, { ma: 'FREESHIP', moTa: MAU[1].mo_ta, hetHan: null, conLuot: 7 },
      { ma: 'TRA_MOI', moTa: MAU[2].mo_ta, hetHan: '2027-01-05', conLuot: null }]), J(ds)];
  });
  await thu('A1 bỏ phần tử hỏng / mã sai dạng (dấu cách, "/", > 64) / mã trùng; het_han sai dạng → null; con_luot không phải số nguyên ≥ 0 → null (không số bịa)', () => {
    const ds = S.docMaSanSale({ data: [null, 'x', { ma: 'A B' }, { ma: 'A/B' }, { ma: 'X'.repeat(65) }, { mo_ta: 'không mã' }, { ma: 'OK1', mo_ta: 7, het_han: '31/12/2026', con_luot: '5' },
      { ma: 'ok1', mo_ta: 'trùng' }, { ma: 'OK2', het_han: '2026-12-31T23:59:59', con_luot: -1 }, { ma: 'OK3', con_luot: 2.5 }] });
    return [J(ds) === J([{ ma: 'OK1', moTa: '', hetHan: null, conLuot: null }, { ma: 'OK2', moTa: '', hetHan: null, conLuot: null }, { ma: 'OK3', moTa: '', hetHan: null, conLuot: null }]), J(ds)];
  });
  await thu('A1 trả lời không có data / data không phải mảng → [] (ẩn khối)', () => [J([S.docMaSanSale(null), S.docMaSanSale({}), S.docMaSanSale({ data: {} }), S.docMaSanSale({ success: true })]) === J([[], [], [], []])]);
  await thu('A1 ngayHan đọc chuỗi YYYY-MM-DD → dd/mm (không new Date); sai dạng → ""', () => [S.ngayHan('2026-12-31') === '31/12' && S.ngayHan('2027-01-05') === '05/01' && S.ngayHan('x') === '' && S.ngayHan(null) === ''
    && !/new Date/.test(docTho('src/maSanSale.js'))]);
  await thu('A3 timMa không phân hoa / thường; không có → null', () => { const ds = S.docMaSanSale({ data: MAU }); return [S.timMa(ds, 'sale10').ma === 'SALE10' && S.timMa(ds, 'KHONGCO') === null && S.timMa(null, 'SALE10') === null]; });

  console.log('Phần 2 — taiSanSale (GET /ma-san-sale qua src/api.js)');
  await thu('A1 GET /ma-san-sale KHÔNG gửi token dù máy đang đăng nhập; kết quả vào khoSanSale', async () => {
    khoMay.set('kh_token', 'tok-A'); GOI.length = 0; POS.st = 200; POS.data = MAU;
    const ds = await S.taiSanSale(true);
    return [GOI.length === 1 && GOI[0].pt === 'GET' && GOI[0].p === '/ma-san-sale' && GOI[0].auth === '' && ds.length === 3 && S.khoSanSale.lay().ds === ds, J(GOI)];
  });
  await thu('A1 hỏi lại trong GIU_MS → không gọi POS; ep = true → gọi; hai lời hỏi cùng lúc → MỘT lượt', async () => {
    GOI.length = 0; await S.taiSanSale(); const n1 = GOI.length;
    await S.taiSanSale(true); const n2 = GOI.length;
    POS.tre = 30; const [a, b] = await Promise.all([S.taiSanSale(true), S.taiSanSale(true)]); POS.tre = 0;
    return [n1 === 0 && n2 === 1 && GOI.length === 2 && a === b, J({ n1, n2, n: GOI.length })];
  });
  await thu('A1 POS cũ 404 → [] (không mã, ẩn khối); 429 / mất mạng → null (ẩn khối, không báo "Mã đã hết")', async () => {
    POS.st = 404; const a = await S.taiSanSale(true);
    POS.st = 429; const b = await S.taiSanSale(true);
    POS.st = 0; const c = await S.taiSanSale(true);
    POS.st = 200; const d = await S.taiSanSale();
    return [J(a) === '[]' && b === null && c === null && d.length === 3, J({ a, b, c, d: d && d.length })];
  });
  const api = docTho('src/api.js');
  k('A1 api.js: /ma-san-sale là cửa công khai (không token), layMaSanSale là lời gọi DUY NHẤT tới cửa này trong src/', /CUA_CONG_KHAI = \[[^\]]*'\/ma-san-sale'/.test(api)
    && /export const layMaSanSale = \(\) => goi\('GET', '\/ma-san-sale'\);/.test(api)
    && fs.readdirSync(path.join(GOC, 'src'), { recursive: true }).filter((f) => /\.(jsx?|mjs)$/.test(f) && f !== 'api.js' && docTho(path.join('src', f)).includes("'/ma-san-sale'")).length === 0);

  console.log('Phần 3 — `mo: "ma:<MÃ>"` (src/moTin.js)');
  const M = await napAn('src/moTin.js');
  await thu('A3 dichCuaMo("ma:SALE10") → { ma: "SALE10" }; ma: sai dạng (rỗng, "/", dấu cách, > 64) → Trang chủ; chỗ mở cũ giữ nguyên', () => {
    const la = ['ma:', 'ma:A/B', 'ma:A B', 'ma:' + 'X'.repeat(65), 'ma:../x'];
    return [J(M.dichCuaMo('ma:SALE10')) === J({ ma: 'SALE10' }) && J(M.dichCuaMo('ma:TRA_MOI')) === J({ ma: 'TRA_MOI' }) && la.every((x) => J(M.dichCuaMo(x)) === J({ trang: 'trangchu', la: true }))
      && J(M.dichCuaMo('gio_vang')) === J({ gioVang: true }) && J(M.dichCuaMo('mon:TLB')) === J({ mon: 'TLB' }), J(la.map(M.dichCuaMo))];
  });
  await thu('A3 tin đẩy ma: giữ nguyên `mo` (sw.js / App iPhone → /trangchu?mo=ma%3ASALE10&tin=…)', () => [M.duongTinDay('ma:SALE10', '40') === '/trangchu?mo=ma%3ASALE10&tin=40'
    && J(M.docTinDay('?mo=ma%3ASALE10&tin=40')) === J({ mo: 'ma:SALE10', tin: '40' }) && /const MO = \/\^\[a-z_\]\{1,20\}\(:\[A-Za-z0-9_-\]\{1,64\}\)\?\$\/;/.test(docTho('public/sw.js'))]);
  const app = docTho('src/App.jsx');
  k('A3 App.jsx: `ma:` → hỏi lại /ma-san-sale (taiSanSale(true)); có mã → Ưu đãi + thẻ nổi; hết → tin.maHet + Trang chủ; gio_vang như cũ',
    /if \(d\.ma\) \{ moMaSanSale\(d\.ma\); return; \}/.test(app) && /taiSanSale\(true\)\.then/.test(app) && /datMaNoiBat\(m\.ma\); moUuDai\(\)/.test(app)
    && /if \(ds\) datThongBao\(nd\('tin\.maHet'\)\);\s*di\(taoDuongDan\('trangchu'\)\);/.test(app) && /if \(d\.gioVang\) \{ moGioVang\(\);/.test(app));
  k('A3 lời /ma-san-sale về muộn (> CHO_MO_MS = 8 giây) hoặc khách đã sang màn khác → không kéo khách đi (soát vòng 1)',
    /const tu = window\.location\.pathname, luc = Date\.now\(\);/.test(app) && /if \(window\.location\.pathname !== tu \|\| Date\.now\(\) - luc > CHO_MO_MS\) return;/.test(app)
    && /export const CHO_MO_MS = 8000;/.test(docTho('src/maSanSale.js')));
  k('A2 ô mã giảm ở Giỏ nhận đủ mã dài nhất (maxLength = MA_TOI_DA = 64, khớp bộ lọc mã); mã dài xuống dòng trong thẻ (.vc-ma overflow-wrap:anywhere — soát vòng 1)',
    /maxLength=\{MA_TOI_DA\}/.test(docTho('src/pages/GioHang.jsx')) && /export const MA_TOI_DA = 64;/.test(docTho('src/maSanSale.js'))
    && /\.vc-ma\{[^}]*overflow-wrap:anywhere/.test(docTho('src/giaoDien/voucher.css')));
  k('A2 App.jsx: "Dùng mã" → datMaGiam (ô mã giảm của giỏ, như mã khách mới) rồi Giỏ hàng; giỏ trống → ud.ss.gioRong + Menu (mã giữ)',
    /const dungMaSanSale = \(ma\) => \{ datMaGiam\(ma\); if \(gio\.length\) di\(taoDuongDan\('giohang'\)\); else \{ datThongBao\(nd\('ud\.ss\.gioRong', \{ ma \}\)\); moMenu\(\); \} \};/.test(app)
    && /dungMaSanSale=\{dungMaSanSale\}/.test(app));

  console.log('Phần 4 — danh mục /admin, giao diện, POS giả');
  const ND = await napAn('src/noiDung/nd.js');
  const IDX = await napAn('src/noiDung/nd/index.js');
  const MN = await napAn('src/noiDung/manNhom.js');
  await thu('A4 danh mục: hien.uudai.sanSale (battat, mặc định bật), ud.ss.tieuDe / han / luot / nut / gioRong, tin.maHet "Mã đã hết", ud.ss.pos khoá 🔒 POS; kiemDanhMuc sạch', () => {
    const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
    const moi = ['hien.uudai.sanSale', 'ud.ss.tieuDe', 'ud.ss.han', 'ud.ss.luot', 'ud.ss.nut', 'ud.ss.gioRong', 'ud.ss.pos', 'tin.maHet'];
    return [moi.every((x) => DM[x]) && DM['hien.uudai.sanSale'].loai === 'battat' && DM['hien.uudai.sanSale'].macDinh === true && DM['ud.ss.pos'].khoaBoi === 'pos'
      && DM['tin.maHet'].macDinh === 'Mã đã hết' && J(DM['ud.ss.han'].bien) === J(['ngay']) && J(DM['ud.ss.luot'].bien) === J(['so']) && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0
      && !moi.some((x) => /nợ/i.test(String(DM[x].macDinh || ''))), moi.filter((x) => !DM[x]).join(',')];
  });
  await thu('A4 tới được ở /admin: mục ud.ss.* ở nhóm "Ưu đãi" (tuyến uudai), tin.maHet ở nhóm "Hộp tin" (tuyến trangchu); Tìm chữ "san sale" ra ud.ss.tieuDe', () => {
    const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
    return [DM['ud.ss.tieuDe'].man === 'Ưu đãi' && MN.nhomCuaTrang('uudai').includes('Ưu đãi') && DM['tin.maHet'].man === 'Hộp tin' && MN.nhomCuaTrang('trangchu').includes('Hộp tin')
      && MN.timChu(IDX.DANH_MUC, 'san sale', (m) => m.macDinh).some((m) => m.khoa === 'ud.ss.tieuDe')];
  });
  const ud = docTho('src/pages/UuDai.jsx');
  k('A4 UuDai.jsx: khối sau Chương trình đặc biệt, ẩn được bằng ndHien("hien.uudai.sanSale"); thẻ .voucher + .vc-ma + nút .use (khuôn demo / thẻ voucher); chữ qua nd() + data-nd',
    /<KhoiChuongTrinh [^\n]*\/>\n\s*\{ndHien\('hien\.uudai\.sanSale'\) && <KhoiSanSale /.test(ud) && /className=\{`voucher vc-ss\$\{noiBat \? ' vc-noi' : ''\}`\}/.test(ud) && /className="vc-ma" \{\.\.\.SS_POS\}/.test(ud)
    && /className="use vc-nut" onClick=\{dung\} \{\.\.\.ndDau\('ud\.ss\.nut'\)\}>\{nd\('ud\.ss\.nut'\)\}/.test(ud) && /<Chu k="ud\.ss\.tieuDe" as="h2" \/>/.test(ud) && /if \(!ds \|\| !ds\.length\) return null;/.test(ud));
  const css = docTho('src/giaoDien/voucher.css');
  k('A4 CSS mới chỉ dùng biến màu của demo (--muted, --forest), không phông mới', /\.vc-ss-phu\{font-size:10\.5px;color:var\(--muted\)\}/.test(css) && /\.voucher\.vc-noi\{box-shadow:0 0 0 2px var\(--forest\)\}/.test(css));
  const pg = docTho('viec/KH-THU-TONG-1/pos_gia.js');
  const PG = (() => { try { return require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { return null; } })();
  await thu('POS giả: GET /ma-san-sale KHÔNG token; mặc định { data: [] }; tinh.sanSale = true → 3 mã mẫu đủ 4 trường; 404 → POS cũ', () => {
    const pos = PG.taoPos();
    const a = pos.traLoiKh('GET', '/ma-san-sale', new URLSearchParams(), undefined, '');
    pos.tinh.sanSale = true; const b = pos.traLoiKh('GET', '/ma-san-sale', new URLSearchParams(), undefined, '');
    pos.tinh.sanSale = 404; const c = pos.traLoiKh('GET', '/ma-san-sale', new URLSearchParams(), undefined, '');
    return [a.st === 200 && J(a.o.data) === '[]' && b.st === 200 && b.o.data.length === 3 && b.o.data.every((x) => J(Object.keys(x)) === J(['ma', 'mo_ta', 'het_han', 'con_luot'])) && c.st === 404
      && /sanSale: false/.test(pg), J({ a, c })];
  });

  console.log('Phần 5 — App thật trong Chromium + POS giả');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw, PG).catch((e) => k('Phần 5 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw, PG) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luuAnh = process.env.LUU_ANH_DIR;
  if (luuAnh) fs.mkdirSync(luuAnh, { recursive: true });
  const SDT = '0912000111';
  // Một máy: khách vãng lai (tok null) hoặc đã đăng nhập; giỏ gieo MỘT lần (tải lại không gieo lại).
  async function may(ten, { rong = 390, dn = false, gio = null, sanSale = true, nd = null, maDai = false } = {}, chay) {
    const pos = taoPos(); pos.tinh.sanSale = sanSale; pos.tinh.hopTin = true;
    if (maDai) pos.maSanSale.push({ ma: 'SIEU_SALE_GIANG_SINH_' + 'X'.repeat(43), mo_ta: 'Mã dài nhất (64 ký tự)', het_han: null, con_luot: null });
    if (nd) { pos.nd.ban.push({ so_ban: 1, gia_tri: nd, ghi_chu: '', nguoi: { ten_dang_nhap: 'linh' }, luc: '2026-12-09T10:00:00' }); pos.nd.dangChay = 1; }
    const tok = dn ? pos.capToken(SDT) : '';
    const vet = dn ? (await nap('src/luuMay.js')).dauVet(SDT) : ''; // máy đã biết khách này (giỏ gieo không bị dọn như của khách khác)
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(([t, g, v]) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (!sessionStorage.getItem('gieo')) { sessionStorage.setItem('gieo', '1'); if (t) { localStorage.setItem('kh_token', t); localStorage.setItem('kh_chu', v); localStorage.setItem('kh_qua_bao', '1'); } if (g) localStorage.setItem('kh_gio', g); }
    }, [tok, gio, vet]);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const theDs = (t) => t.locator('#rewards .vc-ss').evaluateAll((es) => es.map((e) => ({
    ma: e.getAttribute('data-ma'), t: (e.querySelector('.t') || {}).textContent || '', vcMa: e.querySelector('.vc-ma').textContent,
    phu: [...e.querySelectorAll('.vc-ss-phu')].map((x) => [x.getAttribute('data-nd'), x.textContent]), nut: e.querySelector('button.use').textContent, nutNd: e.querySelector('button.use').getAttribute('data-nd'),
    noi: e.classList.contains('vc-noi'), viTri: e.getBoundingClientRect().top,
  })));
  const goiSs = (pos) => pos.goi.filter((g) => g.duong === '/ma-san-sale');
  const toast = (t) => t.locator('.toast').innerText().catch(() => '');
  const tranNgang = (t) => t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

  for (const rong of [390, 360, 430]) {
    await may(`vãng lai ${rong}`, { rong }, async (t, pos) => {
      await t.goto(URL0 + '/uudai'); await t.locator('#rewards .vc-ss').first().waitFor();
      const ds = await theDs(t);
      k(`C1 [${rong}] khách vãng lai mở /uudai (không bắt đăng nhập): khối "Mã săn sale" (data-nd ud.ss.tieuDe), 3 thẻ theo thứ tự POS`,
        new URL(t.url()).pathname === '/uudai' && (await t.locator('#rewards .vc-ss-khoi h2[data-nd="ud.ss.tieuDe"]').innerText()) === 'Mã săn sale' && J(ds.map((x) => x.ma)) === J(['SALE10', 'FREESHIP', 'TRA_MOI']), J(ds));
      k(`C1 [${rong}] mỗi thẻ đúng 4 trường: mã, mo_ta nguyên văn, "Hạn đến dd/mm" chỉ khi có hạn, "Còn N lượt" chỉ khi là số; nút "Dùng mã"`,
        ds[0].t === 'Giảm 10% tối đa 20.000đ cho đơn từ 50.000đ' && ds[0].vcMa === 'SALE10' && J(ds[0].phu) === J([['ud.ss.han', 'Hạn đến 31/12'], ['ud.ss.luot', 'Còn 25 lượt']])
        && J(ds[1].phu) === J([['ud.ss.luot', 'Còn 7 lượt']]) && J(ds[2].phu) === J([['ud.ss.han', 'Hạn đến 05/01']]) && ds.every((x) => x.nut === 'Dùng mã' && x.nutNd === 'ud.ss.nut'), J(ds));
      k(`C1 [${rong}] GET /ma-san-sale không token; chữ POS gắn data-nd-khoa pos (🔒 ở /admin); không tràn ngang; không chữ "nợ"`,
        goiSs(pos).length >= 1 && goiSs(pos).every((g) => !g.auth) && (await t.locator('#rewards .vc-ss .vc-ma[data-nd="ud.ss.pos"][data-nd-khoa="pos"]').count()) === 3
        && !(await tranNgang(t)) && !/nợ/i.test(await t.locator('body').innerText()));
      if (luuAnh) { await t.locator('#rewards .vc-ss-khoi').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luuAnh, `uudai_ma_san_sale_${rong}.png`) }); }
      await t.locator('#rewards .vc-ss[data-ma="SALE10"] button.use').click();
      await t.waitForURL(/\/menu/);
      k(`C3 [${rong}] giỏ trống: "Dùng mã" → Menu + báo nhẹ "Đã giữ mã SALE10…"`, /Đã giữ mã SALE10/.test(await toast(t)), await toast(t));
      await t.evaluate(() => { history.pushState(null, '', '/mon/tra-luc-bao'); dispatchEvent(new PopStateEvent('popstate')); });
      await t.locator('.detail-addcart').click(); await t.waitForURL(/\/menu/);
      await t.locator('.tabbar .tab', { hasText: 'Giỏ hàng' }).click(); await t.locator('#cart .promo-box input').waitFor();
      k(`C3 [${rong}] thêm món rồi mở giỏ → ô mã giảm đã có SALE10 (mã giữ qua Menu)`, (await t.locator('#cart .promo-box input').inputValue()) === 'SALE10');
      if (luuAnh && rong === 390) await t.screenshot({ path: path.join(luuAnh, `gio_ma_san_sale_vang_lai_${rong}.png`) });
    });
  }

  await may('mã dài 360', { rong: 360, maDai: true }, async (t) => {
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .vc-ss[data-ma^="SIEU_SALE"]').waitFor();
    const r = await t.locator('#rewards .vc-ss[data-ma^="SIEU_SALE"]').evaluate((e) => { const a = e.getBoundingClientRect(), m = e.querySelector('.vc-ma').getBoundingClientRect(), n = e.querySelector('button.use').getBoundingClientRect();
      return { phai: a.right, maPhai: m.right, nutPhai: n.right, rong: window.innerWidth }; });
    k('C9 [360] mã dài nhất (64 ký tự) xuống dòng trong thẻ: mã và nút "Dùng mã" không tràn khỏi thẻ, trang không tràn ngang (soát vòng 1)',
      r.maPhai <= r.phai && r.nutPhai <= r.phai && r.phai <= r.rong && !(await tranNgang(t)), J(r));
    if (luuAnh) { await t.locator('#rewards .vc-ss[data-ma^="SIEU_SALE"]').evaluate((e) => e.scrollIntoView({ block: 'center' })); await cho(200); await t.screenshot({ path: path.join(luuAnh, 'uudai_ma_dai_360.png') }); }
  });

  await may('đã đăng nhập, có giỏ', { dn: true, gio: '[{"ma":"TLB","so_luong":2,"ghi_chu":""}]' }, async (t, pos) => {
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .vc-ss').first().waitFor();
    k('C2 khách đã đăng nhập: khối vẫn hiện (cùng dữ liệu), GET /ma-san-sale vẫn KHÔNG token', (await t.locator('#rewards .vc-ss').count()) === 3 && goiSs(pos).every((g) => !g.auth));
    const bg0 = pos.goi.filter((g) => g.duong === '/gio/bao-gia').length;
    await t.locator('#rewards .vc-ss[data-ma="FREESHIP"] button.use').click();
    await t.waitForURL(/\/giohang/); await t.locator('#cart .promo-box input').waitFor();
    let bg = [];
    for (let i = 0; i < 40 && !bg.length; i++) { bg = pos.goi.filter((g) => g.duong === '/gio/bao-gia').slice(bg0); if (!bg.length) await cho(100); }
    k('C2 "Dùng mã" → Giỏ hàng: ô mã giảm = FREESHIP; báo giá kế gửi ma_giam "FREESHIP" (POS kiểm lại — App không tính tiền)',
      (await t.locator('#cart .promo-box input').inputValue()) === 'FREESHIP' && bg.length >= 1 && bg[0].than && bg[0].than.ma_giam === 'FREESHIP', J(bg.map((g) => g.than && g.than.ma_giam)));
    if (luuAnh) await t.screenshot({ path: path.join(luuAnh, 'gio_ma_san_sale_390.png') });
  });

  for (const [ten, sanSale] of [['rỗng', false], ['POS cũ 404', 404]]) {
    await may(`khối ẩn — ${ten}`, { sanSale }, async (t, pos) => {
      await t.goto(URL0 + '/uudai'); await t.locator('#rewards .topbar').waitFor();
      for (let i = 0; i < 30 && !goiSs(pos).length; i++) await cho(100);
      await cho(300);
      k(`C4 /ma-san-sale ${ten} → không khối "Mã săn sale", không chữ mẫu`, goiSs(pos).length >= 1 && (await t.locator('#rewards .vc-ss-khoi').count()) === 0 && !/Mã săn sale|Dùng mã/.test(await t.locator('#rewards').innerText()));
    });
  }

  await may('chạm tin ma:', { rong: 390 }, async (t, pos) => {
    pos.tinChung = [{ id: '41', nhom: 'uu_dai', tieu_de: 'Săn sale TRA_MOI', noi_dung: 'Giảm 5.000đ mỗi ly trà mới', luc: '2026-12-09T09:00:00', het_han: null, mo: 'ma:TRA_MOI' }];
    await t.goto(URL0 + '/trangchu?mo=ma%3ATRA_MOI&tin=41'); await t.waitForURL(/\/uudai/); await t.locator('#rewards .vc-ss.vc-noi').waitFor();
    await cho(300);
    const ds = await theDs(t);
    const noi = ds.find((x) => x.noi);
    k('C5 tin đẩy mo ma:TRA_MOI → Ưu đãi, ĐÚNG thẻ TRA_MOI nổi (một thẻ), cuộn vào màn; ?mo / ?tin xoá khỏi địa chỉ; /cham tu "day"',
      ds.filter((x) => x.noi).length === 1 && noi.ma === 'TRA_MOI' && noi.viTri >= 0 && noi.viTri < 844 && !/mo=|tin=/.test(t.url())
      && pos.cham.some((c) => c.id === '41' && c.tu === 'day'), J({ ds, url: t.url(), cham: pos.cham }));
    if (luuAnh) await t.screenshot({ path: path.join(luuAnh, 'uudai_mo_tu_tin_390.png') });
    await t.locator('.tabbar .tab', { hasText: 'Trang chủ' }).click(); await t.locator('#home .tin-chuong').waitFor();
    await t.locator('#home .tin-chuong').click(); await t.locator('#hoptin .tin-o').first().waitFor();
    await t.locator('#hoptin .tin-o', { hasText: 'Săn sale TRA_MOI' }).click(); await t.waitForURL(/\/uudai/); await t.locator('#rewards .vc-ss.vc-noi').waitFor();
    k('C5 chạm tin trong hộp tin 🔔 (mo ma:TRA_MOI) → Ưu đãi, thẻ TRA_MOI nổi', (await t.locator('#rewards .vc-ss.vc-noi').getAttribute('data-ma')) === 'TRA_MOI');
    await t.locator('.tabbar .tab', { hasText: 'Menu' }).click(); await t.waitForURL(/\/menu/);
    await t.locator('.tabbar .tab', { hasText: 'Ưu đãi' }).click(); await t.locator('#rewards .vc-ss').first().waitFor(); await cho(200);
    k('C5 rời Ưu đãi rồi vào lại bằng tab → không thẻ nào còn nổi', (await t.locator('#rewards .vc-ss.vc-noi').count()) === 0);
    pos.tinh.chamSanSale = 2500; // lời /ma-san-sale về muộn; khách bấm sang Menu trong lúc chờ
    await t.goto(URL0 + '/trangchu?mo=ma%3ATRA_MOI&tin=41'); await t.locator('#home .topbar').waitFor();
    await t.locator('.tabbar .tab', { hasText: 'Menu' }).click(); await t.waitForURL(/\/menu/);
    await cho(3500);
    k('C8 lời /ma-san-sale về muộn khi khách đã sang Menu → khách ở yên Menu, không bị kéo sang Ưu đãi (soát vòng 1)', new URL(t.url()).pathname === '/menu', t.url());
    pos.tinh.chamSanSale = 0;
    const n0 = goiSs(pos).length;
    pos.maSanSale = pos.maSanSale.filter((x) => x.ma !== 'TRA_MOI'); // mã hết giữa chừng
    await t.goto(URL0 + '/trangchu?mo=ma%3ATRA_MOI&tin=41'); await cho(1200);
    k('C6 mã không còn trong /ma-san-sale → hỏi lại POS, báo "Mã đã hết" + Trang chủ', goiSs(pos).length > n0 && new URL(t.url()).pathname === '/trangchu' && /Mã đã hết/.test(await toast(t)), t.url() + ' ' + await toast(t));
    if (luuAnh) await t.screenshot({ path: path.join(luuAnh, 'ma_het_trangchu_390.png') });
    await t.goto(URL0 + '/trangchu?mo=gio_vang&tin=41'); await t.waitForURL(/\/menu\/gio-vang/);
    k('C6 mo gio_vang vẫn như cũ (Menu › Giờ vàng)', /\/menu\/gio-vang/.test(t.url()));
  });

  await may('khối tắt ở /admin', { rong: 390, nd: { 'hien.uudai.sanSale': false } }, async (t, pos) => {
    await t.goto(URL0 + '/uudai'); await t.locator('#rewards .topbar').waitFor();
    for (let i = 0; i < 30 && !pos.goi.some((g) => g.duong === '/nd/ban-dang-chay'); i++) await cho(100);
    await cho(600);
    k('C7 /admin tắt hien.uudai.sanSale (bản nội dung đang chạy) → không khối "Mã săn sale"', (await t.locator('#rewards .vc-ss-khoi').count()) === 0 && !/Dùng mã/.test(await t.locator('#rewards').innerText()));
    await t.goto(URL0 + '/trangchu?mo=ma%3ASALE10&tin=41'); await t.waitForURL(/\/uudai/); await cho(600);
    k('C7 khối tắt mà chạm tin ma:SALE10 → mở Ưu đãi (không báo "Mã đã hết")', new URL(t.url()).pathname === '/uudai' && !/Mã đã hết/.test(await toast(t)));
  });

  await trinh.close();
}
