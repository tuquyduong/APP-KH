#!/usr/bin/env node
// THỬ KH-ANH-NHAN — ảnh cho nhóm đặc biệt ở Menu kiểu Highlands (Bán chạy · Nhiều ưu đãi nhất · Món mới · Hot · Đặc biệt), chủ quán 13.12 15:06.
// Trường HẸN (POS đồng ý 13.12, việc POS ANH-O-2, chưa gộp): GET /menu → `o_co_dinh` thêm 5 khoá ban_chay · uu_dai · moi · hot · dac_biet (đường ảnh | null,
// cùng luật `tat_ca / nap / the` của v43). Có ảnh → vẽ ảnh POS; vắng khoá / null / sai dạng / ảnh lỗi → biểu tượng cũ. Mất mạng (bản menu lưu) vẫn có ảnh.
// Phần 1 (không trình duyệt): hàm thuần menuLoc / menuLuu + dựng Menu bằng esbuild + react-dom/server + đọc nguồn.
// Phần 2: App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js) — KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA (không tính hỏng).
// Ảnh duyệt: LUU_ANH_DIR=<thư mục> → chụp tấm "Chọn nhóm món" 390 × 844. Chạy: node cong_cu/thu_KHANHNHAN.js → dòng cuối "n đạt · m hỏng".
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

const KHOA5 = ['ban_chay', 'uu_dai', 'moi', 'hot', 'dac_biet'];
// Nhóm đặc biệt ↔ khoá o_co_dinh (mã nhóm = đường dẫn, src/menuHL.js)
const GHEP = [['ban-chay', 'ban_chay', 'Bán chạy'], ['nhieu-uu-dai-nhat', 'uu_dai', 'Nhiều ưu đãi nhất'], ['mon-moi', 'moi', 'Món mới'], ['hot', 'hot', 'Hot'], ['dac-biet', 'dac_biet', 'Đặc biệt']];
const ND_HL = { 'menu.kieuHL': true, 'menu.hl.thuTu': [{ nhom: 'Bán chạy' }, { nhom: 'Nhiều ưu đãi nhất' }, { nhom: 'Món mới' }, { nhom: 'Hot' }, { nhom: 'Đặc biệt' }, { nhom: '*' }] };

// Bó src/ thành CJS chạy trong node (khuôn thu_KHDQLOI): CSS rỗng; kho.js được bọc getServerSnapshot (react-dom/server đòi).
async function bo(contents) {
  const esbuild = require('esbuild');
  const kho = docTho('src/kho.js').replace('useSyncExternalStore(kho.dangKy, kho.lay)', 'useSyncExternalStore(kho.dangKy, kho.lay, kho.lay)');
  const kq = await esbuild.build({
    stdin: { contents, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', write: false, logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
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
  console.log('Phần 1 — hàm thuần, Menu (react-dom/server), nguồn');
  const L = await nap('src/menuLoc.js'), ML = await nap('src/menuLuu.js');
  const POS = 'https://pos.test';
  const A = (t) => `/api/pos/anh-app/${t}/v1`;
  const O5 = { tat_ca: A('tat'), nap: null, the: null, ban_chay: A('db-ban'), uu_dai: A('db-uu'), moi: A('db-moi'), hot: A('db-hot'), dac_biet: A('db-db') };
  const a = L.anhNhomPos ? L.anhNhomPos({ data: [], o_co_dinh: O5 }, POS) : {};
  const db = a.dacBiet || {};
  k('A1 anhNhomPos: o_co_dinh có 5 khoá hẹn ANH-O-2 → dacBiet { ban_chay, uu_dai, moi, hot, dac_biet } = URL đã ghép gốc POS',
    J(Object.keys(db).sort()) === J([...KHOA5].sort()) && KHOA5.every((x) => db[x] === POS + O5[x]), L.loiNap || J(db));
  const b = L.anhNhomPos ? L.anhNhomPos({ o_co_dinh: { ban_chay: null, uu_dai: '//x.test/a', moi: '\\a', hot: 5 } }, POS) : {};
  k('A2 null / sai dạng ("//…", "\\…", số) / vắng khoá (dac_biet) → "" (vẽ biểu tượng cũ)', !!b.dacBiet && KHOA5.every((x) => b.dacBiet[x] === ''), J(b.dacBiet));
  const c = L.anhNhomPos ? L.anhNhomPos({ data: [] }, POS) : {}, d = L.anhNhomPos ? L.anhNhomPos(null, POS) : {};
  k('A3 POS hôm nay / POS cũ (không o_co_dinh, hoặc chưa có menu) → cả 5 là "" (y như hôm nay)', !!c.dacBiet && !!d.dacBiet && KHOA5.every((x) => c.dacBiet[x] === '' && d.dacBiet[x] === ''), J([c.dacBiet, d.dacBiet]));
  k('A3 ô cố định cũ giữ nguyên (K5): tatCa có ảnh, nap / the null → ""', a.tatCa === POS + A('tat') && a.nap === '' && a.the === '', J(a));
  const kho = { m: new Map(), getItem(x) { return this.m.has(x) ? this.m.get(x) : null; }, setItem(x, v) { this.m.set(x, String(v)); }, removeItem(x) { this.m.delete(x); } };
  if (ML.ghiMenuLuu) ML.ghiMenuLuu({ data: [{ ma: 'a' }], topping_toi_da_phan: null, o_co_dinh: O5 }, '2026-12-13 15:06:00', 1, kho);
  const luu = ML.docMenuLuu ? ML.docMenuLuu(kho) : null;
  k('A4 bản menu lưu trên máy (menuLuu) giữ cả 5 khoá mới của o_co_dinh — mất mạng vẫn có ảnh nhóm đặc biệt', !!luu && J(luu.dl.o_co_dinh) === J(O5), ML.loiNap || J(luu));

  let U = null;
  try {
    U = await bo(`import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import { NguCanhGia } from './heThong.js'; import Menu from './pages/Menu.jsx';
      export { datBanNoiDung } from './noiDung/nd.js';
      export const ve = (dl, nhomSlug) => renderToStaticMarkup(React.createElement(NguCanhGia.Provider, { value: { tt: null, maGv: new Set(), dsHang: null, hangToi: null, coMenu: true, soMon: dl.data.length } },
        React.createElement(Menu, { tai: { dl, taiLai() {}, cu: false, luc: '' }, hien: true, lanVao: 0, nhuCau: '', boNhuCau() {}, chonNhuCau() {}, chonMon() {}, moQR() {}, nhomSlug, doiNhom() {}, moHang() {}, moNapGoi() {} })));`);
  } catch (e) { k('dựng Menu (esbuild)', false, String(e && e.message).split('\n')[0]); }
  if (U) {
    const nhan = (ma) => [{ ma, ten: ma, mau: '#c0392b', mau_chu: '#ffffff' }];
    const MON = (ma, them) => ({ ma, ten: `Món ${ma}`, nhom: 'tra', nhom_ten: 'Trà Đông Y', nhom_thu_tu: 1, gia: 35000, con_hang: true, gia_hang: [], nhu_cau: [], the_chat: [], anh: null, nhan: [], topping: [], ghi_chu_nhanh: [], ...them });
    const dl = (o) => ({ data: [MON('A', { nhan: nhan('ban_chay') }), MON('B', { nhan: nhan('moi') }), MON('C', { nhan: nhan('hot') }), MON('D', { nhan: nhan('dac_biet') }),
      MON('E', { dot: { ten: 'Khai trương', pt: 20 }, gia_dot: 28000, uu_dai: { gia: 28000, pt: 20 } })], topping_toi_da_phan: null, nhom_ds: [{ ma: 'tra', ten: 'Trà Đông Y', anh: A('nhom-tra'), thu_tu: 1 }], ...(o ? { o_co_dinh: o } : {}) });
    U.datBanNoiDung({ so_ban: 1, gia_tri: ND_HL });
    const nut = (h) => (h.match(/<span class="hl-chon-anh">([\s\S]*?)<\/span>/) || ['', ''])[1];
    const tieu = (h) => (h.match(/<div class="cat-title"[^>]*>([\s\S]*?)<\/div>/) || ['', ''])[1];
    const src = (s) => (s.match(/<img[^>]*src="([^"]*)"/) || [])[1] || null;
    const ve = (o, slug) => { try { return U.ve(dl(o), slug); } catch (e) { return `LOI ${e && e.message}`; } };
    const coKhoa = GHEP.map(([slug, khoa]) => { const h = ve(O5, slug); return [slug, src(nut(h)), src(tieu(h)), O5[khoa]]; });
    k('B1 Highlands, POS gửi 5 khoá: nút chọn nhóm + tiêu đề nhóm (cat-title) của MỖI nhóm đặc biệt vẽ đúng ảnh POS (Bán chạy ↔ ban_chay, Nhiều ưu đãi nhất ↔ uu_dai, Món mới ↔ moi, Hot ↔ hot, Đặc biệt ↔ dac_biet)',
      coKhoa.every(([, n, t, mong]) => n === mong && t === mong), J(coKhoa));
    const h1 = ve(O5, 'ban-chay');
    k('B1 ảnh nhóm đặc biệt gắn mục khoá 🔒 menu.nhom.anh (data-nd + data-nd-khoa "pos") như ảnh nhóm món; cỡ 34 ở nút, 22 ở tiêu đề',
      /<img[^>]*data-nd="menu\.nhom\.anh"[^>]*data-nd-khoa="pos"/.test(nut(h1)) && /width:34px/.test(nut(h1)) && /width:22px/.test(tieu(h1)), nut(h1));
    const khong = GHEP.map(([slug]) => { const h = ve(null, slug); return [slug, src(nut(h)), /<svg/.test(nut(h)), src(tieu(h)), /<svg/.test(tieu(h))]; });
    k('B2 POS hôm nay (chưa gửi khoá) → nút + tiêu đề mỗi nhóm đặc biệt giữ biểu tượng cũ (svg), không <img>, không ô trống', khong.every((x) => x[1] === null && x[2] && x[3] === null && x[4]), J(khong));
    const nul = GHEP.map(([slug]) => { const h = ve({ tat_ca: null, nap: null, the: null, ban_chay: null, uu_dai: null, moi: null, hot: null, dac_biet: null }, slug); return src(nut(h)) === null && /<svg/.test(nut(h)); });
    k('B2 khoá có mặt nhưng null → biểu tượng cũ', nul.every(Boolean), J(nul));
    const hTra = ve(O5, 'tra');
    k('B3 nhóm của quán không đổi: Trà Đông Y vẫn ảnh nhom_ds (không lấy ảnh nhóm đặc biệt)', src(nut(hTra)) === A('nhom-tra') && src(tieu(hTra)) === A('nhom-tra'), nut(hTra));
    { // luật chủ quán 20.12 (KH-GV-TRONG-TAB) + hợp đồng v54: `uu_dai` không `dot` chỉ là Giờ vàng → không vào nhóm "Nhiều ưu đãi nhất" (giá Giờ vàng chỉ ở nhóm Giờ vàng)
      const dot = ve(O5, 'nhieu-uu-dai-nhat');
      const dlGv = dl(O5); dlGv.data = dlGv.data.map(({ dot: _d, gia_dot: _g, ...m }) => m);
      let gv = ''; try { gv = U.ve(dlGv, 'nhieu-uu-dai-nhat'); } catch (e) { gv = `LOI ${e && e.message}`; }
      k('B4 nhóm "Nhiều ưu đãi nhất": món giảm của ĐỢT có mặt; cùng món mà chỉ giảm nhờ Giờ vàng (uu_dai không dot) thì KHÔNG có', dot.includes('Món E') && !gv.includes('Món E') && !gv.startsWith('LOI'), gv.slice(0, 160));
    }
    U.datBanNoiDung({ so_ban: 2, gia_tri: {} });
    const hCu = ve(O5, '');
    k('B3 kiểu Menu hiện tại (mặc định): không nhóm đặc biệt, không ảnh nhóm đặc biệt nào; ô Tất cả vẫn ảnh tat_ca', !/db-(ban|uu|moi|hot|db)/.test(hCu) && hCu.includes(A('tat')), hCu.slice(0, 200));
  }

  const me = boCT(docTho('src/pages/Menu.jsx'));
  const dongDb = GHEP.map(([, khoa]) => khoa);
  const ghepDung = [['MA_BAN_CHAY', 'ban_chay'], ['MA_UU_DAI', 'uu_dai'], ['MA_MOI', 'moi'], ['MA_HOT', 'hot'], ['MA_DAC_BIET', 'dac_biet']]
    .every(([ma, khoa]) => new RegExp(`\\{ id: ${ma}, [^}]*anh: anh\\.dacBiet\\.${khoa}[ ,}]`).test(me));
  k('C1 ghép MỘT chỗ: mảng dacBiet của Menu.jsx mang `anh: anh.dacBiet.<khoá>` đúng cặp; không chỗ nào khác đọc anh.dacBiet', ghepDung
    && (me.match(/anh\.dacBiet\./g) || []).length === dongDb.length
    && !fs.readdirSync(path.join(GOC, 'src'), { recursive: true }).filter((f) => /\.jsx?$/.test(f) && f !== path.join('pages', 'Menu.jsx') && f !== 'menuLoc.js').some((f) => /\.dacBiet\.(ban_chay|uu_dai|moi|hot|dac_biet)/.test(docTho(path.join('src', f)))));
  k('C1 nút chọn / tấm / tiêu đề nhóm đặc biệt cùng vẽ qua HinhO (không chép code vẽ ảnh)', /<NutChonNhomHL o=\{oDangXem\} Hinh=\{HinhO\}/.test(me) && /<TamChonNhomHL ds=\{oTam\} [^>]*Hinh=\{HinhO\}/.test(me)
    && /<HinhO o=\{dbXem && khoa === dbXem\.id \? dbXem :/.test(me));
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  let mayDoc = null; try { mayDoc = JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(hd)[1]); } catch { /* thiếu */ }
  const menuTra = mayDoc ? JSON.stringify(mayDoc) : '';
  k('C2 (luật KH-HD58) hợp đồng PHIEN_BAN ≥ 58 khớp khối máy đọc, CÓ đủ 5 khoá o_co_dinh của ANH-O-2; menuLoc.js ghi v58 + 5 khoá',
    !!mayDoc && mayDoc.phien_ban >= 58 && new RegExp(`^PHIEN_BAN: ${mayDoc.phien_ban}$`, 'm').test(hd) && ['ban_chay', 'uu_dai', 'moi', 'hot', 'dac_biet'].every((x) => menuTra.includes(`o_co_dinh.${x}`))
    && /ANH-O-2 \(hợp đồng v58[^\n]*`dacBiet \{ ban_chay, uu_dai, moi, hot, dac_biet \}`/.test(docTho('src/menuLoc.js')));
  const so = docTho('thiet_ke/QUYET_DINH_APPKH.md');
  const muc13 = (so.split('## 13.12.2026')[1] || '').split(/\n## /)[0];
  k('C3 sổ quyết định mục 13.12.2026: dòng 15:06 nhóm đặc biệt có ảnh (ANH-O-2, KH-ANH-NHAN)', /- \*\*15:06 — Nhóm đặc biệt ở Menu \(Bán chạy · Nhiều ưu đãi nhất · Món mới · Hot · Đặc biệt\) có ảnh như nhóm món[^\n]*ANH-O-2[^\n]*KH-ANH-NHAN\)\.\*\*/.test(muc13));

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
  const { taoPos, ganVao, URL0, ANH_POS } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luuAnh = process.env.LUU_ANH_DIR;
  const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(60); } return false; };
  const ev = (t, f, x) => t.evaluate(f, x).catch(() => null);
  // Ảnh mẫu CÓ SẴN của POS giả (TEP_ANH) cho 5 khoá; 'khong-co' → POS giả trả 404 (ảnh lỗi).
  const ANH5 = { ban_chay: ANH_POS('goi-1'), uu_dai: ANH_POS('qua-1'), moi: ANH_POS('nhom-ep'), hot: ANH_POS('nhom-topping'), dac_biet: ANH_POS('o-nap') };
  async function may(ten, { rong = 390, o5 = ANH5 } = {}, chay) {
    const pos = taoPos();
    pos.tinh.anhV43 = true; pos.tinh.dotCo = true; // dotCo: nhóm "Nhiều ưu đãi nhất" có món (`uu_dai` v54)
    pos.nd.ban.push({ so_ban: 1, gia_tri: ND_HL, ghi_chu: '', nguoi: 'linh', luc: '2026-12-13T15:06:00' }); pos.nd.dangChay = 1;
    const goc = pos.traLoiKh;
    pos.traLoiKh = (pt, d, tv, th, au) => {
      const x = goc(pt, d, tv, th, au);
      if (pt === 'GET' && d === '/menu' && x.st === 200 && o5 && x.o.o_co_dinh) x.o.o_co_dinh = { ...x.o.o_co_dinh, ...o5 }; // trường HẸN ANH-O-2
      return x;
    };
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN', deviceScaleFactor: 2 });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript((nd) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1'); localStorage.setItem('kh_ngay_man_dau', '2026-12-09'); localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 1, gia_tri: nd }));
    }, ND_HL);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    try {
      await t.goto(URL0 + '/menu'); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {});
      await t.locator('#catalog .hl-chon').waitFor();
      await chay(t, pos);
    } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, J(loi));
    await ctx.close();
  }
  // Ô trong tấm "Chọn nhóm món": [{ ten, img, svg, nd, khoa, w }]
  const tam = (t) => ev(t, () => [...document.querySelectorAll('.hl-tam .hl-o')].map((o) => { const i = o.querySelector('.hl-o-anh img'); return { ten: o.innerText.trim(), img: i ? i.getAttribute('src') : null, svg: !!o.querySelector('.hl-o-anh svg'), nd: i && i.dataset.nd, khoa: i && i.dataset.ndKhoa, w: i ? Math.round(i.getBoundingClientRect().width) : 0, tron: i ? getComputedStyle(i).borderRadius : '' }; }));
  const oTen = (ds, ten) => (ds || []).find((o) => o.ten === ten) || {};
  const moTam = async (t) => { await t.locator('#catalog .hl-chon').click(); await t.locator('.hl-tam').waitFor(); await t.waitForTimeout(500); };
  const nutAnh = (t) => ev(t, () => { const i = document.querySelector('#catalog .hl-chon-anh img'); return i ? i.getAttribute('src') : null; });
  const tieuAnh = (t) => ev(t, () => { const i = document.querySelector('#catalog #catGrid .cat-title img'); return i ? i.getAttribute('src') : null; });

  for (const rong of [390, 360, 430]) {
    await may(`E1 [${rong}] POS gửi 5 khoá`, { rong }, async (t) => {
      await doi(t, async () => !!(await nutAnh(t)));
      k(`E1 [${rong}] nút chọn nhóm (nhóm đầu Bán chạy) vẽ ảnh ban_chay; tiêu đề nhóm cùng ảnh`, (await nutAnh(t)) === ANH5.ban_chay && (await tieuAnh(t)) === ANH5.ban_chay, J([await nutAnh(t), await tieuAnh(t)]));
      await moTam(t);
      await doi(t, async () => ((await tam(t)) || []).filter((o) => o.img).length >= 5);
      const ds = await tam(t);
      const lech = GHEP.filter(([, khoa, ten]) => oTen(ds, ten).img !== ANH5[khoa] || oTen(ds, ten).nd !== 'menu.nhom.anh' || oTen(ds, ten).khoa !== 'pos' || oTen(ds, ten).w !== 64);
      k(`E1 [${rong}] tấm "Chọn nhóm món": 5 nhóm đặc biệt vẽ ĐÚNG ảnh POS của khoá mình, cỡ 64 như nhóm quán, data-nd menu.nhom.anh 🔒 pos`, lech.length === 0, J(ds));
      k(`E1 [${rong}] nhóm của quán không đổi: Trà Đông Y ảnh nhom-tra, Cà phê (null) biểu tượng; Tất cả ảnh o-tat-ca`, oTen(ds, 'Trà Đông Y').img === ANH_POS('nhom-tra') && !oTen(ds, 'Cà phê').img && oTen(ds, 'Cà phê').svg
        && oTen(ds, 'Tất cả').img === ANH_POS('o-tat-ca'), J(ds));
      k(`E1 [${rong}] ảnh nhóm đặc biệt cùng khuôn ảnh nhóm quán (bo tròn như Trà Đông Y)`, oTen(ds, 'Bán chạy').tron === oTen(ds, 'Trà Đông Y').tron && !!oTen(ds, 'Bán chạy').tron, J([oTen(ds, 'Bán chạy'), oTen(ds, 'Trà Đông Y')]));
      const tran = await ev(t, () => document.documentElement.scrollWidth > innerWidth);
      k(`E1 [${rong}] không tràn ngang`, tran === false);
      if (rong === 390 && luuAnh) { fs.mkdirSync(luuAnh, { recursive: true }); await t.screenshot({ path: path.join(luuAnh, 'tam_chon_nhom_390.png') }); }
      if (rong === 390) {
        await t.locator('.hl-tam .hl-o', { hasText: 'Món mới' }).click();
        k('E2 chọn "Món mới" trong tấm → /menu/mon-moi; nút chọn + tiêu đề nhóm đổi sang ảnh moi', await doi(t, async () => new URL(t.url()).pathname === '/menu/mon-moi' && (await nutAnh(t)) === ANH5.moi && (await tieuAnh(t)) === ANH5.moi),
          J([t.url(), await nutAnh(t), await tieuAnh(t)]));
      }
    });
  }
  await may('E3 POS hôm nay (chưa gửi khoá)', { o5: null }, async (t) => {
    await t.waitForTimeout(400);
    k('E3 nút chọn nhóm Bán chạy giữ biểu tượng cũ (không <img>)', (await nutAnh(t)) === null && (await t.locator('#catalog .hl-chon-anh svg').count()) === 1);
    await moTam(t);
    const ds = await tam(t);
    k('E3 tấm: 5 nhóm đặc biệt giữ biểu tượng cũ (svg), không ô trống; nhóm quán vẫn có ảnh', GHEP.every(([, , ten]) => !oTen(ds, ten).img && oTen(ds, ten).svg) && oTen(ds, 'Trà Đông Y').img === ANH_POS('nhom-tra'), J(ds));
  });
  await may('E4 khoá null / vắng / ảnh lỗi 404', { o5: { ban_chay: null, uu_dai: ANH5.uu_dai, hot: ANH_POS('khong-co'), dac_biet: '//la.test/x' } }, async (t) => {
    await moTam(t);
    await t.waitForTimeout(400); // ảnh 404 kịp báo lỗi
    const ds = await tam(t);
    k('E4 null (Bán chạy), vắng (Món mới), sai dạng (Đặc biệt), ảnh 404 (Hot) → biểu tượng cũ; khoá có ảnh (Nhiều ưu đãi nhất) → ảnh',
      ['Bán chạy', 'Món mới', 'Hot', 'Đặc biệt'].every((x) => !oTen(ds, x).img && oTen(ds, x).svg) && oTen(ds, 'Nhiều ưu đãi nhất').img === ANH5.uu_dai, J(ds));
  });
  await may('E5 mất mạng — bản menu lưu trên máy', {}, async (t, pos) => {
    await doi(t, async () => !!(await nutAnh(t)));
    const luu = await ev(t, () => { try { return JSON.parse(localStorage.getItem('kh_menu')).o_co_dinh; } catch { return null; } });
    k('E5 có mạng: bản lưu kh_menu giữ 5 khoá mới của o_co_dinh', !!luu && Object.keys(ANH5).every((x) => luu[x] === ANH5[x]), J(luu));
    pos.tinh.loi500 = true; // mất mạng / POS lỗi: mọi cửa /api/kh trả 500
    await t.reload(); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {});
    await t.locator('#catalog .hl-chon').waitFor();
    await doi(t, async () => !!(await nutAnh(t)));
    k('E5 POS lỗi, mở lại Menu từ bản lưu: nút chọn nhóm Bán chạy vẫn ĐÚNG ảnh POS', (await nutAnh(t)) === ANH5.ban_chay, String(await nutAnh(t)));
    await moTam(t);
    const ds = await tam(t);
    k('E5 tấm từ bản lưu: 5 nhóm đặc biệt vẫn có ảnh', GHEP.every(([, khoa, ten]) => oTen(ds, ten).img === ANH5[khoa]), J(ds));
  });
  await trinh.close();
}
