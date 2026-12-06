#!/usr/bin/env node
// THỬ KH-MENU-DEU-1 — Menu luôn cân đối khi quán thêm món / nhóm ở POS (tên dài, món không ảnh, nhóm 1 món, nhóm toàn hết hàng).
// Phần 1: hàm thuần `boNhomHetHang` + đọc nguồn (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 360 · 390 · 430 · 1280 (POS giả của thu_KHMUA1b.js, đè `/menu` + ảnh POS).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHMENUDEU1.js → dòng cuối "n đạt · m hỏng". LUU_ANH_DIR=<thư mục> để lưu ảnh chụp; BANG_DO=1 in bảng đo từng cỡ.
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

// Món POS giả: `ma, ten, nhom (mã), nhom_ten, nhom_thu_tu` + chỗ thêm (anh, con_hang, nhu_cau, gia_hang).
const M = (ma, ten, nhom, nhomTen, thuTu, them = {}) => ({ ma, ten, nhom, nhom_ten: nhomTen, nhom_thu_tu: thuTu, gia: 30000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [], ...them });
const DOC = '/api/pos/products/anh/doc.svg', NGANG = '/api/pos/products/anh/ngang.svg', LOI = '/api/pos/products/anh/loi.svg';
const TEN4 = 'Trà thảo mộc kỷ tử hoa cúc long nhãn táo đỏ hạt sen dưỡng tâm an thần đặc biệt dành cho mùa đông lạnh giá';
const TEN_LIEN = 'Thaomocdacbietkhongdaucachnhieuchudaihonbinhthuongmuadong2026Thuongphamcaocap';
const NHOM_DAI = 'Nhóm sản phẩm đặc biệt dành riêng cho mùa đông và các dịp lễ tết cuối năm';
const NHOM_LIEN = 'Khongdaucachnhomnhomnhomnhomnhomnhomnhomnhomnhomnhomnhom';
const KHO = [
  M('A1', 'Trà Gừng', 'tea', 'Trà', 1, { anh: DOC }),
  M('A2', 'Trà Lục Bảo Đông Y Dưỡng Thể Thượng Hạng', 'tea', 'Trà', 1, { anh: NGANG, nhu_cau: ['ngu_ngon', 'dep_da'], gia_hang: [{ hang_id: 2, gia: 27000 }] }),
  M('A3', TEN4, 'tea', 'Trà', 1, { anh: LOI }),
  M('A4', TEN_LIEN, 'tea', 'Trà', 1, { anh: DOC }),
  M('A5', 'Trà không ảnh', 'tea', 'Trà', 1),
  M('A6', 'Trà hết hàng', 'tea', 'Trà', 1, { anh: NGANG, con_hang: false, nhu_cau: ['bo_khi'] }),
  M('A7', 'Trà Nhài', 'tea', 'Trà', 1, { anh: DOC }),
  M('B1', 'Cà phê Muối', 'coffee', 'Cà phê', 2, { anh: NGANG }),
  M('C1', 'Món hết A', 'het', 'Nhóm Hết Hàng Cả Nhóm', 3, { con_hang: false }),
  M('C2', 'Món hết B', 'het', 'Nhóm Hết Hàng Cả Nhóm', 3, { con_hang: false }),
  M('D1', 'Món còn bán', 'lan', 'Nhóm Lẫn', 4),
  M('D2', 'Món đã hết', 'lan', 'Nhóm Lẫn', 4, { con_hang: false }),
  M('E1', 'Món nhóm tên dài', 'dai', NHOM_DAI, 5, { anh: DOC }),
  M('E2', 'Món nhóm liền chữ', 'lien', NHOM_LIEN, 6),
];
const MUOI_HAI = Array.from({ length: 12 }, (_, i) => M(`N${i}`, `Món số ${i + 1}`, `nhom${i}`, `Nhóm ${i + 1}${i % 3 === 0 ? ' có tên khá dài' : ''}`, i + 1, i % 2 ? { anh: DOC } : {}));

const SVG = (r, c, mau) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r} ${c}" width="${r}" height="${c}"><rect width="${r}" height="${c}" fill="${mau}"/><circle cx="${r / 2}" cy="${c / 2}" r="${Math.min(r, c) / 3}" fill="#fff"/></svg>`;

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn');
  const L = await nap('src/menuLoc.js');
  const mon = (nhom, con) => ({ nhom, nhom_ten: nhom, con_hang: con });

  await thu('A2 boNhomHetHang: nhóm có ≥ 1 món bán giữ NGUYÊN (cả món hết hàng); nhóm toàn hết hàng → bỏ hết món của nhóm', () => {
    const ds = [mon('a', true), mon('a', false), mon('b', false), mon('b', false), mon('c', true), mon('c', null)];
    const ra = L.boNhomHetHang(ds);
    return [typeof L.boNhomHetHang === 'function' && ra.length === 4 && ra.every((m) => m.nhom !== 'b') && ra.includes(ds[1]), JSON.stringify(ra && ra.map && ra.map((m) => m.nhom))];
  });
  await thu('A2 boNhomHetHang: con_hang null / thiếu = còn bán (chỉ === false mới là hết); nhóm một món bán giữ; không món → []', () => [typeof L.boNhomHetHang === 'function' && L.boNhomHetHang([{ nhom: 'x', nhom_ten: 'X' }]).length === 1 && L.boNhomHetHang([mon('x', null)]).length === 1 && L.boNhomHetHang([mon('x', null), mon('y', false)]).length === 1 && L.boNhomHetHang([mon('x', undefined), mon('y', false)]).length === 1 && L.boNhomHetHang([]).length === 0]);
  await thu('K5 boNhomHetHang: CẢ MENU hết hàng (không nhóm nào còn bán) → giữ nguyên hết (khách thấy món "Hết hàng", không bị "Chưa có món nào")', () => {
    const ds = [mon('x', false), mon('y', false), mon('y', false)];
    const ra = typeof L.boNhomHetHang === 'function' ? L.boNhomHetHang(ds) : null;
    return [!!ra && ra.length === 3 && ra.every((m, i) => m === ds[i])];
  });
  await thu('A2 boNhomHetHang: món không nhóm gom theo "Khác" như khoaNhom; không phải mảng → []; giữ thứ tự POS', () => {
    const ds = [{ ma: '1', con_hang: false }, { ma: '2', con_hang: true }, { ma: '3', nhom: 'z', con_hang: false }, { ma: '4', nhom: 'y', con_hang: true }];
    const ra = typeof L.boNhomHetHang === 'function' ? L.boNhomHetHang(ds) : null;
    return [!!ra && ra.map((m) => m.ma).join() === '1,2,4' && L.boNhomHetHang(null).length === 0 && L.boNhomHetHang(undefined).length === 0, ra && JSON.stringify(ra.map((m) => m.ma))];
  });

  const nguon = { menu: docTho('src/pages/Menu.jsx'), mon: docTho('src/components/MonO.jsx'), tc: docTho('src/pages/TrangChu.jsx') };
  k('A2 Menu.jsx lọc nhóm hết hàng MỘT chỗ (boNhomHetHang), trước khi chia ô nhóm / khối', /boNhomHetHang\(/.test(nguon.menu) && (nguon.menu.match(/boNhomHetHang\(/g) || []).length === 1);
  k('A1 Trang chủ (Bán chạy) dùng CHUNG thẻ MonO với Menu — một khuôn', /<MonO\b/.test(nguon.tc) && /<MonO\b/.test(nguon.menu));
  k('A2 CSS cân đối thẻ ở `src/giaoDien/menu_deu.css`, nạp từ Menu.jsx (CSS toàn cục — Trang chủ dùng chung thẻ MonO cũng hưởng; MonO.jsx KHÔNG nạp để bài dựng riêng thu_KHUI5a không vỡ), không ràng riêng #catalog', /giaoDien\/menu_deu\.css/.test(nguon.menu) && !/\.css/.test(nguon.mon) && !/#catalog/.test(docTho('src/giaoDien/menu_deu.css')) && fs.existsSync(path.join(GOC, 'src/giaoDien/menu_deu.css')));
  const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/.*$/gm, '');
  const coChuViet = (s) => /(['"`])[^'"`\n]*[À-ỹ][^'"`\n]*\1/.test(boChuThich(s)); // chuỗi trong code có chữ có dấu tiếng Việt
  k('A4 không viết chữ cứng cho khách ở Menu.jsx / MonO.jsx / hàm boNhomHetHang (không thêm khoá mới: việc chỉ đổi CSS + lọc)', !coChuViet(nguon.menu) && !coChuViet(nguon.mon) && !coChuViet((docTho('src/menuLoc.js').split('export function boNhomHetHang')[1] || '').split('/**')[0]));
  k('A2 App.jsx nạp Menu.jsx TĨNH (không lazy) — CSS menu_deu.css (toàn cục, nạp từ Menu.jsx) luôn có cho Trang chủ', /^import Menu from '\.\/pages\/Menu\.jsx';/m.test(docTho('src/App.jsx')));
  k('K5 Menu.jsx: lọc nhu cầu + Giờ vàng lấy từ menu ĐẦY ĐỦ (cùng số với Trang chủ), chỉ ô nhóm / khối / tìm dùng `ds` đã bỏ nhóm hết hàng', /locTheoNhuCau\(dsDay, nhuCau\)/.test(nguon.menu) && /chonGv && !q \? dsDay : ds/.test(nguon.menu));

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

// Đo trong trang: thẻ món, ô nhóm, tiêu đề nhóm. Trả số liệu thuần để bài so.
function doTrang() {
  const sc = scrollY;
  const khoi = (c) => c.querySelector('.prod-price, .lad');
  const the = [...document.querySelectorAll('#catGrid .prod-card')].map((c) => {
    const r = c.getBoundingClientRect(), ten = c.querySelector('.prod-name'), tr = ten.getBoundingClientRect(), gia = khoi(c), anh = c.querySelector('.prod-img');
    const lh = parseFloat(getComputedStyle(ten).lineHeight) || tr.height;
    const ia = c.querySelector('img.anh-pos');
    return {
      ten: ten.textContent.slice(0, 24), top: Math.round(r.top + sc), cao: r.height, phai: r.right, trai: r.left,
      dong: tr.height / lh, tranTen: ten.scrollWidth - ten.clientWidth, giaTop: gia ? gia.getBoundingClientRect().top + sc : null, giaTrong: !!gia && gia.getBoundingClientRect().bottom <= r.bottom + 0.5,
      anhCao: anh.getBoundingClientRect().height, anhRong: anh.getBoundingClientRect().width, img: !!ia, imgVo: !!ia && !(ia.complete && ia.naturalWidth > 0), imgFit: ia ? getComputedStyle(ia).objectFit : '', tranThe: c.scrollWidth - c.clientWidth,
      coTranh: !!anh.querySelector('svg'), het: !!c.querySelector('.stock-out'),
    };
  });
  const ref = [...document.querySelectorAll('.cat-tiles .ct')].find((e) => /Tất cả/.test(e.textContent));
  const o = [...document.querySelectorAll('.cat-tiles .ct')].map((e) => { const b = e.querySelector('b'), r = e.getBoundingClientRect(); return { ten: b.textContent.slice(0, 20), cao: r.height, phai: r.right, trai: r.left, caoTen: b.getBoundingClientRect().height, tranTen: b.scrollWidth - b.clientWidth }; });
  const tieuDe = [...document.querySelectorAll('#catGrid .cat-title')].map((e) => { const s = e.querySelector('span'); return { ten: e.textContent.slice(0, 20), tran: e.scrollWidth - e.clientWidth, phai: e.getBoundingClientRect().right, caoSo: s ? s.getBoundingClientRect().height : 0 }; });
  return { the, o, caoO: ref ? ref.getBoundingClientRect().height : 0, tieuDe, rongTrang: document.documentElement.clientWidth, tranNgang: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
}

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, doi, chup, tranNgang } = await dungMay(pw, k);
  const CA = [];
  const anhDir = process.env.LUU_ANH_DIR || '';
  const them = (ten, opt, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, opt, async (a) => {
    // POS giả: đè /menu bằng `S0.menu`, và phục vụ ảnh món (dọc / ngang; loi.svg → 404)
    await a.ctx.route(/\/api\/kh\/menu$/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: opt.S0.menu }) }));
    if (opt.gv) await a.ctx.route(/\/api\/kh\/gio-vang$/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, ...opt.gv }) }));
    await a.ctx.route(/\/api\/pos\/products\/anh\//, (r) => {
      const f = new URL(r.request().url()).pathname;
      if (/loi\.svg$/.test(f)) return r.fulfill({ status: 404, contentType: 'application/json', body: '{"error":"Không có ảnh","code":"ANH_KHONG_CO"}' });
      return r.fulfill({ status: 200, contentType: 'image/svg+xml', body: /doc\.svg$/.test(f) ? SVG(200, 600, '#7fb3d5') : SVG(600, 200, '#f5b041') });
    });
    return f(a);
  })); };
  const RONG = [360, 390, 430, 1280];
  const ds = (a) => a.filter(Boolean);

  for (const rong of RONG) {
    them(`kho-${rong}`, { rong, gio: [], S0: { menu: KHO } }, async ({ t }) => {
      await mo(t, '/menu');
      await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) >= 12);
      await doi(t, async () => (await t.evaluate(() => [...document.querySelectorAll('img.anh-pos')].every((i) => i.complete))) === true);
      await t.waitForTimeout(150);
      const d = await t.evaluate(doTrang);
      if (process.env.BANG_DO) console.log(`    [${rong}] ` + JSON.stringify({ the: d.the.length, hang: d.the.map((x) => `${x.top}:${Math.round(x.cao)}/${Math.round(x.giaTop)}/${x.dong.toFixed(1)}`).join(' '), caoO: d.caoO, o: d.o.map((x) => `${x.ten}=${Math.round(x.cao)}`).join(' ') }));
      // gom theo hàng lưới (cùng mép trên)
      const hang = {};
      for (const c of d.the) (hang[c.top] = hang[c.top] || []).push(c);
      const dong = Object.values(hang);
      const lech = (a) => Math.max(...a) - Math.min(...a);
      k(`A1 [${rong}] không tràn ngang trang`, !d.tranNgang && !(await tranNgang(t)));
      k(`A1 [${rong}] mọi thẻ nằm trong màn (không thò ra phải / trái)`, d.the.every((c) => c.phai <= d.rongTrang + 0.5 && c.trai >= -0.5 && c.tranThe <= 1), JSON.stringify(d.the.filter((c) => c.phai > d.rongTrang + 0.5 || c.tranThe > 1).map((c) => [c.ten, Math.round(c.phai), c.tranThe])));
      k(`A1 [${rong}] thẻ cùng hàng cao bằng nhau (lệch ≤ 1px)`, dong.every((h) => lech(h.map((c) => c.cao)) <= 1), JSON.stringify(dong.map((h) => lech(h.map((c) => c.cao)))));
      k(`A1 [${rong}] giá ở cùng độ cao trong một hàng (lệch ≤ 2px: thanh bậc giá của demo có lề trên 7px, giá thường 5px) dù tên 1 / 2 / 4 dòng, có / không nhãn, có / không giá hạng`, dong.every((h) => lech(h.map((c) => c.giaTop)) <= 2.01), JSON.stringify(dong.map((h) => [h.map((c) => c.ten.slice(0, 6)).join('|'), lech(h.map((c) => c.giaTop))])));
      k(`A1 [${rong}] giá nằm trong thẻ (không bị đẩy ra khỏi đáy)`, d.the.every((c) => c.giaTrong));
      k(`A1 [${rong}] tên món ≤ 2 dòng (kể cả tên 4 dòng)`, d.the.every((c) => c.dong <= 2.05), JSON.stringify(d.the.filter((c) => c.dong > 2.05).map((c) => [c.ten, c.dong.toFixed(1)])));
      k(`A1 [${rong}] tên 1 từ rất dài không dấu cách không tràn khỏi thẻ`, d.the.every((c) => c.tranTen <= 1), JSON.stringify(d.the.filter((c) => c.tranTen > 1).map((c) => [c.ten, c.tranTen])));
      k(`A1 [${rong}] ô ảnh cùng kích thước mọi thẻ cùng hàng (ảnh dọc / ngang / không ảnh / ảnh lỗi)`, dong.every((h) => lech(h.map((c) => c.anhCao)) <= 1 && lech(h.map((c) => c.anhRong)) <= 1));
      const tenTheo = (ten) => d.the.find((c) => c.ten.startsWith(ten));
      k(`A1/2 [${rong}] ảnh POS dọc + ngang: có <img> phủ kín, cắt giữa (object-fit cover), không vỡ`, ['Trà Gừng', 'Trà Lục Bảo'].every((n) => tenTheo(n) && tenTheo(n).img && !tenTheo(n).imgVo && tenTheo(n).imgFit === 'cover'));
      k(`A2 [${rong}] món không ảnh → tranh tròn theo nhóm; ảnh lỗi 404 → cũng tranh nhóm (không <img> vỡ, không ô trống)`, tenTheo('Trà không ảnh').coTranh && !tenTheo('Trà không ảnh').img && tenTheo(TEN4.slice(0, 24)).coTranh && !tenTheo(TEN4.slice(0, 24)).img && d.the.every((c) => !c.imgVo));
      k(`A1 [${rong}] ô nhóm: tên ≤ 2 dòng, không tràn khỏi ô, ô không cao hơn ô "Tất cả"`, d.o.every((x) => x.caoTen <= 27 && x.tranTen <= 3 && x.cao <= d.caoO + 1), JSON.stringify(d.o.filter((x) => x.caoTen > 27 || x.tranTen > 1 || x.cao > d.caoO + 1).map((x) => [x.ten, Math.round(x.caoTen), x.tranTen, Math.round(x.cao)])));
      k(`A1 [${rong}] ô nhóm nằm trong màn`, d.o.every((x) => x.phai <= d.rongTrang + 0.5 && x.trai >= -0.5));
      k(`A1 [${rong}] tiêu đề nhóm (tên rất dài / liền chữ) không tràn; "n món" không vỡ dòng`, d.tieuDe.every((x) => x.tran <= 1 && x.phai <= d.rongTrang + 0.5 && x.caoSo <= 20), JSON.stringify(d.tieuDe.filter((x) => x.tran > 1 || x.caoSo > 20).map((x) => [x.ten, x.tran, Math.round(x.caoSo)])));
      const tenO = (await t.locator('.cat-tiles .ct b').allInnerTexts()).map((x) => x.trim());
      const tieu = (await t.locator('#catGrid .cat-title').allInnerTexts()).map((x) => x.replace(/\s*\d+ món.*/s, '').trim());
      k(`A2 [${rong}] nhóm toàn món hết hàng: KHÔNG có ô nhóm, KHÔNG có khối, món của nó không hiện`, !tenO.some((x) => /Hết Hàng Cả Nhóm/.test(x)) && !tieu.some((x) => /Hết Hàng Cả Nhóm/.test(x)) && !d.the.some((c) => /Món hết/.test(c.ten)), `${tenO.join('|')} // ${tieu.join('|')}`);
      k(`K5 [${rong}] nhóm lẫn (còn + hết): vẫn có ô + khối, món hết hàng giữ nhãn "Hết hàng"`, tenO.some((x) => /Nhóm Lẫn/.test(x)) && tieu.some((x) => /Nhóm Lẫn/.test(x)) && tenTheo('Món đã hết') && tenTheo('Món đã hết').het && !tenTheo('Món còn bán').het);
      k(`K5 [${rong}] nhóm 1 món (Cà phê): có ô + khối + thẻ`, tenO.includes('Cà phê') && tieu.includes('Cà phê') && !!tenTheo('Cà phê Muối'));
      k(`K5 [${rong}] nhóm mới theo nhom_thu_tu của POS: Trà → Cà phê → Nhóm Lẫn → nhóm tên dài`, ds([tieu.indexOf('Trà'), tieu.indexOf('Cà phê'), tieu.indexOf('Nhóm Lẫn'), tieu.indexOf(NHOM_DAI)]).every((v, i, a) => v >= 0 && (i === 0 || v > a[i - 1])), tieu.join('|'));
      await chup(t, `kho-menu_${rong}`);
      // chọn nhóm 1 món → còn đúng khối đó, vẫn cân đối
      await t.locator('.cat-tiles .ct', { hasText: 'Cà phê' }).first().click();
      await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) === 1);
      const d1 = await t.evaluate(doTrang);
      k(`K5 [${rong}] chọn nhóm 1 món: một thẻ, không tràn, giá trong thẻ`, d1.the.length === 1 && !d1.tranNgang && d1.the[0].giaTrong && d1.the[0].phai <= d1.rongTrang + 0.5);
      await chup(t, `kho-mot-nhom_${rong}`);
    });
  }

  // K5 — việc ẩn nhóm không được làm mất món ở chỗ KHÁC cùng đọc menu đầy đủ (vòng soát 1): cả menu hết hàng · Giờ vàng · nhu cầu Trang chủ · link nhóm đã ẩn
  const HET_HET = [M('P1', 'Món hết một', 'x', 'Nhóm X', 1, { con_hang: false }), M('P2', 'Món hết hai', 'y', 'Nhóm Y', 2, { con_hang: false })];
  them('cả-menu-hết-hàng', { gio: [], S0: { menu: HET_HET } }, async ({ t }) => {
    await mo(t, '/menu');
    await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) === 2);
    const o = (await t.locator('.cat-tiles .ct b').allInnerTexts()).map((x) => x.trim());
    k('K5 cả menu hết hàng: vẫn hiện 2 món nhãn "Hết hàng" + ô nhóm, KHÔNG "Chưa có món nào"', (await t.locator('#catGrid .stock-out').count()) === 2 && o.includes('Nhóm X') && o.includes('Nhóm Y') && !/Chưa có món nào/.test(await t.locator('#catGrid').innerText()), o.join('|'));
  });
  const GV = { dang_chay: true, bat_dau: '20:00', ket_thuc: '22:00', phan_tram: 20, mon: ['C1'] }; // C1 nằm trong "Nhóm Hết Hàng Cả Nhóm" (ẩn ở Tất cả)
  them('gio-vang-nhóm-ẩn', { gio: [], gv: GV, S0: { menu: KHO } }, async ({ t }) => {
    await mo(t, '/menu/gio-vang');
    await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) > 0);
    const ten = (await t.locator('#catGrid .prod-name').allInnerTexts()).map((x) => x.trim());
    k('K5 Giờ vàng: món Giờ vàng nằm trong nhóm đã ẩn VẪN hiện ở /menu/gio-vang (cùng số với ô Giờ vàng)', (await t.locator('.cat-tiles .ct.gv').count()) === 1 && ten.join('|') === 'Món hết A', ten.join('|'));
  });
  const NHU = [M('T1', 'Trà ngày thường', 'tea', 'Trà', 1), M('H1', 'Món ngủ ngon hết', 'het', 'Nhóm Hết Hàng', 2, { con_hang: false, nhu_cau: ['ngu_ngon'] }), M('H2', 'Món hết nữa', 'het', 'Nhóm Hết Hàng', 2, { con_hang: false })];
  them('nhu-cầu-nhóm-ẩn', { gio: [], S0: { menu: NHU } }, async ({ t }) => {
    await mo(t, '/trangchu');
    await doi(t, async () => (await t.locator('.need', { hasText: 'Ngủ ngon' }).count()) === 1);
    await t.locator('.need', { hasText: 'Ngủ ngon' }).first().click();
    await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) > 0);
    const ten = (await t.locator('#catGrid .prod-name').allInnerTexts()).map((x) => x.trim());
    k('K5 nhu cầu Trang chủ đếm món nhóm đã ẩn → bấm vào Menu vẫn ra món đó (không "Chưa có món phù hợp")', ten.join('|') === 'Món ngủ ngon hết' && !/Chưa có món phù hợp/.test(await t.locator('#catGrid').innerText()), ten.join('|'));
  });
  them('link-nhóm-đã-ẩn', { gio: [], S0: { menu: KHO } }, async ({ t }) => {
    await mo(t, '/menu/het');
    await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) > 0);
    k('K5 mở link nhóm đã ẩn (/menu/het): không lỗi, rơi về "Tất cả" đủ món (như link nhóm không có)', (await t.locator('.cat-tiles .ct.on b').first().innerText()).trim() === 'Tất cả' && (await t.locator('#catGrid .prod-card').count()) >= 10);
  });

  // 12 nhóm: ô nhóm không vỡ dòng thanh ô, không tràn ngang
  for (const rong of RONG) {
    them(`muoi-hai-nhom-${rong}`, { rong, gio: [], S0: { menu: MUOI_HAI } }, async ({ t }) => {
      await mo(t, '/menu');
      await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) === 12);
      await t.waitForTimeout(150);
      const d = await t.evaluate(doTrang);
      k(`A1 [${rong}] 12 nhóm: đủ 12 ô + ô "Tất cả", không tràn ngang`, d.o.length >= 13 && !d.tranNgang && !(await tranNgang(t)), `${d.o.length} ô`);
      k(`A1 [${rong}] 12 nhóm: ô nhóm tên dài ≤ 2 dòng, ô không cao hơn "Tất cả", nằm trong màn`, d.o.every((x) => x.caoTen <= 27 && x.tranTen <= 3 && x.cao <= d.caoO + 1 && x.phai <= d.rongTrang + 0.5), JSON.stringify(d.o.filter((x) => x.caoTen > 27 || x.tranTen > 1 || x.cao > d.caoO + 1).map((x) => [x.ten, Math.round(x.caoTen), Math.round(x.cao)])));
      await chup(t, `muoi-hai-nhom_${rong}`);
    });
  }

  for (const ca of CA) await ca();
  void anhDir;
}
