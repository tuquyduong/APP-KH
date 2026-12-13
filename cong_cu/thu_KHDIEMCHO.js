#!/usr/bin/env node
// THỬ KH-DIEM-CHO — thanh Điểm ở Ưu đãi không "nhảy chữ" khi kho quà (GET /qua) về chậm: trước việc này thanh vẽ "120 Điểm tích lũy ›" rồi đổi sang
// "120 điểm · Đổi quà ›" khi /qua về. Nay: /qua chưa về → chỉ hiện số, nhãn + dấu › giữ chỗ (ẩn); về có quà → "điểm · Đổi quà ›"; về rỗng / lỗi → "Điểm tích lũy ›".
// Phần 1 (không trình duyệt): dựng màn Ưu đãi bằng esbuild + react-dom/server (khuôn thu_KHDQLOI) + đọc CSS.
// Phần 2: App thật trong Chromium + POS giả, /qua trả chậm 2 giây — KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHDIEMCHO.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { PG = null; }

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
  console.log('Phần 1 — màn Ưu đãi (react-dom/server), CSS');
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
    const datQua = (dl, loi = '') => D.cuaKhoQua.kho.dat({ dl, luc: dl ? 1 : 0, loi });
    const thanh = (h) => (h.match(/<div class="ud-thanh o-diem"[\s\S]*?<\/div>/) || [''])[0];
    const lop = (h) => ((thanh(h).match(/<span class="(ud-thanh-chu[^"]*)"/) || [])[1] || '') + ' ' + ((thanh(h).match(/<span class="(ud-thanh-chev[^"]*)"/) || [])[1] || ''); // lớp của khối chữ (nhãn bên trong) + dấu ›
    const QUA = { diem: 120, data: [{ id: 1, ten: 'Voucher 10.000đ', loai: 'voucher', diem: 100, du_diem: true, con: null, mo_ta: null, doi_o: 'app', anh: null }] };

    datQua(null);
    const cho = U.ve({ dangNhap: true });
    k('A1 /qua chưa về → thanh Điểm nhãn + dấu › có lớp giữ chỗ "cho-an" (nhãn + dấu › ẩn), vẫn hiện số 120', /^ud-thanh-chu cho-an ud-thanh-chev cho-an$/.test(lop(cho)) && />120<\/b>/.test(thanh(cho)), thanh(cho));
    k('A1 /qua chưa về → chưa có chữ "Đổi quà ›"', !/Đổi quà ›/.test(thanh(cho)));
    datQua(QUA);
    const co = U.ve({ dangNhap: true });
    k('A2 /qua về có quà → bỏ giữ chỗ; "120 điểm" + "Đổi quà ›"', !/cho-an/.test(lop(co)) && /Đổi quà ›/.test(thanh(co)) && /class="l"[^>]*>điểm</.test(thanh(co)), thanh(co));
    datQua({ diem: 120, data: [] });
    const rong = U.ve({ dangNhap: true });
    k('A3 /qua về rỗng → bỏ giữ chỗ; "Điểm tích lũy ›" như cũ', !/cho-an/.test(lop(rong)) && /Điểm tích lũy/.test(thanh(rong)) && /ud-thanh-chev/.test(thanh(rong)), thanh(rong));
    datQua(null, 'Lời POS giả: KHONG_TIM_THAY');
    const loi = U.ve({ dangNhap: true });
    k('A4 /qua lỗi → KHÔNG kẹt giữ chỗ; "Điểm tích lũy ›" như cũ', !/cho-an/.test(lop(loi)) && /Điểm tích lũy/.test(thanh(loi)), thanh(loi));
    datQua(null);
    U.datBanNoiDung({ so_ban: 1, gia_tri: { 'hien.dq': false } });
    const tat = U.ve({ dangNhap: true });
    k('A5 /admin tắt hien.dq (không gọi /qua) → không giữ chỗ, "Điểm tích lũy ›" ngay', !/cho-an/.test(lop(tat)) && /Điểm tích lũy/.test(thanh(tat)), thanh(tat));
    U.datBanNoiDung({ so_ban: 2, gia_tri: {} });
  }
  const css = docTho('src/giaoDien/uu_dai_gon.css').replace(/\/\*[\s\S]*?\*\//g, '');
  k('B1 CSS: lúc giữ chỗ nhãn + dấu › ẩn bằng visibility (giữ chỗ, không xô dòng), không màu / phông mới',
    /#rewards \.ud-thanh-chu\.cho-an \.l, #rewards \.ud-thanh-chev\.cho-an\{ visibility:hidden; \}/.test(css));

  console.log('Phần 2 — App thật trong Chromium + POS giả, /qua về chậm 2 giây');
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
  async function may(ten, { qua = 'co', rong = 390 } = {}, chay) {
    const pos = taoPos();
    const goc = pos.traLoiKh;
    pos.traLoiKh = (pt, d, tv, th, a) => {
      if (pt === 'GET' && d === '/qua' && qua === 'rong') return { st: 200, o: { success: true, diem: 120, data: [] } };
      if (pt === 'GET' && d === '/qua' && qua === '404') return { st: 404, o: { error: 'Lời POS giả: KHONG_TIM_THAY', code: 'KHONG_TIM_THAY' } };
      return goc(pt, d, tv, th, a);
    };
    const tok = pos.capToken('0909123456');
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript(({ tok }) => {
      if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); localStorage.setItem('kh_token', tok); }
      // Ghi lại MỌI chữ nhãn thanh Điểm từng HIỆN (không ẩn) — mỗi khung hình, để bắt cả lần chớp ngắn.
      window.__nhan = [];
      const ghi = () => {
        const l = document.querySelector('#rewards .ud-thanh.o-diem .l');
        if (l && getComputedStyle(l).visibility !== 'hidden') { const t = l.textContent.trim(); if (t && !window.__nhan.includes(t)) window.__nhan.push(t); }
        requestAnimationFrame(ghi);
      };
      requestAnimationFrame(ghi);
    }, { tok });
    await ganVao(ctx, pos);
    await ctx.route(`${URL0}/api/kh/qua`, async (r) => { await new Promise((x) => setTimeout(x, 2000)); return r.fallback(); }); // /qua về chậm (route sau thắng, rồi nhường POS giả)
    const t = await ctx.newPage();
    const loi = [];
    t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    t.setDefaultTimeout(8000);
    try {
      await t.goto(URL0 + '/uudai');
      await t.locator('#rewards .ud-thanh.o-diem').waitFor();
      const x = t.locator('.sheet.show').getByText('Để sau', { exact: true }); if (await x.count()) { await x.first().click(); }
      await chay(t);
      k(`${ten}: không lỗi trang`, loi.length === 0, J(loi));
    } catch (e) { k(`${ten}: chạy hết`, false, String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  const trangThai = (t) => t.evaluate(() => {
    const th = document.querySelector('#rewards .ud-thanh.o-diem'), l = th.querySelector('.l'), dq = th.querySelector('.ud-thanh-dq'), ch = th.querySelector('.ud-thanh-chev');
    const hien = (e) => !!e && getComputedStyle(e).visibility !== 'hidden';
    return { so: th.querySelector('.n').textContent, nhan: hien(l) ? l.textContent.trim() : '', dq: hien(dq) ? dq.textContent.trim() : '', chev: hien(ch), cao: Math.round(th.getBoundingClientRect().height), daThay: window.__nhan.slice() };
  });

  for (const rong of [390, 360]) {
    await may(`C1 [${rong}] POS có quà, /qua chậm`, { rong }, async (t) => {
      await t.waitForTimeout(600);
      const truoc = await trangThai(t);
      k(`C1 [${rong}] lúc /qua chưa về: hiện số 120, nhãn + dấu › ẩn (không "Điểm tích lũy ›")`, truoc.so === '120' && truoc.nhan === '' && !truoc.chev && truoc.dq === '', J(truoc));
      await t.locator('#rewards .ud-thanh.o-diem .ud-thanh-dq').filter({ visible: true }).waitFor();
      await t.waitForTimeout(300);
      const sau = await trangThai(t);
      k(`C1 [${rong}] /qua về: "120 điểm · Đổi quà ›"`, sau.nhan === 'điểm' && sau.dq === 'Đổi quà ›' && !sau.chev, J(sau));
      k(`C1 [${rong}] cả quá trình KHÔNG lần nào hiện chữ "Điểm tích lũy" (không nhảy chữ)`, J(sau.daThay) === J(['điểm']), J(sau.daThay));
      k(`C1 [${rong}] thanh không đổi chiều cao lúc chờ ↔ lúc về`, truoc.cao === sau.cao, `${truoc.cao} → ${sau.cao}`);
    });
  }
  await may('C2 POS không quà, /qua chậm', { qua: 'rong' }, async (t) => {
    await t.waitForTimeout(2600);
    const s = await trangThai(t);
    k('C2 /qua về rỗng → "Điểm tích lũy ›" (hiện sau khi biết, không trước)', s.nhan === 'Điểm tích lũy' && s.chev && s.dq === '' && J(s.daThay) === J(['Điểm tích lũy']), J(s));
  });
  await may('C3 /qua lỗi 404, chậm', { qua: '404' }, async (t) => {
    await t.waitForTimeout(2600);
    const s = await trangThai(t);
    k('C3 /qua lỗi → "Điểm tích lũy ›" (không kẹt ẩn)', s.nhan === 'Điểm tích lũy' && s.chev && s.dq === '', J(s));
  });
  await trinh.close();
}
