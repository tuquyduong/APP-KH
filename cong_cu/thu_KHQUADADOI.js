#!/usr/bin/env node
// THỬ KH-QUA-DA-DOI — dòng "Quà đã đổi ›" ở Tài khoản (chủ quán đồng ý 22:53 12.12): khách đã đăng nhập LÚC NÀO cũng xem lại được phiếu quà đã đổi, kể cả khi POS
// tắt hết quà / tắt Đổi quà (lối "Đổi quà ›" ẩn, Kho quà không vào được). Hiện theo công tắc /admin `hien.dq` (+ `hien.tk.quaDaDoi`), KHÔNG theo POS có quà.
// Sửa kèm: 403 DOI_QUA_TAT → làm mới kho quà (cuaKhoQua + danh sách màn); kho quà làm mới khi quay lại App nếu bản cũ ≥ 5 phút.
// Phần 1 (không trình duyệt): danh mục + dựng màn Tài khoản bằng esbuild + react-dom/server + đọc nguồn.
// Phần 2: App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js) — KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHQUADADOI.js → dòng cuối "n đạt · m hỏng".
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
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { PG = null; }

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
  console.log('Phần 1 — danh mục, màn Tài khoản (react-dom/server), nguồn');
  const IDX = await nap('src/noiDung/nd/index.js'), ND = await nap('src/noiDung/nd.js'), MN = await nap('src/noiDung/manNhom.js'), DD = await nap('src/duongDan.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const MOI = { 'tk.quaDaDoi': 'Quà đã đổi', 'tk.quaDaDoi.phu': 'Mã phiếu chờ nhận, voucher đã đổi' };
  const lech = Object.entries(MOI).filter(([kh, v]) => !DM[kh] || DM[kh].macDinh !== v || DM[kh].loai !== 'chu' || DM[kh].man !== 'Tài khoản');
  k('A1 chữ dòng mới qua danh mục (tk.quaDaDoi "Quà đã đổi", tk.quaDaDoi.phu), nhóm "Tài khoản", sửa được ở /admin', lech.length === 0, J(lech));
  const hk = DM['hien.tk.quaDaDoi'];
  k('A1 công tắc khối hien.tk.quaDaDoi: battat, mặc định BẬT, nhóm "Tài khoản"', !!hk && hk.loai === 'battat' && hk.macDinh === true && hk.man === 'Tài khoản');
  k('A1 danh mục sạch (kiemDanhMuc)', typeof ND.kiemDanhMuc === 'function' && ND.kiemDanhMuc(IDX.DANH_MUC || []).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC || []).slice(0, 3).join(' | ') : ND.loiNap);
  k('A1 mục mới tới được ở /admin: nhóm "Tài khoản" thuộc màn taikhoan (Đi tới màn → Chữ của màn này)', !!MN.nhomCuaTrang && MN.nhomCuaTrang('taikhoan').includes('Tài khoản'));

  let U = null;
  try {
    U = await bo(`import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import TaiKhoan from './pages/TaiKhoan.jsx';
      import * as DL from './duLieuKhach.js'; export { DL }; export { datBanNoiDung } from './noiDung/nd.js';
      const f = () => {};
      export const ve = (props) => renderToStaticMarkup(React.createElement(TaiKhoan, { moHang: f, luu: null, klLuu: null, moDon: f, moQR: f, moHoSo: f, moHoTro: f, moTracNghiem: f,
        moUuDai: f, moVi: f, moMatKhau: f, moMoiBan: null, moVe: f, moTrang: f, moXoaTK: f, dangXuat: f, moQuaDaDoi: f, ...props }));`);
  } catch (e) { k('dựng màn Tài khoản (esbuild)', false, String(e && e.message).split('\n')[0]); }
  if (U) {
    const D = U.DL;
    let ve = () => '';
    try {
      D.cuaToi.kho.dat({ dl: { khach: { sdt: '0909123456', ten: 'Linh', hang: null, so_du_vi: 50000 } }, luc: Date.now(), loi: '' });
      D.cuaDiem.kho.dat({ dl: { points: 120, history: [] }, luc: Date.now(), loi: '' });
      ve = () => { try { return U.ve(); } catch (e) { return 'LỖI: ' + String(e && e.message).split('\n')[0]; } };
    } catch (e) { k('gieo kho', false, e.message); }
    const dong = (h) => (h.match(/<div class="menu-item acc-it"[^>]*>(?:(?!<div class="menu-item)[\s\S])*?data-nd="tk\.quaDaDoi"[\s\S]*?<div class="chev">›<\/div><\/div>/) || [''])[0];
    const datQua = (dl) => D.cuaKhoQua.kho.dat({ dl, luc: dl ? Date.now() : 0, loi: '' });
    datQua({ diem: 120, data: [] });
    const h1 = ve();
    k('B1 đã đăng nhập + hien.dq bật (mặc định) mà POS KHÔNG có quà (GET /qua data []) → có dòng "Quà đã đổi ›"', /Quà đã đổi/.test(dong(h1)), h1.slice(0, 200));
    k('B1 dòng mới khuôn demo: .menu-item.acc-it, huy hiệu quà #m-gift cỡ 44, chữ + chữ phụ có data-nd, dấu ›', /<svg class="med "[^>]*width="44"[^>]*><use href="#m-gift"><\/use><\/svg>/.test(dong(h1))
      && /data-nd="tk\.quaDaDoi"/.test(dong(h1)) && /<small[^>]*data-nd="tk\.quaDaDoi\.phu"[^>]*>Mã phiếu chờ nhận, voucher đã đổi<\/small>/.test(dong(h1)), dong(h1));
    const iUd = h1.indexOf('data-nd="tk.uuDai"'), iQ = h1.indexOf('data-nd="tk.quaDaDoi"'), iDon = h1.indexOf('data-nd="tk.donHang"');
    k('B1 đặt ngay dưới "Điểm, ví và voucher", trước "Đơn hàng" (nhóm Của tôi)', iUd > 0 && iQ > iUd && iDon > iQ, J({ iUd, iQ, iDon }));
    datQua(null);
    k('B1 /qua chưa về (hoặc lỗi) → dòng vẫn hiện (không phụ thuộc POS)', /Quà đã đổi/.test(dong(ve())));
    datQua({ diem: 120, data: [{ id: 1, ten: 'Voucher', loai: 'voucher', diem: 100, du_diem: true, con: null, mo_ta: null, doi_o: 'app', anh: null }] });
    k('B1 POS có quà → dòng vẫn hiện', /Quà đã đổi/.test(dong(ve())));
    U.datBanNoiDung({ so_ban: 1, gia_tri: { 'hien.dq': false } });
    k('B2 /admin tắt hien.dq → KHÔNG có dòng "Quà đã đổi"', !/data-nd="tk\.quaDaDoi"/.test(ve()));
    U.datBanNoiDung({ so_ban: 2, gia_tri: { 'hien.tk.quaDaDoi': false } });
    k('B2 /admin tắt hien.tk.quaDaDoi → KHÔNG có dòng (khối ẩn / hiện riêng)', !/data-nd="tk\.quaDaDoi"/.test(ve()));
    U.datBanNoiDung({ so_ban: 3, gia_tri: { 'tk.quaDaDoi': 'Phiếu quà của tôi' } });
    k('B2 sửa chữ ở /admin → dòng đổi chữ', /Phiếu quà của tôi/.test(dong(ve())));
    U.datBanNoiDung({ so_ban: 4, gia_tri: {} });
  }

  const tk = boCT(docTho('src/pages/TaiKhoan.jsx')), app = boCT(docTho('src/App.jsx')), dl = boCT(docTho('src/duLieuKhach.js')), dq = boCT(docTho('src/pages/DoiQua.jsx'));
  k('C1 TaiKhoan.jsx: dòng theo hien.dq + hien.tk.quaDaDoi, KHÔNG đọc kho quà / không gọi /qua', /ndHien\('hien\.dq'\) && ndHien\('hien\.tk\.quaDaDoi'\) && <DongMenu bieuTuong="gift" ten="tk\.quaDaDoi" phu="tk\.quaDaDoi\.phu" chon=\{moQuaDaDoi\} \/>/.test(tk)
    && !/cuaKhoQua|dungCoQuaDoi|layKhoQua/.test(tk));
  k('C1 App.jsx: Tài khoản (chỉ khi đã đăng nhập) nhận moQuaDaDoi → /uudai/qua', /dangNhap && taiTab\('taikhoan'\) && <TaiKhoan [^\n]*moQuaDaDoi=\{\(\) => di\(taoDuongDan\('quatoi'\)\)\}/.test(app));
  k('C2 App.jsx: Quà đã đổi / Phiếu quà chỉ bị đá về khi hien.dq tắt (POS không quà chỉ chặn Kho quà)', /\(!coDoiQua && \['doiqua', 'quatoi', 'phieuqua'\]\.includes\(trang\)\) \|\| \(khongQua && trang === 'doiqua'\)/.test(app));
  const qt = DD.docDuongDan ? DD.docDuongDan('/uudai/qua') : {};
  k('C3 lùi Quà đã đổi khi mở thẳng (không lịch sử) → /taikhoan (chỗ luôn có lối vào), không /uudai/doi-qua (bị đá khi POS không quà)', qt.trang === 'quatoi' && qt.cha === '/taikhoan', J(qt));
  k('C4 dungCoQuaDoi(bat): khi bật, quay lại App (visibilitychange) → cuaKhoQua.napNeuCu() (bản cũ ≥ 5 phút mới hỏi lại); tắt → không nghe', /export function dungCoQuaDoi\(bat\)[\s\S]*?if \(!bat\) return undefined;[\s\S]*?cuaKhoQua\.napNeuCu\(\);[\s\S]*?const khiHien = \(\) => \{ if \(!document\.hidden\) cuaKhoQua\.napNeuCu\(\); \};[\s\S]*?addEventListener\('visibilitychange', khiHien\)[\s\S]*?removeEventListener\('visibilitychange', khiHien\)/.test(dl));
  k('C5 DoiQua.jsx: 403 DOI_QUA_TAT → lấy lại cuaKhoQua + danh sách màn, đóng hộp, báo bằng dải báo App', /e\.code === 'DOI_QUA_TAT'\) \{ cuaKhoQua\.layMoi\(\); if \(conMo\.current\) \{ kho\.taiLai\(\); datHop\(null\); \} bao\(loiDoi\(e\)\); return; \}/.test(dq)
    && /<DoiQua [^\n]*bao=\{datThongBao\}/.test(app));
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

// Quà đã đổi mẫu (hợp đồng v31 GET /qua-da-doi): một phiếu hiện vật chờ nhận + một voucher chưa dùng.
const DA_DOI = [
  { id: 11, ten: 'Tặng 1 ly Cà phê Muối', loai: 'hien_vat', diem: 1200, ma: 'PQ7K2QX9', het_han: '2026-12-31', tao_luc: '2026-12-01T09:00:00', nhan_luc: null, hoan_luc: null, trang_thai: 'cho_nhan' },
  { id: 12, ten: 'Voucher giảm 20.000đ', loai: 'voucher', diem: 500, ma: 'DD5ABC', het_han: '2026-12-27', tao_luc: '2026-11-27T09:00:00', nhan_luc: null, hoan_luc: null, trang_thai: 'chua_dung' },
];

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const anh = process.env.CHUP_ANH || ''; // thư mục lưu ảnh (chụp cho chủ quán) — không đặt thì không chụp
  // qua: 'co' (POS giả 2 quà) · 'rong' (data []) · 'tatKhiDoi' (POST đổi → 403 DOI_QUA_TAT, sau đó GET /qua rỗng) · ban: bản nội dung /admin (máy đã giữ).
  async function may(ten, { dangNhap = true, qua = 'rong', ban = null, rong = 390, duong = '/taikhoan' } = {}, chay) {
    const pos = taoPos();
    const tt = { qua, daTat: false };
    if (ban) { pos.nd.ban.push({ so_ban: 1, gia_tri: ban, ghi_chu: '', nguoi: 'linh', luc: '2026-12-11T09:00:00' }); pos.nd.dangChay = 1; }
    const goc = pos.traLoiKh;
    pos.traLoiKh = (pt, d, tv, th, a) => {
      if (pt === 'GET' && d === '/qua-da-doi') { pos.goi.push({ pt, duong: d }); return { st: 200, o: { success: true, data: DA_DOI } }; }
      if (pt === 'GET' && d === '/qua' && (tt.qua === 'rong' || tt.daTat)) { pos.goi.push({ pt, duong: d }); return { st: 200, o: { success: true, diem: 120, data: [] } }; }
      if (pt === 'POST' && /^\/qua\/[^/]+\/doi$/.test(d) && tt.qua === 'tatKhiDoi') { pos.goi.push({ pt, duong: d }); tt.daTat = true; return { st: 403, o: { code: 'DOI_QUA_TAT' } }; }
      return goc(pt, d, tv, th, a);
    };
    const tok = dangNhap ? pos.capToken('0909123456') : '';
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    const banLuu = ban ? JSON.stringify({ so_ban: 1, gia_tri: ban }) : '';
    await ctx.addInitScript(({ tok, banLuu }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); if (tok) localStorage.setItem('kh_token', tok); if (banLuu) localStorage.setItem('kh_nd_ban', banLuu);
    }, { tok, banLuu });
    await ganVao(ctx, pos);
    const t = await ctx.newPage();
    const loi = [];
    t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    t.setDefaultTimeout(6000);
    try {
      await t.goto(URL0 + duong); await t.waitForTimeout(1500);
      const x = t.locator('.sheet.show').getByText('Để sau', { exact: true }); if (await x.count()) { await x.first().click(); await t.waitForTimeout(300); }
      const soQua = () => pos.goi.filter((g) => g.pt === 'GET' && g.duong === '/qua').length;
      await chay(t, { soQua, pos, tt });
      k(`${ten}: không lỗi trang`, loi.length === 0, J(loi));
    } catch (e) { k(`${ten}: chạy hết`, false, String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  const dongQ = (t) => t.locator('#account .menu-item.acc-it', { hasText: 'Quà đã đổi' }).filter({ visible: true });
  const duongDan = (t) => new URL(t.url()).pathname;

  for (const rong of [390, 360, 430]) {
    await may(`E1 [${rong}] Tài khoản, POS KHÔNG có quà`, { rong }, async (t, { soQua }) => {
      await t.locator('#account .acc-g').first().waitFor(); await t.waitForTimeout(400);
      k(`E1 [${rong}] có dòng "Quà đã đổi ›" dù POS không có quà; Tài khoản KHÔNG gọi /qua`, (await dongQ(t).count()) === 1 && soQua() === 0, `${await dongQ(t).count()} · ${soQua()}`);
      const h = await t.evaluate(() => {
        const ds = [...document.querySelectorAll('#account .menu-item.acc-it')].filter((e) => e.offsetParent);
        const i = ds.findIndex((e) => /Quà đã đổi/.test(e.textContent)), q = ds[i];
        const r = q.getBoundingClientRect(), tr = q.querySelector('.t').getBoundingClientRect(), nh = ds[i - 1] && ds[i - 1].getBoundingClientRect();
        return { truoc: ds[i - 1] && ds[i - 1].querySelector('.t').firstChild.textContent, sau: ds[i + 1] && ds[i + 1].querySelector('.t').firstChild.textContent,
          caoBang: nh && Math.abs(nh.height - r.height) < 1, trong: tr.right <= r.right + 0.5, tran: document.documentElement.scrollWidth > innerWidth,
          phu: q.querySelector('small').scrollWidth <= q.querySelector('small').clientWidth + 1 };
      });
      k(`E1 [${rong}] ngay dưới "Điểm, ví và voucher", trên "Đơn hàng"; cao bằng dòng trên; chữ không tràn, không tràn ngang`, h.truoc === 'Điểm, ví và voucher' && h.sau === 'Đơn hàng' && h.caoBang && h.trong && !h.tran, J(h));
      if (anh) { await dongQ(t).scrollIntoViewIfNeeded(); await t.evaluate(() => { document.querySelector('.screens').scrollTop = 0; }); await t.waitForTimeout(300); await t.screenshot({ path: path.join(anh, `taikhoan_${rong}.png`) }); }
      if (rong === 390) {
        await dongQ(t).click(); await t.waitForTimeout(1000);
        k('E1 chạm → /uudai/qua (Quà đã đổi) có phiếu, KHÔNG bị đá về khi POS không có quà', duongDan(t) === '/uudai/qua' && (await t.locator('#quatoi .dq-phieu').count()) === 2, `${t.url()} · ${await t.locator('#quatoi .dq-phieu').count()}`);
        if (anh) await t.screenshot({ path: path.join(anh, 'quadadoi_tu_taikhoan_390.png') });
        await t.locator('#quatoi .dq-phieu.cho').click(); await t.waitForTimeout(800);
        k('E1 bấm phiếu Chờ nhận → /uudai/qua/PQ7K2QX9 (Phiếu quà) không bị đá khi POS không quà', duongDan(t) === '/uudai/qua/PQ7K2QX9', t.url());
        await t.locator('.back-btn').filter({ visible: true }).first().click(); await t.waitForTimeout(600);
        await t.locator('#quatoi .back-btn').click(); await t.waitForTimeout(800);
        k('E1 nút lùi của Quà đã đổi (vào từ Tài khoản) → về /taikhoan', duongDan(t) === '/taikhoan' && (await dongQ(t).count()) === 1, t.url());
      }
    });
  }
  await may('E2 /admin tắt hien.dq', { ban: { 'hien.dq': false } }, async (t, { soQua }) => {
    await t.locator('#account .acc-g').first().waitFor(); await t.waitForTimeout(400);
    k('E2 /admin tắt hien.dq → KHÔNG có dòng "Quà đã đổi", không gọi /qua', (await dongQ(t).count()) === 0 && soQua() === 0, String(await dongQ(t).count()));
  });
  await may('E2b /admin tắt hien.tk.quaDaDoi', { ban: { 'hien.tk.quaDaDoi': false } }, async (t) => {
    await t.locator('#account .acc-g').first().waitFor(); await t.waitForTimeout(400);
    k('E2b /admin tắt hien.tk.quaDaDoi → KHÔNG có dòng', (await dongQ(t).count()) === 0);
  });
  await may('E3 khách vãng lai', { dangNhap: false }, async (t, { soQua }) => {
    await t.locator('#account').waitFor(); await t.waitForTimeout(400);
    k('E3 khách vãng lai ở Tài khoản (rút gọn) → KHÔNG có dòng "Quà đã đổi", không gọi /qua', duongDan(t) === '/taikhoan' && (await dongQ(t).count()) === 0 && soQua() === 0, `${t.url()} · ${await dongQ(t).count()}`);
  });
  await may('E4 mở thẳng Quà đã đổi, POS không quà', { duong: '/uudai/qua' }, async (t) => {
    await t.waitForTimeout(300);
    k('E4 mở thẳng /uudai/qua khi POS không có quà → ở lại, có phiếu', duongDan(t) === '/uudai/qua' && (await t.locator('#quatoi .dq-phieu').count()) === 2, t.url());
    await t.locator('#quatoi .back-btn').click(); await t.waitForTimeout(800);
    k('E4 lùi khi mở thẳng (không lịch sử) → /taikhoan (không bị đá qua Kho quà → Ưu đãi)', duongDan(t) === '/taikhoan', t.url());
  });
  await may('E4b mở thẳng Phiếu quà, POS không quà', { duong: '/uudai/qua/PQ7K2QX9' }, async (t) => {
    await t.waitForTimeout(300);
    k('E4b mở thẳng /uudai/qua/<mã> khi POS không có quà → ở lại Phiếu quà', duongDan(t) === '/uudai/qua/PQ7K2QX9', t.url());
  });
  await may('E4c /admin tắt hien.dq mà mở thẳng Quà đã đổi', { ban: { 'hien.dq': false }, duong: '/uudai/qua' }, async (t) => {
    await t.waitForTimeout(300);
    k('E4c hien.dq tắt → /uudai/qua về /uudai (như cũ)', duongDan(t) === '/uudai', t.url());
  });
  await may('E5 vào Quà đã đổi từ Kho quà (POS có quà)', { qua: 'co', duong: '/uudai/doi-qua' }, async (t) => {
    await t.locator('#doiqua .dq-cua').click(); await t.waitForTimeout(800);
    k('E5 Kho quà → ô Quà đã đổi → /uudai/qua', duongDan(t) === '/uudai/qua', t.url());
    await t.locator('#quatoi .back-btn').click(); await t.waitForTimeout(800);
    k('E5 lùi → về đúng Kho quà (chỗ đã vào)', duongDan(t) === '/uudai/doi-qua' && (await t.locator('#doiqua .dq-the').count()) === 2, t.url());
  });
  await may('E6 POS tắt Đổi quà lúc đang đổi (403 DOI_QUA_TAT)', { qua: 'tatKhiDoi', duong: '/uudai/doi-qua' }, async (t, { soQua }) => {
    await t.locator('#doiqua .dq-the .dq-doi', { hasText: 'Đổi ngay' }).first().click(); const truoc = soQua();
    await t.locator('.dq-hop .checkout-btn').click(); await t.waitForTimeout(1500);
    const toast = await t.locator('.toast.show').innerText().catch(() => '');
    k('E6 403 DOI_QUA_TAT → hỏi lại /qua (làm mới kho quà), báo "Quán đang tạm dừng đổi quà." bằng dải báo, hộp đóng', soQua() > truoc && /Quán đang tạm dừng đổi quà\./.test(toast) && (await t.locator('.dq-hop').count()) === 0, `${soQua()}>${truoc} · ${toast}`);
    k('E6 POS trả rỗng → App về Ưu đãi, lối "Đổi quà ›" ẩn', duongDan(t) === '/uudai' && (await t.locator('#rewards .ud-thanh.o-diem .ud-thanh-dq').filter({ visible: true }).count()) === 0, t.url());
  });
  await may('E7 quay lại App sau ≥ 5 phút, POS vừa tắt hết quà', { qua: 'co', duong: '/uudai' }, async (t, { soQua, tt }) => {
    const nut = t.locator('#rewards .ud-thanh.o-diem .ud-thanh-dq').filter({ visible: true });
    await nut.waitFor(); const n0 = soQua();
    tt.qua = 'rong';
    const anDi = () => t.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await t.clock.fastForward('02:00'); await anDi(); await t.waitForTimeout(600);
    k('E7 quay lại App sau 2 phút (bản còn mới) → KHÔNG hỏi lại /qua, lối còn', soQua() === n0 && (await nut.count()) === 1, `${soQua()} / ${n0}`);
    await t.clock.fastForward('03:30'); await anDi(); await t.waitForTimeout(800);
    k('E7 quay lại App khi bản ≥ 5 phút → hỏi lại /qua, POS rỗng → lối "Đổi quà ›" ẩn', soQua() > n0 && (await nut.count()) === 0, `${soQua()} / ${n0} · ${await nut.count()}`);
  });
  await trinh.close();
}
