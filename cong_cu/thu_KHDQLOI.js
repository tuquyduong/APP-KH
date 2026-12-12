#!/usr/bin/env node
// THỬ KH-DQ-LOI — lối vào Đổi quà ở Ưu đãi (chủ quán chọn kiểu B 12.12 ~21:40): nút rộng "Đổi điểm lấy quà" dưới thẻ + 3 thanh, hiện khi POS có ≥ 1 quà
// đang bật (GET /qua data[] không rỗng) VÀ công tắc /admin `hien.dq` bật (mặc định BẬT — chỉ để ẩn khẩn cấp). Mở thẳng /uudai/doi-qua khi POS không quà → về /uudai.
// Phần 1 (không trình duyệt): danh mục + dựng màn Ưu đãi bằng esbuild + react-dom/server (kho dùng chung bọc getServerSnapshot) + đọc nguồn.
// Phần 2: App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js) — KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHDQLOI.js → dòng cuối "n đạt · m hỏng".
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

// Bó src/ thành CJS chạy trong node (khuôn thu_KHDON4): CSS rỗng; kho.js được bọc getServerSnapshot (react-dom/server đòi).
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
  console.log('Phần 1 — danh mục, màn Ưu đãi (react-dom/server), nguồn');
  const IDX = await nap('src/noiDung/nd/index.js'), ND = await nap('src/noiDung/nd.js'), MN = await nap('src/noiDung/manNhom.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const tat = DM['hien.dq'];
  k('A1 công tắc /admin hien.dq: battat, mặc định BẬT (ẩn khẩn cấp; bật / tắt quà là việc của POS)', !!tat && tat.loai === 'battat' && tat.macDinh === true);
  const MOI = { 'dq.ud.b.t': 'Đổi điểm lấy quà', 'dq.ud.b.p': 'Dùng điểm đổi voucher, quà tặng' };
  const lech = Object.entries(MOI).filter(([kh, v]) => !DM[kh] || DM[kh].macDinh !== v || DM[kh].loai !== 'chu' || DM[kh].man !== 'Ưu đãi');
  k('A2 chữ mới của nút qua danh mục (dq.ud.b.t, dq.ud.b.p), nhóm "Ưu đãi", sửa được ở /admin', lech.length === 0, J(lech));
  k('A2 không còn mục của kiểu A bị bỏ (dq.ud.a.l)', !DM['dq.ud.a.l']);
  k('A2 danh mục sạch (kiemDanhMuc)', typeof ND.kiemDanhMuc === 'function' && ND.kiemDanhMuc(IDX.DANH_MUC || []).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC || []).slice(0, 3).join(' | ') : ND.loiNap);
  k('A3 mục mới tới được ở /admin: nhóm "Ưu đãi" thuộc màn uudai (Đi tới màn → Chữ của màn này)', !!MN.nhomCuaTrang && MN.nhomCuaTrang('uudai').includes('Ưu đãi'));

  let U = null;
  try {
    U = await bo(`import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import { NguCanhGia } from './heThong.js'; import UuDai from './pages/UuDai.jsx';
      import * as DL from './duLieuKhach.js'; export { DL }; export { datBanNoiDung } from './noiDung/nd.js';
      export const ve = (props) => renderToStaticMarkup(React.createElement(NguCanhGia.Provider, { value: { tt: null, maGv: new Set(), dsHang: null, hangToi: null, coMenu: false, soMon: 0 } },
        React.createElement(UuDai, { menu: [], chonMon() {}, moQR() {}, moGioVang() {}, moDangNhap() {}, moTaiKhoan() {}, moHang() {}, moHoSo() {}, moVi() {}, moNap() {}, moDoiQua() {}, ...props })));`);
  } catch (e) { k('dựng màn Ưu đãi (esbuild)', false, String(e && e.message).split('\n')[0]); }
  if (U) {
    const D = U.DL;
    D.cuaToi.kho.dat({ dl: { khach: { sdt: '0909', ten: 'Linh', hang: null, so_du_vi: 50000 } }, luc: 1, loi: '' });
    D.cuaDiem.kho.dat({ dl: { points: 120, history: [] }, luc: 1, loi: '' });
    const datQua = (dl, loi = '') => { if (D.cuaKhoQua) D.cuaKhoQua.kho.dat({ dl, luc: dl ? 1 : 0, loi }); };
    const QUA = { diem: 120, data: [{ id: 1, ten: 'Voucher 10.000đ', loai: 'voucher', diem: 100, du_diem: true, con: null, mo_ta: null, doi_o: 'app', anh: null }] };
    const coNut = (h) => /class="support-row ud-dq-nut"/.test(h);
    k('B0 kho Kho quà dùng chung (cuaKhoQua) + MỘT hàm dungCoQuaDoi ở duLieuKhach.js', !!D.cuaKhoQua && typeof D.dungCoQuaDoi === 'function');
    datQua(QUA);
    const co = U.ve({ dangNhap: true });
    k('B1 POS có ≥ 1 quà đang bật → có nút "Đổi điểm lấy quà" + dòng phụ, trong khu thẻ (.ud-dai)', coNut(co) && /Đổi điểm lấy quà/.test(co) && /Dùng điểm đổi voucher, quà tặng/.test(co)
      && /<div class="ud-dai">[\s\S]*ud-dq-nut/.test(co), (co.match(/ud-dq-nut[\s\S]{0,300}/) || [''])[0]);
    k('B1 chữ nút có data-nd (dq.ud.b.t, dq.ud.b.p) — Chế độ sửa thấy', /data-nd="dq\.ud\.b\.t"/.test(co) && /data-nd="dq\.ud\.b\.p"/.test(co));
    datQua({ diem: 120, data: [] });
    const rong = U.ve({ dangNhap: true });
    k('B2 POS KHÔNG có quà đang bật (data[] rỗng) → không nút', !coNut(rong) && /ud-dai/.test(rong));
    datQua(null, 'Lời POS giả: KHONG_TIM_THAY');
    k('B2 /qua lỗi (POS tắt cửa 404) → không nút', !coNut(U.ve({ dangNhap: true })));
    datQua(null);
    k('B2 /qua chưa về → không nút (không hiện trước rồi mất)', !coNut(U.ve({ dangNhap: true })));
    datQua(QUA);
    U.datBanNoiDung({ so_ban: 1, gia_tri: { 'hien.dq': false } });
    k('B3 /admin tắt hien.dq → ẩn nút dù POS có quà', !coNut(U.ve({ dangNhap: true })));
    U.datBanNoiDung({ so_ban: 2, gia_tri: {} });
    k('B3 bản nội dung không ghi hien.dq (mặc định) + POS có quà → có nút', coNut(U.ve({ dangNhap: true })));
    k('B4 khách vãng lai: không nút (không khu thẻ)', !coNut(U.ve({ dangNhap: false })));
  }

  const ud = boCT(docTho('src/pages/UuDai.jsx')), app = boCT(docTho('src/App.jsx')), dl = boCT(docTho('src/duLieuKhach.js')), css = docTho('src/giaoDien/uu_dai_gon.css').replace(/\/\*[\s\S]*?\*\//g, '');
  k('C1 công tắc tắt → KHÔNG gọi /qua: dungCoQuaDoi chỉ napNeuCu khi `bat`; Ưu đãi truyền hien.dq (và hien.ud.dai)', /export function dungCoQuaDoi\(bat\)[\s\S]*?useEffect\(\(\) => \{ if \(bat\) cuaKhoQua\.napNeuCu\(\); \}, \[bat\]\)/.test(dl)
    && /const batDq = ndHien\('hien\.dq'\) && ndHien\('hien\.ud\.dai'\);/.test(ud) && /dungCoQuaDoi\(batDq\) === true && batDq/.test(ud));
  k('C1 cuaKhoQua KHÔNG ở CUA_KHACH (làm mới ngầm 5 phút sẽ gọi /qua cả khi tắt) nhưng xoá khi đăng xuất / đổi khách', /export const CUA_KHACH = \[cuaToi, cuaDiem, cuaVoucher, cuaDon\];/.test(dl) && /xoaKhoKhach = \(\) => \[\.\.\.CUA_KHACH, cuaQuaDaDoi, cuaKhoQua\]/.test(dl));
  k('C2 mở thẳng /uudai/doi-qua khi POS không quà (dungCoQuaDoi === false) → về /uudai; Quà đã đổi / Phiếu quà giữ', /const khongQua = dungCoQuaDoi\(dangNhap && coDoiQua && trang === 'doiqua'\) === false;/.test(app)
    && /\(khongQua && trang === 'doiqua'\)\) thay\(taoDuongDan\('uudai'\)\)/.test(app));
  k('C3 kiểu A đã gỡ: không hằng KIEU_LOI_DQ, không lớp .ud-thanh-dq; thanh Điểm giữ nhãn "Điểm tích lũy" (ud.diem)', !/KIEU_LOI_DQ/.test(ud) && !/ud-thanh-dq/.test(ud + css) && /k="ud\.diem" mo=\{coDoi \? moDoiQua : moLichSu\}/.test(ud));
  k('C4 nút: <button> khuôn .support-row của demo, bấm bọc hàm (không truyền sự kiện), trải hai cột lưới; màu chỉ của demo (nền + viền thanh Điểm)', /<button type="button" className="support-row ud-dq-nut" onClick=\{\(\) => mo\(\)\}>/.test(ud)
    && /#rewards \.ud-dq-nut\{ grid-column:1 \/ -1;[^}]*border:1px solid rgba\(215,185,129,\.45\); background:linear-gradient\(160deg,#FFFBEF,#FFF3DC\);/.test(css));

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
  // quà: 'co' (POS giả mặc định 2 quà) · 'rong' (data []) · '404' (cửa tắt). ban: bản nội dung /admin.
  async function may(ten, { dangNhap = true, qua = 'co', ban = null, banMay = false, rong = 390, duong = '/uudai' } = {}, chay) {
    const pos = taoPos();
    if (ban) { pos.nd.ban.push({ so_ban: 1, gia_tri: ban, ghi_chu: '', nguoi: 'linh', luc: '2026-12-11T09:00:00' }); pos.nd.dangChay = 1; }
    const goc = pos.traLoiKh;
    pos.traLoiKh = (pt, d, tv, th, a) => {
      if (pt === 'GET' && d === '/qua' && qua === 'rong') { pos.goi.push({ pt, duong: d }); return { st: 200, o: { success: true, diem: 120, data: [] } }; }
      if (pt === 'GET' && d === '/qua' && qua === '404') { pos.goi.push({ pt, duong: d }); return { st: 404, o: { error: 'Lời POS giả: KHONG_TIM_THAY', code: 'KHONG_TIM_THAY' } }; }
      return goc(pt, d, tv, th, a);
    };
    const tok = dangNhap ? pos.capToken('0909123456') : '';
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    const banLuu = banMay && ban ? JSON.stringify({ so_ban: 1, gia_tri: ban }) : ''; // máy khách đã giữ bản nội dung gần nhất (khoNoiDung: kh_nd_ban)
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
      await chay(t, { soQua, pos });
      k(`${ten}: không lỗi trang`, loi.length === 0, J(loi));
    } catch (e) { k(`${ten}: chạy hết`, false, String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  const nut = (t) => t.locator('#rewards .ud-dq-nut').filter({ visible: true });

  for (const rong of [390, 360, 820]) {
    await may(`D1 [${rong}] POS có quà`, { rong }, async (t, { soQua }) => {
      await t.locator('#rewards .ud-thanh.o-diem').waitFor();
      k(`D1 [${rong}] có nút "Đổi điểm lấy quà" (đúng chữ + dòng phụ), hỏi /qua đúng 1 lần`, (await nut(t).count()) === 1 && /Đổi điểm lấy quà\s*Dùng điểm đổi voucher, quà tặng/.test(await nut(t).innerText()) && soQua() === 1, `${await nut(t).count()} · ${soQua()}`);
      const h = await t.evaluate(() => { const n = document.querySelector('#rewards .ud-dq-nut').getBoundingClientRect(), d = document.querySelector('#rewards .ud-dai').getBoundingClientRect(), c = document.querySelector('#rewards .ud-thanh-cot').getBoundingClientRect();
        return { trai: Math.round(n.left - d.left), phai: Math.round(d.right - n.right), duoi: Math.round(n.top - c.bottom), tran: document.documentElement.scrollWidth > innerWidth }; });
      k(`D1 [${rong}] nút trải hết bề ngang khu thẻ, ngay dưới thẻ + 3 thanh; không tràn ngang`, Math.abs(h.trai) <= 1 && Math.abs(h.phai) <= 1 && h.duoi >= 0 && h.duoi <= 16 && !h.tran, J(h));
      if (rong === 390) {
        await nut(t).click(); await t.waitForTimeout(800);
        k('D1 bấm nút → Kho quà (/uudai/doi-qua) có danh sách quà', /\/uudai\/doi-qua$/.test(new URL(t.url()).pathname) && (await t.locator('.dq-the').count()) === 2, t.url());
      }
    });
  }
  await may('D2 POS không quà (data [])', { qua: 'rong' }, async (t, { soQua }) => {
    await t.locator('#rewards .ud-thanh.o-diem').waitFor(); await t.waitForTimeout(300);
    k('D2 POS không có quà đang bật → không nút; thanh Điểm cuộn tới Lịch sử điểm (không mở Kho quà)', (await nut(t).count()) === 0 && soQua() === 1);
    await t.locator('#rewards .ud-thanh.o-diem .ud-thanh-nut').click(); await t.waitForTimeout(600);
    k('D2 chạm thanh Điểm → ở lại /uudai', /\/uudai$/.test(new URL(t.url()).pathname), t.url());
  });
  await may('D3 POS tắt cửa /qua (404)', { qua: '404' }, async (t) => {
    await t.locator('#rewards .ud-thanh.o-diem').waitFor(); await t.waitForTimeout(300);
    k('D3 /qua 404 → không nút, không hộp lỗi', (await nut(t).count()) === 0 && (await t.locator('.toast.show').count()) === 0);
  });
  await may('D4 /admin tắt hien.dq (máy đã giữ bản)', { ban: { 'hien.dq': false }, banMay: true }, async (t, { soQua }) => {
    await t.locator('#rewards .ud-thanh.o-diem').waitFor(); await t.waitForTimeout(500);
    k('D4 /admin tắt hien.dq (máy khách đã giữ bản nội dung) → không nút và KHÔNG gọi /qua', (await nut(t).count()) === 0 && soQua() === 0, String(soQua()));
  });
  await may('D4b /admin tắt hien.dq (máy mới, bản chưa về)', { ban: { 'hien.dq': false } }, async (t) => {
    await t.locator('#rewards .ud-thanh.o-diem').waitFor(); await t.waitForTimeout(800);
    k('D4b máy mới: bản nội dung về sau → nút vẫn ẩn (không kẹt nút)', (await nut(t).count()) === 0);
  });
  await may('D5 khách vãng lai', { dangNhap: false }, async (t, { soQua }) => {
    await t.locator('#rewards').waitFor(); await t.waitForTimeout(500);
    k('D5 khách vãng lai ở Ưu đãi → không nút, KHÔNG gọi /qua', (await nut(t).count()) === 0 && soQua() === 0, String(soQua()));
  });
  await may('D6 mở thẳng Kho quà, POS không quà', { qua: 'rong', duong: '/uudai/doi-qua' }, async (t) => {
    await t.waitForTimeout(600);
    k('D6 mở thẳng /uudai/doi-qua khi POS không có quà → về /uudai', /\/uudai$/.test(new URL(t.url()).pathname), t.url());
  });
  await may('D7 mở thẳng Kho quà, POS có quà', { duong: '/uudai/doi-qua' }, async (t) => {
    await t.waitForTimeout(600);
    k('D7 mở thẳng /uudai/doi-qua khi POS có quà → ở lại Kho quà (K5)', /\/uudai\/doi-qua$/.test(new URL(t.url()).pathname) && (await t.locator('.dq-the').count()) === 2, t.url());
  });
  await may('D8 mở thẳng Quà đã đổi, POS không quà', { qua: 'rong', duong: '/uudai/qua' }, async (t) => {
    await t.waitForTimeout(600);
    k('D8 Quà đã đổi vẫn mở được khi POS không có quà (khách xem phiếu cũ)', /\/uudai\/qua$/.test(new URL(t.url()).pathname), t.url());
  });
  await trinh.close();
}
