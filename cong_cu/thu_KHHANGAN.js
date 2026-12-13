#!/usr/bin/env node
// THỬ KH-HANG-AN — hạng POS KHÔNG MỞ (không chỉ cấp, không gói đang bán — vd TEST chủ quán "tắt" bằng cách tắt hết gói) ẨN ở mọi chỗ khách thấy (chủ quán 13.12 15:06):
// bảng So sánh nhanh (Hạng thành viên), Các loại thẻ hội viên (Ưu đãi), bậc giá theo hạng trên thẻ món (Menu, Trang chủ, Trang món). Hạng chỉ cấp (Kim Cương) và hạng có gói
// (Vàng) vẫn hiện. Khách ĐANG GIỮ hạng đó vẫn thấy hạng của mình. Lọc MỘT chỗ: giaHang.hangMo áp ở heThong.dungNguCanhGia (dsHang của mọi màn).
// Phần 1 (không trình duyệt): hàm thuần + dựng màn qua dungNguCanhGia thật bằng esbuild + react-dom/server + đọc nguồn.
// Phần 2: App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js) thêm hạng kiểu TEST — KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHHANGAN.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { PG = null; }

// Đúng số POS thật trả 13.12 15:20 (GET /api/kh/hang): TEST đã tắt hết gói, Vàng có 2 gói, Kim Cương chỉ cấp.
const TEST = { id: 7, ten: 'TEST', phan_tram: 0.1, phan_tram_nhom_dac_biet: 0, chi_cap: false, goi: [], thu_bac: 1, quyen_loi: [] };
const HANG = [TEST,
  { id: 6, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 0, chi_cap: false, goi: [{ so_thang: 1, gia: 100000 }, { so_thang: 3, gia: 295000 }], thu_bac: 2, quyen_loi: [] },
  { id: 3, ten: 'Kim Cương', phan_tram: 15, phan_tram_nhom_dac_biet: 0, chi_cap: true, goi: [], thu_bac: 3, quyen_loi: [] }];
const MON = { ma: 'TRA', ten: 'Trà thử', nhom: 'tra', nhom_ten: 'Trà', gia: 40000, con_hang: true, gia_hang: [{ hang_id: 7, gia: 39960 }, { hang_id: 6, gia: 36000 }, { hang_id: 3, gia: 34000 }] };
const KHACH_TEST = { sdt: '0909', ten: 'Linh', hang: { id: 7, ten: 'TEST', phan_tram: 0.1, phan_tram_nhom_dac_biet: 0, het_han: '2027-01-31T23:59:59' } };
const coTest = (h) => /\bTEST\b/.test(h);

// Bó src/ thành CJS chạy trong node (khuôn thu_KHDQLOI): CSS rỗng; kho.js được bọc getServerSnapshot (react-dom/server đòi).
async function bo(contents) {
  const esbuild = require('esbuild');
  const kho = docTho('src/kho.js').replace('useSyncExternalStore(kho.dangKy, kho.lay)', 'useSyncExternalStore(kho.dangKy, kho.lay, kho.lay)');
  const kq = await esbuild.build({
    stdin: { contents, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', write: false, logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [{ name: 'kho-ssr', setup(b) {
      b.onResolve({ filter: /(^|\/)kho\.js$/ }, (a) => (a.importer && a.importer.startsWith(path.join(GOC, 'src')) ? { path: 'kho-ssr', namespace: 'ssr' } : undefined));
      b.onLoad({ filter: /.*/, namespace: 'ssr' }, () => ({ contents: kho, loader: 'js', resolveDir: path.join(GOC, 'src') }));
    } }],
  });
  const m = { exports: {} };
  new vm.Script(`(function (module, exports, require) {${kq.outputFiles[0].text}\n})`, { filename: 'bo.js' }).runInThisContext()(m, m.exports, require);
  return m.exports;
}

(async () => {
  console.log('Phần 1 — hàm thuần, màn dựng qua dungNguCanhGia (react-dom/server), nguồn');
  const G = { ...(await nap('src/giaHang.js')) };
  const ids = (ds) => (Array.isArray(ds) ? ds.map((h) => h.id) : ds);
  const coHam = typeof G.hangMo === 'function';
  k('A1 giaHang.hangMo có (hàm thuần MỘT chỗ)', coHam, G.loiNap || '');
  G.hangMo = coHam ? G.hangMo : () => 'thiếu hangMo'; // gốc chưa có hàm: các ca vẫn chạy (đỏ) — số ca như nhau trên gốc / nhánh
  {
    k('A2 hạng không chỉ cấp, không gói đang bán (TEST) → ẩn; Vàng (có gói) + Kim Cương (chỉ cấp) giữ, đúng thứ tự POS', J(ids(G.hangMo(HANG))) === '[6,3]', J(ids(G.hangMo(HANG))));
    k('A3 khách đang giữ TEST (hangToiId 7) → TEST vẫn có, đúng thứ tự POS', J(ids(G.hangMo(HANG, 7))) === '[7,6,3]', J(ids(G.hangMo(HANG, 7))));
    k('A3 khách giữ Vàng → TEST vẫn ẩn', J(ids(G.hangMo(HANG, 6))) === '[6,3]', J(ids(G.hangMo(HANG, 6))));
    const hong = [{ id: 9, ten: 'Bạc', phan_tram: 5, chi_cap: false, goi: [{ so_thang: 1, gia: 0 }, { so_thang: 0, gia: 1000 }, null] }];
    k('A4 gói hỏng (giá 0, số tháng 0, null) = không gói đang bán (cùng luật goiBan) → ẩn', J(ids(G.hangMo(hong))) === '[]');
    k('A4 chi_cap không phải true ("true", 1) + không gói → ẩn; chi_cap true + goi thiếu → hiện', J(ids(G.hangMo([{ id: 1, chi_cap: 'true' }, { id: 2, chi_cap: 1, goi: [] }, { id: 3, chi_cap: true }]))) === '[3]');
    k('A5 /hang chưa về / lỗi (null, undefined) → giữ nguyên (null = chưa biết, các màn chờ)', G.hangMo(null) === null && G.hangMo(undefined) === undefined && G.hangMo(null, 7) === null);
    const ban = JSON.stringify(HANG); G.hangMo(HANG, 7);
    k('A5 không sửa mảng POS (bản gốc nguyên vẹn), phần tử null bỏ qua không lỗi', JSON.stringify(HANG) === ban && J(ids(G.hangMo([null, HANG[1]]))) === '[6]');
  }

  let U = null;
  try {
    U = await bo(`import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server';
      import { NguCanhGia, dungNguCanhGia, khoHang } from './heThong.js'; import HangThanhVien from './pages/HangThanhVien.jsx'; import BangLoaiThe from './components/BangLoaiThe.jsx';
      import MonO from './components/MonO.jsx'; import TrangMon from './pages/TrangMon.jsx'; import * as DL from './duLieuKhach.js'; export { DL, khoHang };
      function Boc({ hangToi, children }) { const v = dungNguCanhGia([], hangToi); return React.createElement(NguCanhGia.Provider, { value: v }, children); }
      const C = { HangThanhVien, BangLoaiThe, MonO, TrangMon };
      export const ve = (ten, props, hangToi = null) => renderToStaticMarkup(React.createElement(Boc, { hangToi }, React.createElement(C[ten], props)));`);
  } catch (e) { k('dựng màn (esbuild)', false, String(e && e.message).split('\n')[0]); }
  if (U) {
    const D = U.DL;
    U.khoHang.dat(HANG);
    const cotSs = (h) => [...h.matchAll(/<button[^>]*class="ss-cot[^"]*"[\s\S]*?<\/button>/g)].map((m) => (m[0].match(/class="ss-ten"[^>]*>([^<]*)</) || [])[1]);
    const htv = U.ve('HangThanhVien', { daBiet: false, hId: null, doiHang() {}, lui() {}, mua() {} });
    k('B1 Hạng thành viên (khách vãng lai): So sánh nhanh chỉ Vàng + Kim Cương — KHÔNG cột TEST, không "Chưa mở bán"', J(cotSs(htv)) === J(['Vàng', 'Kim Cương']) && !coTest(htv) && !/Chưa mở bán/.test(htv), J(cotSs(htv)));
    const mo7 = U.ve('HangThanhVien', { daBiet: false, hId: '7', doiHang() {}, lui() {}, mua() {} });
    k('B2 mở thẳng /uudai/hang?h=7 (hạng đã tắt) → không chọn / không hiện TEST, về hạng bán được (Vàng)', !coTest(mo7) && /aria-checked="true" class="ss-cot l1 on"[\s\S]*?Vàng/.test(mo7), J(cotSs(mo7)));
    D.cuaToi.kho.dat({ dl: { khach: { sdt: '0909', ten: 'Linh', hang: null } }, luc: 1, loi: '' });
    const khMoi = U.ve('HangThanhVien', { daBiet: true, hId: null, doiHang() {}, lui() {}, mua() {} });
    k('B3 khách đăng nhập chưa hạng → không cột TEST', J(cotSs(khMoi)) === J(['Vàng', 'Kim Cương']) && !coTest(khMoi), J(cotSs(khMoi)));
    D.cuaToi.kho.dat({ dl: { khach: KHACH_TEST }, luc: 1, loi: '' });
    const giu = U.ve('HangThanhVien', { daBiet: true, hId: null, doiHang() {}, lui() {}, mua() {} }, { id: 7, ten: 'TEST' });
    k('B4 khách ĐANG GIỮ TEST → vẫn thấy hạng mình: cột TEST (đang chọn) + Vàng + Kim Cương', J(cotSs(giu)) === J(['TEST', 'Vàng', 'Kim Cương']) && /class="ss-cot l1 on"[\s\S]*?TEST/.test(giu), J(cotSs(giu)));
    D.cuaToi.kho.dat({ dl: null, luc: 0, loi: '' });

    const blt = U.ve('BangLoaiThe', { moHang() {} });
    k('C1 Ưu đãi › Các loại thẻ hội viên: Vàng + Kim Cương, KHÔNG TEST', /Vàng/.test(blt) && /Kim Cương/.test(blt) && !coTest(blt), blt.slice(0, 200));
    const lad = (h) => [...h.matchAll(/<div class="lad"[\s\S]*?<\/div><\/div>/g)].map((m) => [...m[0].matchAll(/<small>([^<]*)<\/small>/g)].map((x) => x[1]));
    const mo = U.ve('MonO', { mon: MON, chon() {} });
    k('D1 thẻ món (Menu / Trang chủ) khách vãng lai: bậc giá Thường · Vàng · Kim Cương — KHÔNG TEST', J(lad(mo)) === J([['Thường', 'Vàng', 'Kim Cương']]) && !coTest(mo), J(lad(mo)));
    const moGiu = U.ve('MonO', { mon: MON, chon() {} }, { id: 7, ten: 'TEST' });
    k('D2 thẻ món, khách giữ TEST → bậc có TEST (giá của khách, ô sáng .me)', J(lad(moGiu)) === J([['Thường', 'TEST', 'Vàng', 'Kim Cương']]) && /class="me l1"><small>TEST<\/small><b>39\.960<\/b>/.test(moGiu), moGiu.match(/<div class="lad"[\s\S]*?<\/div><\/div>/) || '');
    const moVang = U.ve('MonO', { mon: MON, chon() {} }, { id: 6, ten: 'Vàng' });
    k('D3 thẻ món, khách giữ Vàng → không TEST, ô sáng là Vàng', J(lad(moVang)) === J([['Thường', 'Vàng', 'Kim Cương']]) && /class="me l1"><small>Vàng<\/small><b>36\.000<\/b>/.test(moVang), J(lad(moVang)));
    let tm = '';
    try { tm = U.ve('TrangMon', { mon: MON, lui() {}, moQR() {}, them() {} }); } catch (e) { tm = 'LOI ' + String(e && e.message); }
    const ladd = (h) => (h.match(/<div class="ladd"[\s\S]*?<\/div><\/div>/) || [''])[0];
    k('D4 Trang món khách vãng lai: bậc giá chi tiết không TEST (Vàng, Kim Cương có)', !!ladd(tm) && !coTest(tm) && /Vàng/.test(ladd(tm)) && /Kim Cương/.test(ladd(tm)), ladd(tm) || tm.slice(0, 200));
    let tmGiu = '';
    try { tmGiu = U.ve('TrangMon', { mon: MON, lui() {}, moQR() {}, them() {} }, { id: 7, ten: 'TEST' }); } catch (e) { tmGiu = 'LOI ' + String(e && e.message); }
    k('D4 Trang món khách giữ TEST → bậc có TEST (giá của khách)', /TEST/.test(ladd(tmGiu)) && /39\.960/.test(ladd(tmGiu)), ladd(tmGiu) || tmGiu.slice(0, 200));
    U.khoHang.dat([HANG[1], { ...HANG[2] }]);
    const moKc = U.ve('MonO', { mon: MON, chon() {} });
    k('D5 K5: POS không còn TEST trong /hang → như cũ (Thường · Vàng · Kim Cương)', J(lad(moKc)) === J([['Thường', 'Vàng', 'Kim Cương']]), J(lad(moKc)));
  }

  const ht = boCT(docTho('src/heThong.js'));
  k('E1 lọc MỘT chỗ: heThong.dungNguCanhGia đưa dsHang = hangMo(/hang của POS, id hạng khách) cho mọi màn', /const dsHang = useMemo\(\(\) => hangMo\(dsHangPos, toiId\), \[dsHangPos, toiId\]\);/.test(ht)
    && /const toiId = hangToi \? hangToi\.id : null;/.test(ht) && /dsHang, hangToi, coMenu/.test(ht));
  const tepSrc = fs.readdirSync(path.join(GOC, 'src'), { recursive: true }).filter((f) => /\.(jsx?|mjs)$/.test(f)).map((f) => path.posix.join('src', f.split(path.sep).join('/')));
  const dung = (re) => tepSrc.filter((f) => re.test(boCT(docTho(f))));
  k('E2 kho /hang (khoHang) chỉ đọc ở heThong.js — không màn nào lấy /hang chưa lọc', J(dung(/\bkhoHang\b/)) === J(['src/heThong.js']), J(dung(/\bkhoHang\b/)));
  k('E2 hangMo chỉ ở giaHang.js (định nghĩa) + heThong.js (áp) — không rải lọc khắp màn', J(dung(/\bhangMo\b/).sort()) === J(['src/giaHang.js', 'src/heThong.js']), J(dung(/\bhangMo\b/)));
  k('E3 mọi màn KHÁCH đọc danh sách hạng qua dungGia().dsHang (layHang chỉ ở api / heThong + trang quản trị Kiểm khớp /admin/kiemkhop — xem dữ liệu thô POS)',
    J(dung(/\blayHang\b/).sort()) === J(['src/api.js', 'src/heThong.js', 'src/pages/KiemKhop.jsx']), J(dung(/\blayHang\b/)));

  console.log('Phần 2 — App thật trong Chromium + POS giả có hạng TEST (goi: [])');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  // POS giả + hạng TEST (id 7, goi []) đứng ĐẦU /hang như POS thật; mọi món có dòng gia_hang của hạng 7. giuTest: khách 0909123456 đang giữ TEST.
  async function may(ten, { dangNhap = false, giuTest = false, rong = 390, duong = '/uudai/hang' } = {}, chay) {
    const pos = taoPos();
    if (giuTest) pos.khach.get('0909123456').hang = { ...KHACH_TEST.hang };
    const goc = pos.traLoiKh;
    pos.traLoiKh = (pt, d, tv, th, a) => {
      const x = goc(pt, d, tv, th, a);
      if (pt === 'GET' && d === '/hang' && x.st === 200) x.o.data = [{ ...TEST, anh: null }, ...x.o.data];
      if (pt === 'GET' && d === '/menu' && x.st === 200) x.o.data.forEach((m) => { if (Array.isArray(m.gia_hang) && m.gia_hang.length) m.gia_hang = [{ hang_id: 7, gia: Math.round(m.gia * 0.999) }, ...m.gia_hang]; });
      return x;
    };
    const tok = dangNhap ? pos.capToken('0909123456') : '';
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript(({ tok }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); if (tok) localStorage.setItem('kh_token', tok);
    }, { tok });
    await ganVao(ctx, pos);
    const t = await ctx.newPage();
    const loi = [];
    t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    t.setDefaultTimeout(6000);
    try {
      await t.goto(URL0 + duong); await t.waitForTimeout(1500);
      const x = t.locator('.sheet.show').getByText('Để sau', { exact: true }); if (await x.count()) { await x.first().click(); await t.waitForTimeout(300); }
      await chay(t, pos);
      k(`${ten}: không lỗi trang`, loi.length === 0, J(loi));
    } catch (e) { k(`${ten}: chạy hết`, false, String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  const chu = async (t, sel) => (await t.locator(sel).allInnerTexts()).join(' | ').replace(/\s+/g, ' ');
  const tenCot = async (t) => t.locator('#buycard .ss button.ss-cot .ss-ten').allInnerTexts();
  const than = async (t) => t.locator('body').innerText();

  for (const rong of [390, 360, 430]) {
    await may(`F1 [${rong}] Hạng thành viên, khách vãng lai`, { rong }, async (t) => {
      await t.locator('#buycard .ss').waitFor(); await t.waitForTimeout(300);
      const c = await tenCot(t);
      k(`F1 [${rong}] So sánh nhanh: Bạc · Vàng · Kim cương — KHÔNG cột TEST, không "Chưa mở bán"`, J(c) === J(['Bạc', 'Vàng', 'Kim cương']) && !coTest(await than(t)) && !/Chưa mở bán/i.test(await than(t)), J(c));
      const tran = await t.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      k(`F1 [${rong}] không tràn ngang`, !tran);
    });
  }
  await may('F2 mở thẳng hạng đã tắt /uudai/hang?h=7', { duong: '/uudai/hang?h=7' }, async (t) => {
    await t.locator('#buycard .ss').waitFor(); await t.waitForTimeout(300);
    k('F2 /uudai/hang?h=7 → không TEST trên màn, có nút mua được (không nút mờ "Chưa mở bán")', !coTest(await than(t)) && (await t.locator('#buycard .checkout-btn.btn-disabled').count()) === 0, await chu(t, '#buycard .ss .on'));
  });
  await may('F3 Ưu đãi › Các loại thẻ (vãng lai)', { duong: '/uudai' }, async (t) => {
    await t.locator('.ud-bang').waitFor(); await t.waitForTimeout(300);
    const b = await chu(t, '.ud-bang');
    k('F3 bảng Các loại thẻ hội viên: Bạc, Vàng, Kim cương — KHÔNG TEST', /Bạc/.test(b) && /Vàng/.test(b) && /Kim cương/i.test(b) && !coTest(await than(t)), b.slice(0, 200));
  });
  for (const [duong, ten] of [['/menu', 'Menu'], ['/trangchu', 'Trang chủ']]) {
    await may(`F4 ${ten} máy tính 1280 (vãng lai)`, { rong: 1280, duong }, async (t) => {
      await t.locator('.lad').first().waitFor(); await t.waitForTimeout(300);
      const l = await chu(t, '.lad');
      k(`F4 ${ten} [1280]: thẻ món có bậc giá (Thường · Bạc · Vàng) — KHÔNG TEST ở đâu trên màn`, /Vàng/i.test(l) && !coTest(l) && !coTest(await than(t)), l.slice(0, 200));
    });
  }
  await may('F5 Trang món (vãng lai)', { duong: '/mon/tra-pho-nhi-tao-do' }, async (t) => {
    await t.locator('.ladd').first().waitFor(); await t.waitForTimeout(300);
    const l = await chu(t, '.ladd');
    k('F5 Trang món: bậc giá chi tiết có Vàng, KHÔNG TEST', /Vàng/i.test(l) && !coTest(l) && !coTest(await than(t)), l);
  });
  await may('F6 khách đăng nhập chưa hạng', { dangNhap: true }, async (t) => {
    await t.locator('#buycard .ss').waitFor(); await t.waitForTimeout(600);
    k('F6 khách đăng nhập chưa hạng: So sánh nhanh không TEST', J(await tenCot(t)) === J(['Bạc', 'Vàng', 'Kim cương']), J(await tenCot(t)));
  });
  await may('F7 khách ĐANG GIỮ TEST', { dangNhap: true, giuTest: true }, async (t) => {
    await t.locator('#buycard .ss').waitFor(); await t.waitForTimeout(800);
    const c = await tenCot(t);
    k('F7 khách đang giữ TEST → So sánh nhanh vẫn có cột TEST (hạng mình, đang chọn)', J(c) === J(['TEST', 'Bạc', 'Vàng', 'Kim cương']) && coTest(await chu(t, '#buycard .ss .ss-cot.on')), J(c));
    await t.goto(URL0 + '/menu'); await t.waitForTimeout(1200);
    const me = await chu(t, '#catalog .lad .me');
    k('F7 khách giữ TEST → thẻ món: ô sáng (.me) là TEST (giá của khách)', coTest(me), me.slice(0, 120));
  });
  await trinh.close();
}
