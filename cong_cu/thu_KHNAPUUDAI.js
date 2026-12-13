#!/usr/bin/env node
// THỬ KH-NAP-UUDAI — khối gói nạp ở tab Ưu đãi (chủ quán 13.12 15:06 "Phần nạp tiền nên có trong mục Ưu đãi"): khối của Menu › "Nạp tiền vào ví" tách thành MỘT
// thành phần dùng chung src/components/KhoiGoiNap.jsx; Ưu đãi đặt nó ở cột phải (.ud-cot thứ hai) ngay dưới bảng các loại thẻ (vãng lai) / ví voucher + lịch sử điểm
// (đã đăng nhập), tiêu đề kiểu mục Ưu đãi (sec-head h2 — hoa của demo). Bấm Nạp: đã đăng nhập → /uudai/vi/nap?goi=<mã>; chưa → Đăng nhập rồi về đúng gói.
// Ẩn cả khối khi không có gói (rỗng / lỗi / chưa về), `hien.vt.nap` tắt hoặc công tắc mới `hien.ud.nap` tắt. Menu giữ như cũ.
// Phần 1 (không trình duyệt): danh mục + dựng màn Ưu đãi bằng esbuild + react-dom/server + đọc nguồn.
// Phần 2: App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js, 2 gói nạp mẫu) — KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHNAPUUDAI.js → dòng cuối "n đạt · m hỏng".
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
const SO_ANH = process.env.CHUP_ANH_DUYET ? path.join(GOC, 'viec/KH-NAP-UUDAI/so_anh') : ''; // chỉ khi chụp ảnh cho chủ quán duyệt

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

const GOI = [{ ma: 2, ten: 'Gói 200K', tra: 200000, vao: 210000, anh: null }, { ma: 1, ten: 'Gói 100K', tra: 100000, vao: 100000, anh: null }];
const HANG = [{ id: 2, anh: null, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, chi_cap: false, goi: [{ so_thang: 12, gia: 450000 }], thu_bac: 2, gia_the: 450000, thu_tu: 2, quyen_loi: [] }];

(async () => {
  console.log('Phần 1 — danh mục, màn Ưu đãi (react-dom/server), nguồn');
  const IDX = await nap('src/noiDung/nd/index.js'), ND = await nap('src/noiDung/nd.js'), MN = await nap('src/noiDung/manNhom.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const bat = DM['hien.ud.nap'], td = DM['ud.nap.tieuDe'];
  k('A1 công tắc MỚI hien.ud.nap: battat, mặc định BẬT, nhóm "Ưu đãi"', !!bat && bat.loai === 'battat' && bat.macDinh === true && bat.man === 'Ưu đãi', J(bat));
  k('A1 tiêu đề khối ở Ưu đãi ud.nap.tieuDe "Nạp tiền vào ví": chữ sửa được, nhóm "Ưu đãi"', !!td && td.loai === 'chu' && !td.khoaBoi && td.macDinh === 'Nạp tiền vào ví' && td.man === 'Ưu đãi', J(td));
  k('A1 danh mục sạch (kiemDanhMuc)', typeof ND.kiemDanhMuc === 'function' && ND.kiemDanhMuc(IDX.DANH_MUC || []).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC || []).slice(0, 3).join(' | ') : ND.loiNap);
  k('A1 mục tới được ở /admin: màn uudai có nhóm "Ưu đãi" (khoá mới) + "Menu" (menu.nap.phu / nut) + "Ví của tôi" (vt.goi.*)', !!MN.nhomCuaTrang && ['Ưu đãi', 'Menu', 'Ví của tôi'].every((n) => MN.nhomCuaTrang('uudai').includes(n)));
  const HN = (() => { try { return require(path.join(GOC, 'cong_cu/ha_no_chu.js')); } catch { return null; } })();
  const demKhoi = HN ? HN.demTatCa(GOC)['src/components/KhoiGoiNap.jsx'] : undefined;
  k('A2 tệp mới src/components/KhoiGoiNap.jsx có, 0 chữ tiếng Việt viết thẳng (K10)', fs.existsSync(path.join(GOC, 'src/components/KhoiGoiNap.jsx')) && !demKhoi, String(demKhoi));

  let U = null;
  try {
    U = await bo(`import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import { NguCanhGia } from './heThong.js'; import UuDai from './pages/UuDai.jsx';
      import * as DL from './duLieuKhach.js'; export { DL }; export { datBanNoiDung } from './noiDung/nd.js';
      export const ve = (props, dsHang = null) => renderToStaticMarkup(React.createElement(NguCanhGia.Provider, { value: { tt: null, maGv: new Set(), dsHang, hangToi: null, coMenu: false, soMon: 0 } },
        React.createElement(UuDai, { menu: [], chonMon() {}, moQR() {}, moGioVang() {}, moDangNhap() {}, moTaiKhoan() {}, moHang() {}, moHoSo() {}, moVi() {}, moNap() {}, moNapGoi() {}, moDoiQua() {}, ...props })));`);
  } catch (e) { k('dựng màn Ưu đãi (esbuild)', false, String(e && e.message).split('\n')[0]); }
  if (U) {
    const D = U.DL;
    D.cuaToi.kho.dat({ dl: { khach: { sdt: '0909', ten: 'Linh', hang: null, so_du_vi: 50000 } }, luc: 1, loi: '' });
    D.cuaDiem.kho.dat({ dl: { points: 120, history: [] }, luc: 1, loi: '' });
    const datGoi = (dl, loi = '') => D.cuaGoiNap.kho.dat({ dl, luc: dl ? Date.now() : 0, loi });
    const khoi = (h) => (h.match(/<div class="mn-nap">[\s\S]*$/) || [''])[0];
    const coKhoi = (h) => /<div class="mn-nap">/.test(h);
    datGoi({ data: GOI });
    const vl = U.ve({ dangNhap: false }, HANG), dn = U.ve({ dangNhap: true }, HANG);
    for (const [ten, h] of [['vãng lai', vl], ['đã đăng nhập', dn]]) {
      const x = khoi(h);
      k(`B1 [${ten}] Ưu đãi có khối gói nạp: tiêu đề sec-head h2 "Nạp tiền vào ví" (data-nd ud.nap.tieuDe), dòng phụ, 2 thẻ gói, nút "Nạp", dòng nhỏ cuối`,
        /^<div class="mn-nap"><div class="sec-head"><h2[^>]*data-nd="ud\.nap\.tieuDe"[^>]*>Nạp tiền vào ví<\/h2><\/div>/.test(x) && /class="mn-nap-phu"[^>]*data-nd="menu\.nap\.phu"|data-nd="menu\.nap\.phu"[^>]*class="mn-nap-phu"/.test(x)
        && (x.match(/class="vt-goi mn-nap-goi"/g) || []).length === 2 && (x.match(/data-nd="menu\.nap\.nut"[^>]*>Nạp<\/button>/g) || []).length === 2 && /data-nd="vt\.goi\.nho"/.test(x), x.slice(0, 400));
      k(`B1 [${ten}] số gói từ POS: "Gói 200K" trả 200.000đ → vào ví 210.000đ, nhãn thưởng +10.000đ chỉ ở gói có thưởng`, /Gói 200K/.test(x) && /210\.000đ/.test(x) && (x.match(/class="vt-goi-thuong"/g) || []).length === 1 && /\+10\.000đ/.test(x));
    }
    k('B2 vãng lai: khối nằm ở cột phải NGAY DƯỚI bảng các loại thẻ (cùng .ud-cot)', /<div class="ud-cot"><div class="ud-bang-khoi">[\s\S]*?<\/div><div class="mn-nap">/.test(vl) && vl.indexOf('ud-bang-khoi') < vl.indexOf('class="mn-nap"'));
    k('B2 đã đăng nhập: khối ở cột phải ngay dưới ví voucher + lịch sử điểm', dn.indexOf('id="ud-lich-su"') > 0 && dn.indexOf('id="ud-lich-su"') < dn.indexOf('class="mn-nap"') && dn.lastIndexOf('<div class="ud-cot">') < dn.indexOf('id="ud-lich-su"'));
    k('B2 chỉ MỘT khối gói nạp trên Ưu đãi', (dn.match(/class="mn-nap"/g) || []).length === 1 && (vl.match(/class="mn-nap"/g) || []).length === 1);
    datGoi({ data: [] });
    k('B3 POS trả rỗng → không khối (không khung rỗng)', !coKhoi(U.ve({ dangNhap: false }, HANG)) && !coKhoi(U.ve({ dangNhap: true }, HANG)));
    datGoi(null, 'Lời POS giả: LOI_MAY_CHU');
    k('B3 /goi-nap lỗi → không khối, không câu lỗi', !coKhoi(U.ve({ dangNhap: true }, HANG)) && !/LOI_MAY_CHU/.test(U.ve({ dangNhap: true }, HANG)));
    datGoi(null);
    k('B3 /goi-nap chưa về → không khối (không số bịa)', !coKhoi(U.ve({ dangNhap: false }, HANG)));
    datGoi({ data: [{ ma: 0, ten: '', tra: 'x', vao: null }] });
    k('B3 gói hỏng (mã / tên / số không hợp lệ) → bị bỏ → không khối', !coKhoi(U.ve({ dangNhap: false }, HANG)));
    datGoi({ data: GOI });
    U.datBanNoiDung({ so_ban: 1, gia_tri: { 'hien.ud.nap': false } });
    k('B4 /admin tắt hien.ud.nap → ẩn khối ở Ưu đãi', !coKhoi(U.ve({ dangNhap: false }, HANG)) && !coKhoi(U.ve({ dangNhap: true }, HANG)));
    U.datBanNoiDung({ so_ban: 2, gia_tri: { 'hien.vt.nap': false } });
    k('B4 /admin tắt hien.vt.nap (nút Nạp chung) → ẩn khối ở Ưu đãi', !coKhoi(U.ve({ dangNhap: true }, HANG)));
    U.datBanNoiDung({ so_ban: 3, gia_tri: { 'hien.menu.nap': false } });
    k('B4 tắt hien.menu.nap (công tắc riêng của Menu) → Ưu đãi VẪN có khối (công tắc mỗi màn riêng)', coKhoi(U.ve({ dangNhap: true }, HANG)));
    U.datBanNoiDung({ so_ban: 4, gia_tri: { 'ud.nap.tieuDe': 'Nạp ví nhận thưởng' } });
    k('B4 sửa tiêu đề ở /admin (ud.nap.tieuDe) → Ưu đãi đổi chữ', />Nạp ví nhận thưởng<\/h2>/.test(U.ve({ dangNhap: true }, HANG)));
    U.datBanNoiDung({ so_ban: 5, gia_tri: {} });
  }

  const ud = boCT(docTho('src/pages/UuDai.jsx')), app = boCT(docTho('src/App.jsx')), me = boCT(docTho('src/pages/Menu.jsx')), kh = boCT(docTho('src/components/KhoiGoiNap.jsx'));
  k('C1 MỘT khối dùng chung: Menu và Ưu đãi cùng vẽ <KhoiGoiNap; thẻ gói (vt-goi mn-nap-goi) chỉ còn ở KhoiGoiNap.jsx', /<KhoiGoiNap /.test(me) && /<KhoiGoiNap /.test(ud) && /className="vt-goi mn-nap-goi"/.test(kh) && !/vt-goi/.test(me + ud));
  k('C1 Menu giữ tiêu đề cũ (cat-title + ảnh nhóm Nạp, menu.nap.tieuDe) và công tắc hien.menu.nap', /<KhoiGoiNap moNapGoi=\{moNapGoi\} tieuDe=\{<div className="cat-title" \{\.\.\.ndDau\('menu\.nap\.tieuDe'\)\}><AnhPos duong=\{anh\.nap\}/.test(me) && /ndHien\('hien\.menu\.nap'\)/.test(me));
  k('C1 khối tự ẩn: không gói / hien.vt.nap tắt / bat tắt → null; Ưu đãi truyền bat = hien.ud.nap, tiêu đề sec-head ud.nap.tieuDe',
    /if \(!bat \|\| !ndHien\('hien\.vt\.nap'\) \|\| dsGoi\.length === 0\) return null;/.test(kh) && /<KhoiGoiNap bat=\{ndHien\('hien\.ud\.nap'\)\} moNapGoi=\{moNapGoi\} tieuDe=\{<div className="sec-head"><Chu k="ud\.nap\.tieuDe" as="h2" \/><\/div>\} \/>/.test(ud));
  k("C2 App.jsx: <UuDai … moNapGoi={(ma) => di(taoDuongDan('napvi', { goi: ma }))}> — cùng luồng Menu (chưa đăng nhập: tuyến napvi canDN → /dangnhap?tiep=… rồi về đúng gói)",
    /<UuDai [^\n]*moNapGoi=\{\(ma\) => di\(taoDuongDan\('napvi', \{ goi: ma \}\)\)\}/.test(app) && /<Menu [^\n]*moNapGoi=\{\(ma\) => di\(taoDuongDan\('napvi', \{ goi: ma \}\)\)\}/.test(app));
  const DD = await nap('src/duongDan.js'), LD = await nap('src/luongDangNhap.js');
  if (DD.taoDuongDan && LD.canDangNhap) {
    const dich = DD.taoDuongDan('napvi', { goi: 2 }), dn = DD.taoDuongDan('dangnhap', { tiep: dich });
    k('C2 luồng đăng nhập giữ đích: /uudai/vi/nap?goi=2 cần đăng nhập → /dangnhap?tiep=… → đăng nhập xong về đúng /uudai/vi/nap?goi=2', dich === '/uudai/vi/nap?goi=2' && LD.canDangNhap('napvi', false) && !LD.canDangNhap('napvi', true)
      && DD.docDuongDan(dn).tham.tiep === dich && LD.dichSauDangNhap(DD.docDuongDan(dn).tham.tiep, '') === dich, `${dich} · ${dn}`);
  } else k('C2 nạp duongDan.js / luongDangNhap.js', false, DD.loiNap || LD.loiNap);

  console.log('Phần 2 — App thật trong Chromium + POS giả');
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
  // goi: 'co' (POS giả: 2 gói) · 'rong' · 'loi' (500). ban: bản nội dung /admin. sdtMay: máy nhớ số (màn Đăng nhập chỉ hỏi mật khẩu).
  async function may(ten, { dangNhap = true, goi = 'co', ban = null, rong = 390, cao = 844, duong = '/uudai' } = {}, chay) {
    const pos = taoPos();
    if (ban) { pos.nd.ban.push({ so_ban: 1, gia_tri: ban, ghi_chu: '', nguoi: 'linh', luc: '2026-12-11T09:00:00' }); pos.nd.dangChay = 1; }
    const goc = pos.traLoiKh;
    pos.traLoiKh = (pt, d, tv, th, a) => {
      if (pt === 'GET' && d === '/goi-nap' && goi === 'rong') return { st: 200, o: { success: true, data: [] } };
      if (pt === 'GET' && d === '/goi-nap' && goi === 'loi') return { st: 500, o: { error: 'Lời POS giả: LOI_MAY_CHU', code: 'LOI_MAY_CHU' } };
      return goc(pt, d, tv, th, a);
    };
    const tok = dangNhap ? pos.capToken('0909123456') : '';
    const ctx = await trinh.newContext({ viewport: { width: rong, height: cao }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    const banLuu = ban ? JSON.stringify({ so_ban: 1, gia_tri: ban }) : '';
    await ctx.addInitScript(({ tok, banLuu }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); localStorage.setItem('kh_sdt_may', '0909123456');
      if (tok) localStorage.setItem('kh_token', tok); if (banLuu) localStorage.setItem('kh_nd_ban', banLuu);
    }, { tok, banLuu });
    await ganVao(ctx, pos);
    const t = await ctx.newPage();
    const loi = [];
    t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    t.setDefaultTimeout(6000);
    try {
      await t.goto(URL0 + duong); await t.waitForTimeout(1500);
      const x = t.locator('.sheet.show').getByText('Để sau', { exact: true }); if (await x.count()) { await x.first().click(); await t.waitForTimeout(300); }
      await chay(t, { pos });
      k(`${ten}: không lỗi trang`, loi.length === 0, J(loi));
    } catch (e) { k(`${ten}: chạy hết`, false, String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  const KHOI = '#rewards .ud-hai-cot > .ud-cot:last-child > .mn-nap';
  const url = (t) => { const u = new URL(t.url()); return u.pathname + u.search; };
  const doRong = (t) => t.evaluate((sel) => {
    const e = document.querySelector(sel); if (!e) return null;
    const b = e.getBoundingClientRect(), cot = e.parentElement.getBoundingClientRect();
    const the = [...e.querySelectorAll('.vt-goi')].map((g) => { const r = g.getBoundingClientRect(), n = g.querySelector('.mn-nap-nut').getBoundingClientRect(); return { tran: g.scrollWidth > g.clientWidth + 1, nutRa: n.right > r.right + 0.5 || n.left < r.left - 0.5, nutCao: Math.round(n.height) }; });
    const h2 = e.querySelector('.sec-head h2'), hoa = h2 && getComputedStyle(h2, '::before').backgroundImage;
    return { trongCot: b.left >= cot.left - 0.5 && b.right <= cot.right + 0.5, the, hoa: !!hoa && hoa !== 'none', tieu: h2 && h2.textContent, tranTrang: document.documentElement.scrollWidth > innerWidth, hienThi: b.height > 0 };
  }, KHOI);
  const chup = async (t, ten) => {
    if (!SO_ANH) return;
    fs.mkdirSync(SO_ANH, { recursive: true });
    // đoạn [đầu khối trên cùng cột phải → hết khối nạp]: cuộn cho đầu đoạn nằm dưới thanh trên, chụp trong màn (thanh tab dưới không che đoạn)
    const vung = await t.evaluate((sel) => {
      const tu = document.querySelector('#rewards .ud-hai-cot > .ud-cot:last-child > :first-child'), den = document.querySelector(sel);
      const tab = [...document.querySelectorAll('.tabbar, nav')].map((e) => e.getBoundingClientRect()).filter((r) => r.height && r.bottom >= innerHeight - 1).reduce((m, r) => Math.min(m, r.top), innerHeight);
      let cuon = tu.parentElement; // khung cuộn của màn (App cuộn trong khung, không cuộn trang)
      while (cuon && !(cuon.scrollHeight > cuon.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(cuon).overflowY))) cuon = cuon.parentElement;
      if (cuon) cuon.scrollTop += tu.getBoundingClientRect().top - 64;
      const a = tu.getBoundingClientRect(), b = den.getBoundingClientRect();
      return { y0: Math.max(0, a.top - 8), y1: Math.min(b.bottom + 12, tab), het: b.bottom + 12 <= tab };
    }, KHOI);
    await t.waitForTimeout(400);
    console.log(`  (ảnh ${ten}: ${vung.het ? 'cả đoạn trong màn' : 'CẢNH BÁO: đoạn dài hơn màn / thanh tab che'} ${J(vung)})`); // không tính ca: chỉ chạy khi chụp ảnh duyệt
    await t.screenshot({ path: path.join(SO_ANH, ten), clip: { x: 0, y: vung.y0, width: t.viewportSize().width, height: vung.y1 - vung.y0 } });
  };

  for (const rong of [390, 360, 430, 820, 1280]) {
    for (const dangNhap of [false, true]) {
      const nhan = dangNhap ? 'dangnhap' : 'vanglai';
      await may(`D1 [${rong} ${nhan}]`, { rong, dangNhap, cao: rong === 820 ? 1180 : rong === 1280 ? 900 : 844 }, async (t) => {
        await t.locator(KHOI).waitFor({ timeout: 8000 }).catch(() => {});
        const d = await doRong(t);
        k(`D1 [${rong} ${nhan}] Ưu đãi có khối gói nạp ở cột phải, tiêu đề "Nạp tiền vào ví" có hoa của demo, 2 gói`, !!d && d.hienThi && d.tieu === 'Nạp tiền vào ví' && d.hoa && d.the.length === 2, J(d));
        const truoc = await t.evaluate((dn) => { const k2 = document.querySelector('#rewards .mn-nap'), a = document.querySelector(dn ? '#ud-lich-su' : '#rewards .ud-bang-khoi'); return !!a && !!k2 && !!(a.compareDocumentPosition(k2) & Node.DOCUMENT_POSITION_FOLLOWING) && a.parentElement === k2.parentElement; }, dangNhap);
        k(`D1 [${rong} ${nhan}] khối đứng ngay dưới ${dangNhap ? 'ví voucher + lịch sử điểm' : '"Các loại thẻ hội viên"'} (cùng cột)`, truoc);
        k(`D1 [${rong} ${nhan}] không tràn: khối trong cột, thẻ gói không tràn, nút Nạp trong thẻ (cao ≥ 44), trang không tràn ngang`, !!d && d.trongCot && !d.tranTrang && d.the.every((x) => !x.tran && !x.nutRa && x.nutCao >= 44), J(d));
        if ((rong === 390 || rong === 820) && SO_ANH) await chup(t, `ud_nap_${rong}_${nhan}.png`);
      });
    }
  }
  await may('D2 đã đăng nhập bấm Nạp', {}, async (t, { pos }) => {
    await t.locator(KHOI).waitFor();
    await t.locator(`${KHOI} .vt-goi`).nth(1).locator('.mn-nap-nut').click(); // gói thứ hai của POS giả = mã 2 (200.000đ)
    await t.waitForTimeout(1200);
    k('D2 đã đăng nhập: bấm Nạp ở Ưu đãi → /uudai/vi/nap?goi=2 (Thanh toán nạp đúng gói)', url(t) === '/uudai/vi/nap?goi=2', url(t));
    const bg = pos.goi.filter((g) => g.duong === '/gio/bao-gia');
    k('D2 …màn Thanh toán nạp hiện 200.000đ', /200\.000đ/.test(await t.locator('#checkout').innerText().catch(() => '')), J(bg.length));
    await t.goBack(); await t.waitForTimeout(800);
    k('D2 lùi → về lại Ưu đãi', url(t) === '/uudai', url(t));
  });
  await may('D3 vãng lai bấm Nạp', { dangNhap: false }, async (t) => {
    await t.locator(KHOI).waitFor();
    await t.locator(`${KHOI} .vt-goi`).nth(0).locator('.mn-nap-nut').click(); // mã 1 (100.000đ)
    await t.waitForTimeout(1000);
    k('D3 chưa đăng nhập: bấm Nạp → màn Đăng nhập (/dangnhap?tiep=/uudai/vi/nap?goi=1)', url(t) === `/dangnhap?tiep=${encodeURIComponent('/uudai/vi/nap?goi=1')}`, url(t));
    await t.waitForSelector('#login #mat-khau');
    await t.fill('#login #mat-khau', 'matkhau1');
    await t.locator('#login .checkout-btn', { hasText: 'Đăng nhập' }).click();
    await t.waitForTimeout(1500);
    const x = t.locator('.sheet.show').getByText('Để sau', { exact: true }); if (await x.count()) { await x.first().click(); await t.waitForTimeout(300); }
    k('D3 đăng nhập xong → về ĐÚNG Thanh toán nạp gói đó /uudai/vi/nap?goi=1', url(t) === '/uudai/vi/nap?goi=1', url(t));
    k('D3 …màn Thanh toán nạp hiện 100.000đ', /100\.000đ/.test(await t.locator('#checkout').innerText().catch(() => '')));
  });
  for (const [ten, o] of [['POS rỗng', { goi: 'rong' }], ['POS lỗi 500', { goi: 'loi' }], ['tắt hien.ud.nap', { ban: { 'hien.ud.nap': false } }], ['tắt hien.vt.nap', { ban: { 'hien.vt.nap': false } }]]) {
    for (const dangNhap of [false, true]) {
      await may(`D4 [${ten}${dangNhap ? ' · đăng nhập' : ''}]`, { ...o, dangNhap }, async (t) => {
        await t.locator('#rewards .ud-hai-cot').waitFor(); await t.waitForTimeout(1200);
        k(`D4 [${ten}${dangNhap ? ' · đăng nhập' : ''}] Ưu đãi KHÔNG có khối gói nạp (không khung rỗng, không câu lỗi)`, (await t.locator('#rewards .mn-nap').count()) === 0 && !/LOI_MAY_CHU/.test(await t.locator('#rewards').innerText()));
      });
    }
  }
  await may('D5 tắt hien.ud.nap — Menu vẫn như cũ', { ban: { 'hien.ud.nap': false }, duong: '/menu/nap-tien' }, async (t) => {
    await t.locator('#catGrid .mn-nap').waitFor();
    const m = await t.evaluate(() => { const e = document.querySelector('#catGrid .mn-nap'); return { tieu: (e.querySelector('.cat-title') || {}).textContent, the: e.querySelectorAll('.vt-goi').length, sec: e.querySelectorAll('.sec-head').length }; });
    k('D5 Menu › Nạp tiền vẫn có nhóm "Nạp tiền vào ví" (cat-title, không sec-head), 2 gói — công tắc Ưu đãi không đụng Menu', /Nạp tiền vào ví/.test(m.tieu || '') && m.the === 2 && m.sec === 0, J(m));
    await t.locator('#catGrid .mn-nap .vt-goi').nth(0).locator('.mn-nap-nut').click(); await t.waitForTimeout(1000);
    k('D5 bấm Nạp ở Menu → /uudai/vi/nap?goi=1 (như cũ)', url(t) === '/uudai/vi/nap?goi=1', url(t));
  });
  await trinh.close();
}
