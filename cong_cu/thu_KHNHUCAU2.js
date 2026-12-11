#!/usr/bin/env node
// THỬ KH-NHU-CAU-2 — nhu cầu món do quán tự đặt ở POS (`nhu_cau_ds`, hợp đồng v37) + nhãn "Mới" (`data[].moi`) + món hết hàng LÀM MỜ kèm "Đã bán hết" (không ẩn).
// Phần 1: hàm thuần + đọc nguồn + danh mục (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 360 · 390 · 430 · 1280 (POS giả của thu_KHMUA1b.js, đè `/menu` + ảnh).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHNHUCAU2.js → dòng cuối "n đạt · m hỏng". LUU_ANH_DIR=<thư mục> để lưu ảnh chụp.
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
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };
const J = (x) => JSON.stringify(x);

// Nhu cầu POS giả (hợp đồng v37): 7 mục, thứ tự POS KHÁC thứ tự mã; 1 mục có ảnh riêng, 1 mục icon "tea", 1 mục icon lạ "laxa".
const NC_DS = [
  { id: 'nc_ab12cd34', ten: 'Dễ thở', anh: null, icon: 'tea', thu_tu: 1 },
  { id: 'bo_khi', ten: 'Bổ khí', anh: null, icon: 'swirl', thu_tu: 2 },
  { id: 'nc_11aa22bb', ten: 'Mát gan', anh: '/api/pos/nhu-cau/anh/mat-gan.svg', icon: 'leaf', thu_tu: 3 },
  { id: 'ngu_ngon', ten: 'Ngủ sâu giấc', anh: null, icon: 'moon', thu_tu: 4 },
  { id: 'nc_99ff00ee', ten: 'Lạ biểu tượng', anh: null, icon: 'laxa', thu_tu: 5 },
  { id: 'dep_da', ten: 'Đẹp da', anh: null, icon: 'heart', thu_tu: 6 },
  { id: 'am_bung', ten: 'Ấm bụng', anh: null, icon: 'flame', thu_tu: 7 },
];
const M = (ma, ten, nhom, nhomTen, thuTu, them = {}) => ({ ma, ten, nhom, nhom_ten: nhomTen, nhom_thu_tu: thuTu, gia: 30000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [], nhu_cau: [], moi: false, ...them });
const MENU_NC = [
  M('A1', 'Trà dễ thở', 'tea', 'Trà', 1, { nhu_cau: ['nc_ab12cd34', 'khong_co_trong_ds'] }),
  M('A2', 'Trà bổ khí', 'tea', 'Trà', 1, { nhu_cau: ['bo_khi'], moi: true }),
  M('A3', 'Trà mát gan', 'tea', 'Trà', 1, { nhu_cau: ['nc_11aa22bb'] }),
  M('A4', 'Trà ngủ sâu', 'tea', 'Trà', 1, { nhu_cau: ['ngu_ngon'] }),
  M('A5', 'Trà lạ biểu tượng', 'tea', 'Trà', 1, { nhu_cau: ['nc_99ff00ee'] }),
  M('A6', 'Trà đẹp da', 'tea', 'Trà', 1, { nhu_cau: ['dep_da'] }),
  M('A7', 'Trà ấm bụng', 'tea', 'Trà', 1, { nhu_cau: ['am_bung'] }),
];
const SVG = (r, c, mau) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r} ${c}" width="${r}" height="${c}"><rect width="${r}" height="${c}" fill="${mau}"/><circle cx="${r / 2}" cy="${c / 2}" r="${Math.min(r, c) / 3}" fill="#fff"/></svg>`;

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, danh mục');
  const L = await nap('src/menuLoc.js');
  const P = await nap('src/monPos.js');
  const NC = (await nap('src/noiDung/nhuCau.js')).NHU_CAU;
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const MN = await nap('src/noiDung/manNhom.js');
  const C = await nap('src/kiemKhop/canTuPos.js');
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
  const GOC_POS = 'https://pos.test';

  // ── A1 / A3 đọc danh sách nhu cầu của POS ──
  await thu('A1 layNhuCauDs: đúng thứ tự POS, tên POS, ảnh riêng ghép gốc POS, icon theo mã; mọi mục có ma/ten/anh/bieuTuong', () => {
    const r = L.layNhuCauDs({ data: [], nhu_cau_ds: NC_DS }, GOC_POS);
    return [Array.isArray(r) && r.map((x) => x.ma).join() === NC_DS.map((x) => x.id).join() && r.map((x) => x.ten).join() === NC_DS.map((x) => x.ten).join()
      && r[2].anh === `${GOC_POS}/api/pos/nhu-cau/anh/mat-gan.svg` && r[0].anh === '' && r[0].bieuTuong === 'need-tea' && r[1].bieuTuong === 'need-swirl' && r[2].bieuTuong === 'need-leaf' && r[5].bieuTuong === 'need-heart', J(r)];
  });
  await thu('A1 layNhuCauDs: icon lạ ("laxa") → biểu tượng mặc định ∈ 6 cái có sẵn của demo', () => {
    const r = L.layNhuCauDs({ nhu_cau_ds: NC_DS }, GOC_POS);
    return [!!r && ['need-moon', 'need-blossom', 'need-flame', 'need-sun', 'need-swirl', 'need-drop'].includes(r[4].bieuTuong), r && r[4].bieuTuong];
  });
  await thu('A1 layNhuCauDs: mục hỏng (thiếu id / tên rỗng / id trùng / không phải đối tượng) bỏ; ảnh sai dạng ("//x", "http:") → không ảnh', () => {
    const r = L.layNhuCauDs({ nhu_cau_ds: [{ id: 'a', ten: ' A ', anh: '//x.test/a.png', icon: 'sun' }, { id: 'a', ten: 'Trùng' }, { ten: 'Thiếu id' }, { id: 'b', ten: '   ' }, null, 5, { id: 'c', ten: 'C', anh: 'http://x.test/c.png', icon: 'drop' }] }, GOC_POS);
    return [!!r && r.length === 2 && r[0].ma === 'a' && r[0].ten === 'A' && r[0].anh === '' && r[1].ma === 'c' && r[1].anh === '', J(r)];
  });
  await thu('A3 layNhuCauDs: nhu_cau_ds = [] → [] (App ẩn khối, không chữ mẫu)', () => [Array.isArray(L.layNhuCauDs({ nhu_cau_ds: [] }, GOC_POS)) && L.layNhuCauDs({ nhu_cau_ds: [] }, GOC_POS).length === 0]);
  await thu('A3 layNhuCauDs: POS cũ (vắng nhu_cau_ds / không phải mảng) → 6 nhu cầu cũ ở nhuCau.js; chưa có menu (null) → []', () => {
    const a = L.layNhuCauDs({ data: [] }, GOC_POS), b = L.layNhuCauDs({ nhu_cau_ds: null }, GOC_POS);
    return [!!a && a.map((x) => x.ma).join() === NC.map((x) => x.ma).join() && a.map((x) => x.ten).join() === NC.map((x) => x.ten).join() && a[0].anh === NC[0].anh && a[0].bieuTuong === NC[0].bieuTuong
      && !!b && b.length === 6 && L.layNhuCauDs(null, GOC_POS).length === 0 && L.layNhuCauDs(undefined, GOC_POS).length === 0, J(a && a.map((x) => x.ma))];
  });
  await thu('A2 nhuCauMon(mon, ds): mã có trong nhu_cau_ds → mục nhu cầu (tên mới); mã không có → bỏ qua; trùng bỏ; thiếu / không mảng → []', () => {
    const ds = L.layNhuCauDs({ nhu_cau_ds: NC_DS }, GOC_POS);
    const r = P.nhuCauMon(MENU_NC[0], ds);
    const t = (m) => P.nhuCauMon(m, ds).map((x) => x.ten).join();
    return [!!r && r.length === 1 && r[0].ma === 'nc_ab12cd34' && r[0].ten === 'Dễ thở' && t({ nhu_cau: ['dep_da', 'dep_da', 7, 'am_bung'] }) === 'Đẹp da,Ấm bụng' && t({}) === '' && t({ nhu_cau: 'dep_da' }) === '' && t(null) === '' && P.nhuCauMon(MENU_NC[0], []).length === 0, J(r)];
  });
  await thu('A1 locTheoNhuCau(ds, MÃ): lọc theo id nhu cầu POS; mã lạ / món không nhu_cau → không món', () => [J(L.locTheoNhuCau(MENU_NC, 'nc_ab12cd34').map((m) => m.ma)) === '["A1"]' && L.locTheoNhuCau(MENU_NC, 'khong_co').length === 0 && L.locTheoNhuCau([{ ma: 'x' }], 'dep_da').length === 0]);
  await thu('A1 nhuCauCoMon(dsNhuCau, ds): giữ đúng thứ tự POS, bỏ nhu cầu không món nào', () => {
    const ds = L.layNhuCauDs({ nhu_cau_ds: NC_DS }, GOC_POS);
    const r = L.nhuCauCoMon(ds, MENU_NC.filter((m) => m.ma !== 'A3' && m.ma !== 'A7')).map((x) => x.ma);
    return [J(r) === J(['nc_ab12cd34', 'bo_khi', 'ngu_ngon', 'nc_99ff00ee', 'dep_da']) && L.nhuCauCoMon(ds, []).length === 0, J(r)];
  });
  await thu('A4 (v52 KH-NHAN-MON) nhãn "Mới" theo nhan[] POS: laMonMoi BỎ; nhanMon({ moi: true, không nhan }) → [] (không vẽ "Mới" từ moi); nhãn ma "moi" → chip', () => [P.laMonMoi === undefined && typeof P.nhanMon === 'function'
    && J(P.nhanMon({ moi: true })) === '[]' && J(P.nhanMon({ moi: true, nhan: [] })) === '[]' && J(P.nhanMon({ nhan: [{ ma: 'moi', ten: 'Mới', mau: '#2F6B3A', mau_chu: '#FFFFFF' }] })) === J([{ ma: 'moi', ten: 'Mới', mau: '#2F6B3A', mauChu: '#FFFFFF' }])]);
  await thu('A7 boNhomHetHang đã bỏ: nhóm toàn món hết hàng KHÔNG còn bị ẩn (không còn hàm lọc)', () => [L.boNhomHetHang === undefined]);
  await thu('A4 monChoTrang: Trang món nhận danh sách nhu cầu của menu (nhuCauDs) — mở thẳng /mon/… không cần qua Trang chủ', () => {
    const m = L.monChoTrang(MENU_NC[0], { data: MENU_NC, nhu_cau_ds: NC_DS });
    return [!!m.nhuCauDs && m.nhuCauDs.length === 7 && m.nhuCauDs[0].ten === 'Dễ thở', m.nhuCauDs && m.nhuCauDs.length];
  });

  // ── Nguồn ──
  const nguon = { menu: docTho('src/pages/Menu.jsx'), mon: docTho('src/components/MonO.jsx'), tc: docTho('src/pages/TrangChu.jsx'), tm: docTho('src/pages/TrangMon.jsx'), ml: docTho('src/menuLoc.js'), mp: docTho('src/monPos.js'), bt: docTho('src/components/BieuTuong.jsx'), gio: docTho('src/pages/GioHang.jsx') };
  const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/.*$/gm, '');
  const coChuViet = (s) => /(['"`])[^'"`\n]*[À-ỹ][^'"`\n]*\1/.test(boChuThich(s));
  k('A1 Trang chủ / Menu / thẻ món / Trang món KHÔNG còn đọc danh sách nhu cầu cứng (ndDs home.need, NHU_CAU, NHOM_THEO_MA_POS)', [nguon.menu, nguon.mon, nguon.tc, nguon.tm, nguon.mp].every((s) => !/ndDs\('home\.need'\)|NHU_CAU|NHOM_THEO_MA_POS/.test(boChuThich(s))));
  k('A1 Trang chủ + Menu đọc nhu cầu từ menu POS qua MỘT hàm (dungNhuCauTuMenu), thẻ / Trang món đọc qua dungNhuCauDs', /dungNhuCauTuMenu\(/.test(nguon.tc) && /dungNhuCauTuMenu\(/.test(nguon.menu) && /dungNhuCauDs\(/.test(nguon.mon) && /dungNhuCauDs\(/.test(nguon.tm));
  k('A1 `nhu_cau_ds` đọc ở MỘT chỗ (menuLoc.layNhuCauDs)', (nguon.ml.match(/nhu_cau_ds/g) || []).length >= 1 && [nguon.menu, nguon.mon, nguon.tc, nguon.tm, nguon.mp].every((s) => !/nhu_cau_ds/.test(boChuThich(s))));
  k('A1 ô nhu cầu: có ảnh → <img> (ưu tiên hơn biểu tượng), không ảnh / ảnh lỗi → biểu tượng', /nhu\.anh/.test(nguon.tc) && /need-ph/.test(nguon.tc) && /<Ico\b/.test(nguon.tc));
  k('A4 (v52) nhãn món ở thẻ món (MonO) và Trang món qua <NhanMon> (nhan[] POS); không còn laMonMoi / mon.moi', /<NhanMon mon=\{mon\}/.test(nguon.mon) && /<NhanMon mon=\{mon\}/.test(nguon.tm) && !/laMonMoi|mon\.moi/.test(nguon.mon + nguon.tm));
  k('A7 thẻ món hết hàng: lớp `het` trên cả thẻ (MonO) và trên ảnh Trang món; Menu không còn lọc nhóm hết hàng', /prod-card\$\{het \? ' het'/.test(nguon.mon) && /detail-hero\$\{het \? ' het'/.test(nguon.tm) && !/boNhomHetHang/.test(nguon.menu));
  const css = ['src/giaoDien/menu_deu.css', 'src/giaoDien/demo_1.css'].map(docTho).join('\n');
  k('A7 CSS: `.prod-card.het` / `.detail-hero.het` mờ bằng opacity; nhãn "Mới" cũ (.prod-tag.moi / .tag.moi) BỎ; chip nhãn POS .nhan-chip chỉ màu dự phòng bằng biến demo', /\.prod-card\.het\s*\{[^}]*opacity\s*:/.test(css) && /\.detail-hero\.het\s*\{[^}]*opacity\s*:/.test(css)
    && !/\.prod-tag\.moi|\.tag\.moi/.test(css) && /\.nhan-chip\{[^}]*background:var\(--[a-z-]+\);[^}]*color:var\(--[a-z-]+\)/.test(css));
  k('A4 không viết chữ cứng cho khách ở Menu / MonO / Trang chủ / Trang món / hàm nhu cầu (chữ qua danh mục)', ![nguon.menu, nguon.mon, nguon.tc, nguon.mp].some(coChuViet) && !/(['"`])[^'"`\n]*(Mới|Đã bán hết)[^'"`\n]*\1/.test(boChuThich(nguon.tm)));
  k('A5 BieuTuong.jsx: vẽ thêm 3 biểu tượng need-leaf / need-heart / need-tea (cùng lớp tq-d / tq-s như demo, viewBox 24) và Ico dùng chúng', ['need-leaf', 'need-heart', 'need-tea'].every((t) => new RegExp(`'${t}': \\(`).test(nguon.bt) || new RegExp(`['"]?${t}['"]?\\s*:`).test(nguon.bt)) && /ICO_NHUNG\[ten\]/.test((nguon.bt.split('export function Ico(')[1] || '').split('export function IcoVe')[0]));

  // ── Danh mục / /admin ──
  const need = DM['home.need'];
  k('A5 home.need: mục KHOÁ 🔒 nhóm POS, chỉ đường "Cài đặt quán › App khách hàng" (không còn sửa ở App)', !!need && need.khoaBoi === 'pos' && /Cài đặt quán › App khách hàng/.test(need.chiDuong || '') && need.loai === undefined, J(need));
  k('A5 tiêu đề khối home.needs + hien.home.needs vẫn sửa được ở /admin', !!DM['home.needs'] && DM['home.needs'].loai === 'chu' && !!DM['hien.home.needs'] && DM['hien.home.needs'].loai === 'battat');
  const moi = DM['mon.nhan'];
  k('A5 (v52) chữ "Mới" App tự viết BỎ (mon.moi); nhãn món là mục KHOÁ 🔒 POS mon.nhan (tên, màu sửa ở POS)', !DM['mon.moi'] && !!moi && moi.khoaBoi === 'pos' && /Nhãn món/.test(moi.chiDuong || ''), J(moi));
  k('A5 mon.nhan tới được ở /admin: nhóm của nó nằm trong "Chữ của màn này" của Menu, Trang chủ, Trang món (hoặc nhóm mọi màn)', !!moi && ['menu', 'trangchu', 'mon'].every((t) => MN.nhomCuaTrang(t).includes(moi.man)), moi && moi.man);
  k('A7 chữ hết hàng "Đã bán hết": mon.hetHang, mon.nutHet, gio.hetHang (vẫn sửa được ở /admin)', ['mon.hetHang', 'mon.nutHet', 'gio.hetHang'].every((x) => DM[x] && DM[x].loai === 'chu' && DM[x].macDinh === 'Đã bán hết'), ['mon.hetHang', 'mon.nutHet', 'gio.hetHang'].map((x) => DM[x] && DM[x].macDinh).join('|'));
  k('A5 kiemDanhMuc(toàn bộ danh mục) = 0 lỗi', typeof ND.kiemDanhMuc === 'function' && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | ') : '');
  const nc = C.CAN_TU_POS.find((m) => m.ma === 'nhu_cau_ds');
  k('A6 canTuPos: mục nhu_cau_ds (GET /menu) đủ nhu_cau_ds[].id/ten/anh/icon/thu_tu + data[].moi, co:true, moi:true, viec_pos NHU-CAU-1', !!nc && nc.cua === 'GET /menu' && nc.co === true && nc.moi === true && nc.viec_pos === 'NHU-CAU-1'
    && ['nhu_cau_ds[].id', 'nhu_cau_ds[].ten', 'nhu_cau_ds[].anh', 'nhu_cau_ds[].icon', 'nhu_cau_ds[].thu_tu', 'data[].moi'].every((t) => nc.truong.includes(t)), J(nc));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây — bộ kiểm cắt ở 120 giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// Đo thẻ món: mờ, nhãn, độ cao.
function doThe() {
  const sc = scrollY;
  return [...document.querySelectorAll('.prod-card')].filter((c) => c.getClientRects().length).map((c) => {
    const r = c.getBoundingClientRect();
    const go = (s) => c.querySelector(s);
    return {
      ten: go('.prod-name').textContent.trim(), top: Math.round(r.top + sc), cao: r.height, phai: r.right, trai: r.left,
      mo: parseFloat(getComputedStyle(c).opacity), het: go('.stock-out') ? go('.stock-out').textContent.trim() : '',
      moi: [...c.querySelectorAll('.nhan-chip')].some((x) => x.textContent.trim() === 'Mới') ? 'Mới' : '', soMoi: [...c.querySelectorAll('*')].filter((x) => !x.children.length && x.textContent.trim() === 'Mới').length,
      pill: [...c.querySelectorAll('.prod-tags .pill')].map((p) => p.textContent.trim()),
      moiPhai: go('.nhan-chip') ? Math.round(r.right - go('.nhan-chip').getBoundingClientRect().right) : null,
      chipTrenTen: go('.nhan-mon') ? go('.nhan-mon').getBoundingClientRect().bottom <= go('.prod-name').getBoundingClientRect().top + 0.5 : null,
    };
  });
}

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, doi, chup, tranNgang } = await dungMay(pw, k);
  const CA = [];
  const them = (ten, opt, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, opt, async (a) => {
    const thanBody = { success: true, data: opt.S0.menu, ...(opt.S0.ngoai || {}) };
    await a.ctx.route(/\/api\/kh\/menu$/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(thanBody) }));
    await a.ctx.route(/\/anh\/nhucau-[a-z]+\.webp$/, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: fs.readFileSync(path.join(GOC, 'public', new URL(r.request().url()).pathname)) }));
    await a.ctx.route(/\/api\/pos\/nhu-cau\/anh\//, (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG(200, 200, '#7fb3d5') }));
    return f(a);
  })); };
  const RONG = [360, 390, 430, 1280];
  const tenNeed = (t) => t.locator('.need-grid .need .t').allInnerTexts().then((x) => x.map((s) => s.trim()));

  // A1 — Trang chủ + lọc Menu theo nhu cầu của POS
  for (const rong of RONG) {
    them(`nhu-cau-pos-${rong}`, { rong, gio: [], S0: { menu: MENU_NC, ngoai: { nhu_cau_ds: NC_DS } } }, async ({ t }) => {
      await mo(t, '/trangchu');
      await doi(t, async () => (await t.locator('.need-grid .need').count()) === 7);
      const ten = await tenNeed(t);
      k(`A1 [${rong}] Trang chủ: 7 ô nhu cầu đúng thứ tự + tên của POS`, J(ten) === J(NC_DS.map((x) => x.ten)), J(ten));
      const ra = await t.evaluate(() => [...document.querySelectorAll('.need-grid .need')].map((n) => { const em = n.querySelector('.em'), im = em.querySelector('img'), sv = em.querySelector('svg'); const b = em.getBoundingClientRect(); return { img: im ? im.getAttribute('src') : '', imgFit: im ? getComputedStyle(im).objectFit : '', imgOk: im ? im.complete && im.naturalWidth > 0 : false, svg: !!sv, rong: Math.round(b.width), cao: Math.round(b.height) }; }));
      k(`A1 [${rong}] ô có ảnh riêng → <img> ảnh POS tròn 64px (cover, tải được); ô còn lại → biểu tượng SVG (kể cả icon "tea" và icon lạ), không <img>`, ra[2].img.endsWith('/api/pos/nhu-cau/anh/mat-gan.svg') && ra[2].imgOk && !ra[2].svg && ra[2].rong === 64 && ra[2].cao === 64
        && [0, 1, 3, 4, 5, 6].every((i) => ra[i].svg && !ra[i].img && ra[i].rong === 64), J(ra));
      await chup(t, `nhu-cau-trangchu_${rong}`);
      k(`A1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await t.locator('.need', { hasText: 'Dễ thở' }).first().click();
      await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) > 0);
      const mon = (await t.locator('#catGrid .prod-name').allInnerTexts()).map((x) => x.trim());
      k(`A1 [${rong}] bấm ô "Dễ thở" (mã mới nc_…) → Menu lọc đúng món của nhu cầu đó + thanh "Đang lọc theo: Dễ thở"`, J(mon) === '["Trà dễ thở"]' && /Đang lọc theo: Dễ thở/.test(await t.locator('.active-filter-bar').innerText()), J(mon));
      const d = await t.evaluate(doThe);
      k(`A2 [${rong}] thẻ món có nhãn nhu cầu MỚI "Dễ thở"; mã không có trong nhu_cau_ds (khong_co_trong_ds) bỏ qua — không nhãn trống`, d.length === 1 && J(d[0].pill) === '["Dễ thở"]', J(d.map((x) => x.pill)));
      await chup(t, `nhu-cau-menu-loc_${rong}`);
    });
  }
  them('nhu-cau-ten-moi-menu-390', { gio: [], S0: { menu: MENU_NC, ngoai: { nhu_cau_ds: NC_DS } } }, async ({ t }) => {
    await mo(t, '/menu');
    await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) === 7);
    await doi(t, async () => (await t.locator('#catGrid .prod-tags .pill').count()) >= 7);
    const d = await t.evaluate(doThe);
    const p = (ma) => (d.find((x) => x.ten === ma) || { pill: ['?'] }).pill.join();
    k('A2 Menu: nhãn trên thẻ theo tên MỚI của POS (Ngủ sâu giấc, Mát gan, Lạ biểu tượng…), không theo tên cũ', p('Trà ngủ sâu') === 'Ngủ sâu giấc' && p('Trà mát gan') === 'Mát gan' && p('Trà lạ biểu tượng') === 'Lạ biểu tượng' && p('Trà bổ khí') === 'Bổ khí', J(d.map((x) => x.pill)));
    await t.locator('.prod-card', { hasText: 'Trà ngủ sâu' }).first().click();
    await doi(t, async () => (await t.locator('.detail-name').count()) > 0);
    const chip = (await t.locator('.benefit-chip').allInnerTexts()).map((x) => x.trim());
    k('A2 Trang món: chip nhu cầu theo tên mới của POS', J(chip) === '["Ngủ sâu giấc"]', J(chip));
  });
  them('mo-thang-trang-mon-nhu-cau-390', { gio: [], S0: { menu: MENU_NC, ngoai: { nhu_cau_ds: NC_DS } } }, async ({ t }) => {
    await mo(t, '/mon/tra-mat-gan');
    await doi(t, async () => (await t.locator('.detail-name').count()) > 0);
    await doi(t, async () => (await t.locator('.benefit-chip').count()) > 0);
    const chip = (await t.locator('.benefit-chip').allInnerTexts()).map((x) => x.trim());
    k('A2 mở thẳng /mon/… (chưa qua Trang chủ / Menu): chip nhu cầu vẫn có, tên của POS', J(chip) === '["Mát gan"]', J(chip));
  });

  // A3 — rỗng / vắng
  them('nhu-cau-rong-390', { gio: [], S0: { menu: MENU_NC, ngoai: { nhu_cau_ds: [] } } }, async ({ t }) => {
    await mo(t, '/trangchu');
    await doi(t, async () => (await t.locator('.hseg, .hb-one').count()) > 0);
    await t.waitForTimeout(300);
    k('A3 nhu_cau_ds = [] → ẩn cả khối "Chăm sóc theo nhu cầu" (không ô, không tiêu đề, không chú thích)', (await t.locator('.need-grid').count()) === 0 && (await t.locator('h2[data-nd="home.needs"]').count()) === 0 && (await t.locator('.care-disclaimer', { hasText: 'gợi ý theo dịp dùng' }).count()) === 0);
    await mo(t, '/menu');
    await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) === 7);
    k('A3 nhu_cau_ds = [] → thẻ món không có nhãn nhu cầu', (await t.locator('#catGrid .prod-tags .pill').count()) === 0);
  });
  const MENU_CU = [M('C1', 'Trà ngủ cũ', 'tea', 'Trà', 1, { nhu_cau: ['ngu_ngon'] }), M('C2', 'Trà da cũ', 'tea', 'Trà', 1, { nhu_cau: ['dep_da', 'khong_ro'] })];
  them('nhu-cau-vang-390', { gio: [], S0: { menu: MENU_CU } }, async ({ t }) => {
    await mo(t, '/trangchu');
    await doi(t, async () => (await t.locator('.need-grid .need').count()) > 0);
    const ten = await tenNeed(t);
    k('A3 POS cũ (vắng nhu_cau_ds) → dùng nhu cầu cũ: chỉ ô có món (Ngủ ngon, Đẹp da), ảnh có sẵn của App', J(ten) === '["Ngủ ngon","Đẹp da"]' && (await t.locator('.need-grid .need img.need-ph').count()) === 2, J(ten));
    await mo(t, '/menu');
    await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) === 2);
    await doi(t, async () => (await t.locator('#catGrid .prod-tags .pill').count()) >= 2);
    const d = await t.evaluate(doThe);
    k('A3 POS cũ: nhãn nhu cầu trên thẻ vẫn đúng tên cũ', J(d.map((x) => x.pill)) === '[["Ngủ ngon"],["Đẹp da"]]', J(d.map((x) => x.pill)));
  });

  // A4 — nhãn "Mới" + A7 — hết hàng làm mờ
  const MOI = { ma: 'moi', ten: 'Mới', mau: '#2F6B3A', mau_chu: '#FFFFFF' }; // v52: POS tự gắn nhãn "Mới" (món mới, chưa đủ 2 nhãn)
  const KHO = [
    M('M1', 'Trà mới ra', 'tea', 'Trà', 1, { moi: true, nhu_cau: ['ngu_ngon'], nhan: [MOI] }),
    M('M2', 'Trà đang bán', 'tea', 'Trà', 1, { nhu_cau: ['dep_da', 'am_bung'] }),
    M('M3', 'Trà mới mà hết', 'tea', 'Trà', 1, { moi: true, con_hang: false, nhan: [MOI] }),
    M('M4', 'Trà đã hết', 'tea', 'Trà', 1, { con_hang: false }),
    M('M5', 'Tên món rất dài để thử thẻ có nhãn Mới đứng cạnh thẻ không nhãn trong cùng một hàng lưới', 'tea', 'Trà', 1, { moi: true, nhan: [MOI] }),
    M('M6', 'Trà thường', 'tea', 'Trà', 1, { moi: 'true' }),
    M('H1', 'Món hết A', 'het', 'Nhóm Hết Cả Nhóm', 2, { con_hang: false }),
    M('H2', 'Món hết B', 'het', 'Nhóm Hết Cả Nhóm', 2, { con_hang: false, moi: true, nhan: [] }), // moi:true mà POS không gắn nhãn (vd chủ quán ẩn nhãn "Mới") → App KHÔNG vẽ "Mới"
  ];
  for (const rong of RONG) {
    them(`moi-het-hang-${rong}`, { rong, gio: [], S0: { menu: KHO, ngoai: { nhu_cau_ds: NC_DS } } }, async ({ t }) => {
      await mo(t, '/menu');
      await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) === 8);
      await doi(t, async () => (await t.locator('#catGrid .prod-tags .pill').count()) >= 3);
      await t.waitForTimeout(150);
      const d = await t.evaluate(doThe);
      const the = (ten) => d.find((x) => x.ten.startsWith(ten)) || {};
      k(`A7 [${rong}] nhóm toàn món hết hàng VẪN hiện: có ô nhóm + khối + cả 2 thẻ`, (await t.locator('.cat-tiles .ct', { hasText: 'Nhóm Hết Cả Nhóm' }).count()) === 1 && (await t.locator('#catGrid .cat-title', { hasText: 'Nhóm Hết Cả Nhóm' }).count()) === 1 && !!the('Món hết A').ten && !!the('Món hết B').ten);
      k(`A7 [${rong}] món hết hàng (trong nhóm còn bán + nhóm toàn hết): CẢ THẺ mờ (opacity < 1) + nhãn "Đã bán hết"; món còn hàng rõ nét, không nhãn`, ['Trà đã hết', 'Trà mới mà hết', 'Món hết A', 'Món hết B'].every((n) => the(n).mo < 1 && the(n).het === 'Đã bán hết') && ['Trà mới ra', 'Trà đang bán', 'Trà thường'].every((n) => the(n).mo === 1 && the(n).het === ''), J(d.map((x) => [x.ten.slice(0, 10), x.mo, x.het])));
      k(`A7 [${rong}] món hết hàng KHÔNG bị ẩn khỏi nhóm còn bán, giữ thứ tự POS`, J(d.filter((x) => /^Trà/.test(x.ten) || /^Tên món/.test(x.ten)).map((x) => x.ten.slice(0, 12))) === J(['Trà mới ra', 'Trà đang bán', 'Trà mới mà h', 'Trà đã hết', 'Tên món rất ', 'Trà thường']), J(d.map((x) => x.ten.slice(0, 12))));
      k(`A4 [${rong}] (v52) nhãn "Mới" đúng món POS gắn nhãn ma "moi" (kể cả món hết hàng); moi:true mà không nhãn (Món hết B) / "true" chuỗi → KHÔNG "Mới"; mỗi thẻ tối đa MỘT chữ "Mới"`, J(d.filter((x) => x.moi).map((x) => x.ten.slice(0, 12))) === J(['Trà mới ra', 'Trà mới mà h', 'Tên món rất ']) && d.every((x) => x.soMoi <= 1), J(d.filter((x) => x.moi).map((x) => x.ten.slice(0, 12))));
      k(`A4 [${rong}] (v52) chip nhãn nằm TRONG thẻ, ngay trên tên món`, d.filter((x) => x.moi).every((x) => x.moiPhai >= 0 && x.chipTrenTen === true), J(d.filter((x) => x.moi).map((x) => [x.moiPhai, x.chipTrenTen])));
      const hang = {};
      for (const c of d) (hang[c.top] = hang[c.top] || []).push(c);
      const lech = (a) => Math.max(...a) - Math.min(...a);
      k(`A4/A7 [${rong}] thẻ cùng hàng cao bằng nhau (có / không nhãn Mới, hết / còn), nằm trong màn`, Object.values(hang).every((h) => lech(h.map((c) => c.cao)) <= 1) && d.every((c) => c.phai <= (rong === 1280 ? 1281 : rong) + 0.5 && c.trai >= -0.5) && !(await tranNgang(t)), J(Object.values(hang).map((h) => lech(h.map((c) => c.cao)))));
      await chup(t, `moi-het-hang-menu_${rong}`);
      await t.locator('.prod-card', { hasText: 'Trà mới mà hết' }).first().click();
      await doi(t, async () => (await t.locator('.detail-name').count()) > 0);
      const ct = await t.evaluate(() => ({ nhan: document.querySelector('#detail .nhan-mon-ct .nhan-chip')?.textContent.trim() || '', het: document.querySelector('.detail-hero .stock-out')?.textContent.trim() || '', mo: parseFloat(getComputedStyle(document.querySelector('.detail-hero')).opacity), nut: document.querySelector('.detail-addcart span')?.textContent.trim() || '', tranNgang: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }));
      k(`A4/A7 [${rong}] Trang món hết hàng + mới: nhãn "Mới", nhãn "Đã bán hết", ảnh mờ, nút "Đã bán hết" (khoá), không tràn`, ct.nhan === 'Mới' && ct.het === 'Đã bán hết' && ct.mo < 1 && ct.nut === 'Đã bán hết' && !ct.tranNgang, J(ct));
      await chup(t, `moi-het-hang-mon_${rong}`);
    });
  }
  them('trang-chu-ban-chay-moi-het-390', { gio: [], S0: { menu: KHO, ngoai: { nhu_cau_ds: NC_DS } } }, async ({ t }) => {
    await mo(t, '/trangchu');
    await doi(t, async () => (await t.locator('.need-grid .need').count()) > 0);
    await t.locator('.need', { hasText: 'Ngủ sâu giấc' }).first().click();
    await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) > 0);
    const d = await t.evaluate(doThe);
    k('A4 lọc nhu cầu: thẻ "Trà mới ra" có nhãn Mới + nhãn nhu cầu', d.length === 1 && d[0].moi === 'Mới' && J(d[0].pill) === '["Ngủ sâu giấc"]', J(d));
  });

  for (const ca of CA) await ca();
}
