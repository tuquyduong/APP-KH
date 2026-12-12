#!/usr/bin/env node
// THỬ KH-GD-1 — thẻ mời Trang chủ, ô khoá, thẻ hội viên ở Menu (3a), chữ hạng khắc chìm, nhập lại mật khẩu (4a), cỡ chữ ô nhập (5a).
// Phần 1: hàm thuần + đọc nguồn / CSS + danh mục (chạy ở mọi nơi, kể cả KHONG_TRINH_DUYET=1) · Phần 2: App thật trong Chromium 360 · 390 · 430
// (POS giả của thu_KHMUA1b.js + cửa đăng nhập / mật khẩu giả ở đây). Không có Playwright / KHONG_TRINH_DUYET=1 → phần 2 BỎ QUA (không tính ca).
// Chạy: node cong_cu/thu_KHGD1.js → dòng cuối "n đạt · m hỏng".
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
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/.*$/gm, '');
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };
const J = (x) => JSON.stringify(x);
const SDT = '0909123456', MK = 'traSen2026', MK_CU = 'cu123456';

// Hạng bán được (mọi hạng có giảm + có gói): Vàng (1 + 3 tháng), Kim Cương (chỉ gói 6 tháng), hạng khác → thẻ hồng.
const HANG = [
  { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, chi_cap: false, goi: [{ so_thang: 1, gia: 100000 }, { so_thang: 3, gia: 295000 }], thu_bac: 2, gia_the: 100000, thu_tu: 1, quyen_loi: [] },
  { id: 3, ten: 'Kim Cương', phan_tram: 15, phan_tram_nhom_dac_biet: 8, chi_cap: false, goi: [{ so_thang: 6, gia: 600000 }], thu_bac: 3, gia_the: 600000, thu_tu: 2, quyen_loi: [] },
  { id: 4, ten: 'Hạng Ruồi', phan_tram: 3, phan_tram_nhom_dac_biet: 0, chi_cap: false, goi: [{ so_thang: 1, gia: 50000 }], thu_bac: 4, gia_the: 50000, thu_tu: 3, quyen_loi: [] },
];

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, CSS, danh mục');
  const LD = await nap('src/luongDangNhap.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');

  // ── D1 soMatKhau ──
  await thu('D1 soMatKhau: ô 2 rỗng → trong', () => [typeof LD.soMatKhau === 'function' && LD.soMatKhau('abcdef', '') === 'trong' && LD.soMatKhau('', '') === 'trong' && LD.soMatKhau('abcdef', '', true) === 'trong']);
  await thu('D1 soMatKhau: bằng nhau và ô 1 khác rỗng → khop', () => [LD.soMatKhau('abcdef', 'abcdef') === 'khop' && LD.soMatKhau('abcdef', 'abcdef', true) === 'khop']);
  await thu('D1 soMatKhau: khác nhau, ô 2 đủ dài (≥ ô 1) → sai', () => [LD.soMatKhau('abcdef', 'abcdeg') === 'sai' && LD.soMatKhau('abcdef', 'abcdefg') === 'sai']);
  await thu('D1 soMatKhau: khách mới gõ dở (ô 2 ngắn hơn, còn tiêu điểm) → KHÔNG sai', () => [LD.soMatKhau('abcdef', 'abc') !== 'sai' && LD.soMatKhau('abcdef', 'abc') === 'trong' && LD.soMatKhau('abcdef', 'abc', false) === 'trong']);
  await thu('D1 soMatKhau: ô 2 đã rời tiêu điểm mà khác → sai (kể cả ngắn hơn)', () => [LD.soMatKhau('abcdef', 'abc', true) === 'sai']);
  await thu('D1 soMatKhau: ô 1 rỗng mà ô 2 có chữ → sai (không khớp); hai ô rỗng → trong', () => [LD.soMatKhau('', 'x') === 'sai' && LD.soMatKhau('', '', true) === 'trong']);

  // ── nguồn / CSS ──
  const css = docTho('src/giaoDien/giaoDien.css'), chuHang = docTho('src/giaoDien/chu_hang.css'), mau = docTho('viec/KH-GD-1/mau_chu_hang.css');
  const tv = docTho('src/components/TheHoiVien.jsx');
  k('A1 .the-moi .card-bottom xếp cột (column, stretch)', /\.the-moi \.card-bottom\{[^}]*flex-direction:\s*column[^}]*align-items:\s*stretch/.test(css.replace(/\s+/g, ' ').replace(/ ?([{};:]) ?/g, '$1')));
  k('A2 .khoa-nhan nằm đáy ô (bottom:12px, top:auto)', /\.khoa-nhan\{[^}]*top:\s*auto[^}]*\}/.test(css.replace(/\s+/g, ' ')) && /bottom:\s*12px/.test(css));
  k('A2 .khoa-ben-trong NHOÈ: opacity .45 + blur(2.5px)', /\.khoa-tien-ich \.khoa-ben-trong\{[^}]*opacity:\s*\.45[^}]*blur\(2\.5px\)/.test(css.replace(/\s+/g, ' ')));
  k('C1 chu_hang.css = chép NGUYÊN viec/KH-GD-1/mau_chu_hang.css', chuHang.length > 500 && chuHang === mau);
  const iThv = tv.indexOf("the_hoi_vien.css'"), iCh = tv.indexOf("chu_hang.css'");
  k('C1 TheHoiVien.jsx nhập chu_hang.css NGAY SAU the_hoi_vien.css', iThv >= 0 && iCh > iThv && !/the_hoi_vien\.css[\s\S]*\n[^\n]*import[^\n]*\n[^\n]*chu_hang/.test(tv.slice(iThv - 5, iCh)), `${iThv} ${iCh}`);
  k('C1 the_hoi_vien.css KHÔNG bị sửa (không có "background-clip:text" của chữ vàng chìm)', !/thv-chu/.test(docTho('src/giaoDien/the_hoi_vien.css')));
  k('E1 quy tắc 16px chung có trong giaoDien.css (input / textarea / select)', /font-size:\s*16px/.test(css) && /textarea/.test(css) && /select/.test(css) && /:is\(#root,\s*body\)/.test(css));
  k('E2 .pf-row label 13px, .pf-row small 12px (line-height 1.45)', /\.pf-row label\{[^}]*font-size:\s*13px/.test(css) && /\.pf-row small\{[^}]*font-size:\s*12px[^}]*line-height:\s*1\.45/.test(css));
  const dangNhap = boCT(docTho('src/pages/DangNhap.jsx')), matKhauPin = boCT(docTho('src/pages/MatKhauPin.jsx')), menu = boCT(docTho('src/pages/Menu.jsx'));
  k('D3 DangNhap.jsx: datMatKhau(mkMoi) — MỘT đối số, không gửi ô nhập lại', /datMatKhau\(mkMoi\)/.test(dangNhap) && !/datMatKhau\([^)]*(lai|Lai)/.test(dangNhap));
  k('D3 MatKhauPin.jsx: datMatKhau(moi, …) không mang ô nhập lại', /datMatKhau\(moi, hienCu \? cu : undefined\)/.test(matKhauPin) && !/datMatKhau\([^)]*(lai|Lai)/.test(matKhauPin));
  k('D2 DangNhap.jsx: nút Lưu của bước tạo chỉ mở khi hai ô khớp — disabled={dang || !khop}', /disabled=\{dang \|\| !khop\}/.test(dangNhap));
  k('D2 MatKhauPin.jsx: nút đổi / đặt mật khẩu chỉ mở khi khớp — disabled={v.dang || !khop || (hienCu && !cu)}', /disabled=\{v\.dang \|\| !khop \|\| \(hienCu && !cu\)\}/.test(matKhauPin));
  k('4a nút "Hiện" không đoạt tiêu điểm của ô khi chạm (onMouseDown preventDefault — iOS Safari không cho nút nhận tiêu điểm khi chạm nên relatedTarget rỗng)', /className="mk-hien" onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/.test(dangNhap));
  k('B3 khoá khoá-POS menu.the.pos còn chỗ dùng ở thẻ bán (giá gói của POS → /admin hiện 🔒)', /ndDau\('menu\.the\.pos'\)/.test(boCT(tv)));
  k('B2 Menu.jsx: không còn TheHoiVien thẻ pc-mini; dùng TheHoiVienChung co="lon" + ban', !/import TheHoiVien from/.test(menu) && /TheHoiVienChung/.test(menu) && /ban=\{/.test(menu));
  k('B1 TheHoiVien.jsx: không còn pc-mini; có role="button" + tabIndex cho thẻ bán', !/pc-mini/.test(boCT(tv)) && /role: 'button'/.test(boCT(tv)) && /tabIndex: 0/.test(boCT(tv)));
  k('B1 giá thẻ lấy từ giaCot (giaHang.js) — không tính mới', /giaCot\(/.test(menu) && !/Math\.min|\.reduce\(/.test(menu));
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
  const can = ['mk.lai', 'mk.lech', 'mk.khop', 'menu.the.nhanGia', 'menu.the.gia', 'menu.the.xem', 'menu.the.aria'];
  const thieu = can.filter((x) => !DM[x] || DM[x].khoaBoi);
  k('B3/D4 danh mục có mục SỬA ĐƯỢC cho mọi chữ mới (Nhập lại / lệch / khớp / Giá thẻ / Từ {gia} / Xem chi tiết / câu đọc)', thieu.length === 0, thieu.join(', '));
  k('B3 khoá cũ menu.the.tu đã gỡ khỏi danh mục', !DM['menu.the.tu']);
  k('D4/B3 chữ mới đúng nghĩa: "Nhập lại mật khẩu", "Hai mật khẩu chưa giống nhau", "Đã khớp", "Giá thẻ", "Xem chi tiết ›"',
    !!DM['mk.lai'] && DM['mk.lai'].macDinh === 'Nhập lại mật khẩu' && DM['mk.lech'] && DM['mk.lech'].macDinh === 'Hai mật khẩu chưa giống nhau' && DM['mk.khop'] && DM['mk.khop'].macDinh === 'Đã khớp'
    && DM['menu.the.nhanGia'] && DM['menu.the.nhanGia'].macDinh === 'Giá thẻ' && DM['menu.the.xem'] && DM['menu.the.xem'].macDinh === 'Xem chi tiết ›');
  k('B1 thẻ bán không giảm (phan_tram thiếu / 0): câu đọc dùng khoá menu.the.ariaKhongGiam — không có "giảm", không "undefined"',
    !!DM['menu.the.ariaKhongGiam'] && !DM['menu.the.ariaKhongGiam'].khoaBoi && ND.nd('menu.the.ariaKhongGiam', { hang: 'Ruồi', gia: '50.000đ', donVi: '/ tháng' }) === 'Thẻ Ruồi, từ 50.000đ / tháng, xem chi tiết'
    && /coGiam \? 'menu\.the\.aria' : 'menu\.the\.ariaKhongGiam'/.test(tv) && /const coGiam = so\(hang && hang\.phan_tram\) && hang\.phan_tram > 0/.test(tv));
  k('kiemDanhMuc sạch', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));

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

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, doiChu, tranNgang, chup } = await dungMay(pw, k);
  const CA = [];
  // CSS của tệp do component nhập (không nằm trong main.jsx nên máy giả của thu_KHMUA1b chưa nạp): nạp thêm theo ĐÚNG thứ tự thật — chu_hang.css sau the_hoi_vien.css.
  const cssThem = (() => {
    const trongMain = new Set([...docTho('src/main.jsx').matchAll(/giaoDien\/([\w]+\.css)/g)].map((m) => m[1]));
    const ds = fs.readdirSync(path.join(GOC, 'src/giaoDien')).filter((f) => /\.css$/.test(f) && !trongMain.has(f) && !/^demo|^giaoDien\.css$/.test(f) && f !== 'chu_hang.css').sort();
    return [...ds, 'chu_hang.css'].filter((f) => fs.existsSync(path.join(GOC, 'src/giaoDien', f))).map((f) => docTho('src/giaoDien/' + f)).join('\n');
  })();
  // Đường dẫn khi chạy trên gốc chưa có chu_hang.css: bỏ qua im lặng (ca C sẽ đỏ vì không có chữ khắc chìm).
  const giaPos = async (ctx, S) => {
    await ctx.route(/\/api\/kh\//, async (r) => {
      const req = r.request(), duong = new URL(req.url()).pathname.slice('/api/kh'.length), pt = req.method();
      let than = null; try { than = JSON.parse(req.postData() || 'null'); } catch { /* không thân */ }
      const json = (st, o) => r.fulfill({ status: st, contentType: 'application/json', body: J(o) }).catch(() => {});
      if (duong === '/hang') return json(200, { success: true, data: HANG });
      if (duong === '/dang-nhap/xin-ma') return json(200, { success: true, lay_ma_tai_quay: false });
      if (duong === '/dang-nhap/xac-minh' && S.moi && !(than && than.ten)) return json(400, { error: 'Cần tên', code: 'CAN_TEN' });
      if (duong === '/dang-nhap/xac-minh') return json(200, { success: true, token: 'tok-A', khach: { sdt: SDT, ten: 'Linh', xung_ho: 'chi', hang: null, co_mat_khau: false } });
      if (duong === '/toi' && pt === 'GET') return json(200, { success: true, khach: { sdt: SDT, ten: 'Linh', xung_ho: 'chi', dia_chi: null, ngay_sinh: null, qr: 'QR', hang: S.hang || null, so_du_vi: 0, co_mat_khau: !!S.coMk, co_pin: true } });
      if (duong === '/mat-khau' && pt === 'PUT') { S.put.push(than); return json(200, { success: true, token: 'tok-A' }); }
      return r.fallback();
    });
  };
  const them = (ten, opt, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, { gio: [], ...opt }, async (a) => { const S = { put: [], coMk: false, ...a.S }; await giaPos(a.ctx, S); return f({ ...a, S }); })); };
  const nap_css = (t) => t.addStyleTag({ content: cssThem });
  const url = (t) => { const u = new URL(t.url()); return u.pathname + u.search; };
  const dem = (t, sel) => t.locator(sel).count();
  const mauBien = (t, ten) => t.evaluate((v) => { const e = document.createElement('i'); e.style.color = `var(${v})`; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; }, ten);
  const kho = (t) => t.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  // Mọi ô nhập NHÌN THẤY (trừ checkbox / radio / range / file / hidden / ô mã .otp-in 26px) có cỡ chữ < 16px → danh sách ô vi phạm.
  const oNho = (t) => t.evaluate(() => [...document.querySelectorAll('input, textarea, select')].filter((e) => {
    const r = e.getBoundingClientRect(), ty = (e.getAttribute('type') || '').toLowerCase();
    return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden' && !['checkbox', 'radio', 'range', 'file', 'hidden'].includes(ty) && !e.classList.contains('otp-in') && !e.classList.contains('mk-an');
  }).map((e) => ({ s: `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.className ? '.' + String(e.className).split(' ')[0] : ''}`, px: parseFloat(getComputedStyle(e).fontSize) })).filter((x) => x.px < 16));
  const taoMk = async (t) => { // máy mới → mã → bước "Tạo mật khẩu"
    await mo(t, '/dangnhap');
    await t.waitForSelector('#login #sdt'); await t.fill('#login #sdt', SDT);
    await t.getByText('Nhận mã qua Zalo', { exact: true }).first().click();
    await t.waitForSelector('#login #ma'); await t.fill('#login #ma', '123456');
    await t.locator('#login .checkout-btn', { hasText: 'Xác nhận' }).click();
    await t.waitForSelector('#login #mat-khau-moi');
  };

  for (const rong of [360, 390, 430]) {
    // ── A: Trang chủ chưa đăng nhập ──
    them(`trang-chu-${rong}`, { rong, dn: false }, async ({ t }) => {
      await mo(t, '/trangchu'); await nap_css(t);
      await doi(t, async () => (await dem(t, '.the-moi')) === 1 && (await dem(t, '.khoa-tien-ich')) >= 1);
      const the = await t.locator('.the-moi').evaluate((e) => {
        const cs = getComputedStyle(e), r = e.getBoundingClientRect(), phu = e.querySelector('.phu'), nut = e.querySelector('.nut'), br = e.querySelector('.brand'), cb = e.querySelector('.card-bottom');
        const trong = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), p = phu.getBoundingClientRect(), n = nut.getBoundingClientRect(), lh = parseFloat(getComputedStyle(phu).lineHeight) || parseFloat(getComputedStyle(phu).fontSize) * 1.45;
        return { cot: getComputedStyle(cb).flexDirection, giaiPhu: p.width / trong, dongPhu: Math.round(p.height / lh), nutRong: n.width / trong, nutCao: n.height, phuPx: getComputedStyle(phu).fontSize, lh: getComputedStyle(phu).lineHeight, brandPx: getComputedStyle(br).fontSize, balance: getComputedStyle(br).textWrap, cao: r.height };
      });
      const ke = await t.locator('.khoa-tien-ich').first().evaluate((e) => e.getBoundingClientRect().height);
      k(`A1 [${rong}] thẻ mời xếp DỌC (tên, lời mời, nút)`, the.cot === 'column', J(the));
      k(`A1 [${rong}] hộp .phu ≥ 80% bề ngang trong của thẻ (không còn một chữ một dòng); lời mời ≤ 3 dòng; 12px, line-height 1.45`, the.giaiPhu >= 0.8 && the.dongPhu <= 3 && the.phuPx === '12px' && Math.abs(parseFloat(the.lh) - 17.4) < 0.2, J(the));
      k(`A1 [${rong}] nút "Đăng nhập" rộng hết thẻ (≥ 95%) và cao ≥ 44px; .brand 12.5px + text-wrap balance`, the.nutRong >= 0.95 && the.nutCao >= 44 && the.brandPx === '12.5px' && the.balance === 'balance', J(the));
      k(`A1 [${rong}] thẻ mời không cao hơn ô Kế hoạch quá 40px`, the.cao <= ke + 40, `thẻ ${the.cao} · ô ${ke}`);
      const o = await t.locator('.khoa-tien-ich').first().evaluate((e) => {
        const b = e.querySelector('.khoa-ben-trong'), n = e.querySelector('.khoa-nhan'), r = e.getBoundingClientRect(), nr = n.getBoundingClientRect(), cs = getComputedStyle(b), ns = getComputedStyle(n);
        return { op: cs.opacity, fl: cs.filter, giuaY: (nr.top + nr.height / 2 - r.top) / r.height, day: r.bottom - nr.bottom, giuaX: Math.abs((nr.left + nr.width / 2) - (r.left + r.width / 2)), px: ns.fontSize, pd: ns.padding };
      });
      k(`A2 [${rong}] nội dung ô khoá NHOÈ (opacity .45, blur 2.5px)`, o.op === '0.45' && /blur\(2\.5px\)/.test(o.fl), J(o));
      k(`A2 [${rong}] nhãn ở ĐÁY ô (nửa dưới, cách đáy ~12px), giữa ngang, 11.5px, padding 7px 12px`, o.giuaY > 0.5 && Math.abs(o.day - 12) <= 1.5 && o.giuaX <= 1.5 && o.px === '11.5px' && o.pd === '7px 12px', J(o));
      await chup(t, `gd1-trang-chu_${rong}`);
      await t.locator('.khoa-tien-ich').first().click();
      k(`A2 [${rong}] chạm cả ô khoá vẫn mở đăng nhập (/dangnhap?tiep=…)`, await doi(t, async () => /^\/dangnhap/.test(url(t))), url(t));
      k(`[${rong}] Trang chủ không tràn ngang`, !(await tranNgang(t)));
    });

    // ── B + C: Menu › Thẻ thành viên ──
    them(`menu-the-${rong}`, { rong, dn: false }, async ({ t }) => {
      await mo(t, '/menu/the-thanh-vien'); await nap_css(t);
      await doi(t, async () => (await dem(t, '#catGrid .thv')) === 3);
      k(`B2 [${rong}] nhóm Thẻ thành viên: 3 thẻ lớn .thv, KHÔNG còn thẻ pc-mini`, (await dem(t, '#catGrid .thv')) === 3 && (await dem(t, '#catGrid .pc-mini')) === 0 && (await dem(t, '#catGrid .thv.mini')) === 0);
      const luoi = await t.locator('#catGrid .thv').first().evaluate((e) => { const g = e.parentElement; return { cot: getComputedStyle(g).gridTemplateColumns.split(' ').length, gap: getComputedStyle(g).rowGap, rongThe: e.getBoundingClientRect().width, rongLuoi: g.getBoundingClientRect().width }; });
      k(`B2 [${rong}] MỘT cột, gap 14px, thẻ phủ hết bề ngang lưới`, luoi.cot === 1 && luoi.gap === '14px' && Math.abs(luoi.rongThe - luoi.rongLuoi) < 1.5, J(luoi));
      const vang = t.locator('#catGrid .thv.vang'), kc = t.locator('#catGrid .thv.kc'), hong = t.locator('#catGrid .thv.hong');
      const tx = async (l) => (await l.innerText()).replace(/\s+/g, ' ');
      k(`B1 [${rong}] thẻ Vàng: tên to + "−10%" + "Giá thẻ" + "Từ 100.000đ / tháng" + "Xem chi tiết ›"`, /Vàng/.test(await tx(vang)) && /−10%/.test(await tx(vang)) && /giá thẻ/i.test(await tx(vang)) && /Từ 100\.000đ \/ tháng/.test(await tx(vang)) && /Xem chi tiết ›/.test(await tx(vang)), await tx(vang));
      k(`B1 [${rong}] Kim Cương: "Từ 600.000đ / 6 tháng" (gói rẻ nhất từ giaCot); hạng thử → thẻ hồng`, /Từ 600\.000đ \/ 6 tháng/.test(await tx(kc)) && /Từ 50\.000đ \/ tháng/.test(await tx(hong)), `${await tx(kc)} | ${await tx(hong)}`);
      const tt = await vang.evaluate((e) => ({ role: e.getAttribute('role'), ti: e.getAttribute('tabindex'), aria: e.getAttribute('aria-label') }));
      k(`B1 [${rong}] thẻ bán là NÚT: role="button", tabindex 0, aria-label đọc hạng, giảm, giá, xem chi tiết`, tt.role === 'button' && tt.ti === '0' && /^Thẻ Vàng, giảm 10%, từ 100\.000đ \/ tháng, xem chi tiết$/.test(tt.aria || ''), J(tt));
      const chan = await vang.locator('.thv-chan').evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && [...e.querySelectorAll('b')].every((b) => b.scrollWidth <= b.clientWidth + 1));
      k(`B1 [${rong}] dòng chân thẻ không tràn (Từ… / Xem chi tiết ›)`, chan);
      // 🔒 menu.the.pos: bút của Chế độ sửa đặt ở (phải − 12, trên − 10) của từng phần tử [data-nd] (CheDoSua.jsx quetBut) — bút 🔒 KHÔNG được chồng bút ✎ khác trong thẻ
      const but = await vang.evaluate((e) => {
        const p = document.querySelector('.phone').getBoundingClientRect(), ra = [];
        for (const el of [e, ...e.querySelectorAll('[data-nd]')]) { if (!el.dataset.nd) continue; const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue; ra.push({ k: el.dataset.nd, khoa: el.dataset.ndKhoa || '', x: r.right - p.left - 12, y: Math.max(r.top - p.top - 10, 0) }); }
        const khoa = ra.filter((b) => b.k === 'menu.the.pos');
        return { co: khoa.length > 0 && khoa.every((b) => b.khoa === 'pos'), gan: khoa.flatMap((q) => ra.filter((b) => b !== q && Math.abs(b.x - q.x) < 20 && Math.abs(b.y - q.y) < 20).map((b) => b.k)) };
      });
      k(`B3 [${rong}] bút 🔒 menu.the.pos có mặt (data-nd-khoa=pos) và KHÔNG chồng bút ✎ nào khác trong thẻ (cách ≥ 20px)`, but.co && but.gan.length === 0, J(but));
      // C — chữ khắc chìm
      const ten = (l) => l.locator('.thv-ten span').evaluate((e) => { const c = getComputedStyle(e); return { mau: c.color, clip: c.webkitBackgroundClip || c.backgroundClip, anim: c.animationName }; });
      const tv = await ten(vang), tk = await ten(kc), th = await ten(hong);
      k(`C1 [${rong}] thẻ Vàng: chữ tên hạng trong suốt + background-clip:text + vệt sáng lướt (animation)`, tv.mau === 'rgba(0, 0, 0, 0)' && /^text(, text)*$/.test(tv.clip) && tv.anim === 'thv-chu', J(tv));
      k(`C1 [${rong}] thẻ Kim Cương: cùng kiểu khắc chìm`, tk.mau === 'rgba(0, 0, 0, 0)' && /^text(, text)*$/.test(tk.clip) && tk.anim === 'thv-chu', J(tk));
      k(`C2 [${rong}] thẻ hồng (hạng khác) KHÔNG đổi: chữ không trong suốt, không clip, không animation`, th.mau !== 'rgba(0, 0, 0, 0)' && !/text/.test(th.clip) && th.anim === 'none', J(th));
      await chup(t, `gd1-menu-the_${rong}`);
      await t.emulateMedia({ reducedMotion: 'reduce' });
      const tv2 = await ten(vang), tk2 = await ten(kc);
      k(`C2 [${rong}] "giảm chuyển động" → chữ đứng yên (animation none) mà vẫn khắc chìm`, tv2.anim === 'none' && tk2.anim === 'none' && /^text(, text)*$/.test(tv2.clip) && tk2.mau === 'rgba(0, 0, 0, 0)', J([tv2, tk2]));
      await t.emulateMedia({ reducedMotion: 'no-preference' });
      // chạm / bàn phím → màn Hạng thành viên của đúng hạng
      await vang.click();
      k(`B1 [${rong}] chạm thẻ Vàng → /uudai/hang?h=2`, await doi(t, async () => url(t) === '/uudai/hang?h=2'), url(t));
      await t.goBack();
      await doi(t, async () => (await dem(t, '#catGrid .thv')) === 3 && /menu/.test(url(t)));
      await kc.focus(); await t.keyboard.press('Enter');
      k(`B1 [${rong}] bàn phím Enter trên thẻ Kim Cương → /uudai/hang?h=3`, await doi(t, async () => url(t) === '/uudai/hang?h=3'), url(t));
      await t.goBack();
      await doi(t, async () => (await dem(t, '#catGrid .thv')) === 3 && /menu/.test(url(t)));
      await hong.focus(); await t.keyboard.press('Space');
      k(`B1 [${rong}] bàn phím Space trên thẻ hồng → /uudai/hang?h=4`, await doi(t, async () => url(t) === '/uudai/hang?h=4'), url(t));
      k(`[${rong}] không tràn ngang`, !(await tranNgang(t)));
    });

    // ── D: Tạo mật khẩu (Đăng nhập) ──
    them(`tao-mk-${rong}`, { rong, dn: false }, async ({ t, S }) => {
      await taoMk(t);
      if (rong === 360) { const bad = await oNho(t); k('E3 [360] Tạo mật khẩu (hai ô): mọi ô nhập nhìn thấy ≥ 16px', bad.length === 0 && (await t.locator('input:visible').count()) >= 2, J(bad)); }
      k(`D2 [${rong}] bước Tạo mật khẩu có hai ô: "Mật khẩu" + "Nhập lại mật khẩu", cùng new-password, mỗi ô nút Hiện riêng`, (await dem(t, '#login #mat-khau-lai')) === 1 && (await t.locator('#login #mat-khau-lai').getAttribute('autocomplete')) === 'new-password' && /Nhập lại mật khẩu/.test(await chu(t, '#login form')) && (await dem(t, '#login .mk-hien')) === 2, await chu(t, '#login form'));
      const nut = t.locator('#login .checkout-btn', { hasText: 'Lưu mật khẩu & vào App' });
      const khoa = async () => (await nut.isDisabled());
      await t.fill('#login #mat-khau-moi', MK);
      k(`D2 [${rong}] ô 2 còn rỗng → chưa báo gì, nút Lưu KHOÁ`, (await dem(t, '#login .mk-lech, #login .mk-khop')) === 0 && await khoa());
      await t.fill('#login #mat-khau-lai', 'traSen');
      k(`D1 [${rong}] gõ dở (ngắn hơn, còn tiêu điểm) → KHÔNG báo đỏ, nút khoá`, (await dem(t, '#login .mk-lech')) === 0 && await khoa());
      await t.fill('#login #mat-khau-lai', 'traSen2027');
      const lech = t.locator('#login .mk-lech');
      k(`D2 [${rong}] đủ dài mà khác → chữ --pink-dark + biểu tượng cảnh báo + "Hai mật khẩu chưa giống nhau"; nút khoá`, (await dem(t, '#login .mk-lech')) === 1 && /Hai mật khẩu chưa giống nhau/.test(await lech.innerText()) && (await dem(t, '#login .mk-lech svg')) === 1 && (await lech.evaluate((e) => getComputedStyle(e).color)) === (await mauBien(t, '--pink-dark')) && await khoa(), await lech.innerText().catch(() => ''));
      await chup(t, `gd1-mk-sai_${rong}`);
      await t.fill('#login #mat-khau-lai', 'tra'); await t.locator('#login #mat-khau-lai').blur();
      k(`D1 [${rong}] ngắn hơn nhưng đã RỜI ô → báo lệch`, await doi(t, async () => (await dem(t, '#login .mk-lech')) === 1));
      await t.fill('#login #mat-khau-lai', MK);
      const khop = t.locator('#login .mk-khop');
      k(`D2 [${rong}] khớp → chữ --mint-dark + biểu tượng ✓ + "Đã khớp"; nút Lưu MỞ`, (await dem(t, '#login .mk-khop')) === 1 && /Đã khớp/.test(await khop.innerText()) && (await dem(t, '#login .mk-khop svg')) === 1 && (await khop.evaluate((e) => getComputedStyle(e).color)) === (await mauBien(t, '--mint-dark')) && !(await khoa()) && (await dem(t, '#login .mk-lech')) === 0);
      await chup(t, `gd1-mk-khop_${rong}`);
      await t.fill('#login #mat-khau-moi', MK + '9');
      k(`D2 [${rong}] sửa ô 1 sau khi khớp → hết khớp, nút khoá lại`, (await dem(t, '#login .mk-khop')) === 0 && await khoa());
      await t.fill('#login #mat-khau-moi', MK);
      k(`[${rong}] không tràn ngang`, !(await tranNgang(t)));
      // Enter ở ô 1 → xuống ô 2, KHÔNG gửi
      await t.locator('#login #mat-khau-moi').focus(); await t.keyboard.press('Enter');
      k(`D2 [${rong}] Enter ở ô 1 → chuyển xuống ô 2, chưa gửi PUT`, (await t.evaluate(() => document.activeElement && document.activeElement.id)) === 'mat-khau-lai' && S.put.length === 0);
      await t.fill('#login #mat-khau-lai', 'sai-sai-sai'); await t.keyboard.press('Enter');
      await t.waitForTimeout(250);
      k(`D2 [${rong}] Enter ở ô 2 khi CHƯA khớp → không lưu`, S.put.length === 0);
      await t.fill('#login #mat-khau-lai', MK); await t.keyboard.press('Enter');
      k(`D3 [${rong}] Enter ở ô 2 khi khớp → lưu: PUT /mat-khau thân CHỈ { mat_khau_moi } (không ô nhập lại)`, await doi(t, async () => S.put.length === 1) && J(S.put[0]) === J({ mat_khau_moi: MK }), J(S.put));
      k(`D3 [${rong}] không lưu mật khẩu ở localStorage / sessionStorage`, !(await kho(t)).includes(MK));
    });
  }

  // ── D: Đổi mật khẩu (Tài khoản › Mật khẩu & mã PIN) ──
  them('doi-mk-390', { rong: 390, S0: {} }, async ({ t, S }) => {
    S.coMk = true;
    await mo(t, '/taikhoan/matkhau');
    await t.waitForSelector('#matkhau #mk-cu');
    await chup(t, 'gd1-doi-mk-ban-dau_390');
    k('D2 Đổi mật khẩu: ba ô — hiện tại, mới, NHẬP LẠI (#mk-lai, new-password)', (await dem(t, '#matkhau #mk-lai')) === 1 && (await t.locator('#mk-lai').getAttribute('autocomplete')) === 'new-password' && /Nhập lại mật khẩu/.test(await chu(t, '#matkhau form')));
    const nut = t.locator('#matkhau form').first().locator('button[type=submit]');
    await t.fill('#mk-cu', MK_CU); await t.fill('#mk-moi', MK);
    await t.fill('#mk-lai', 'khacnhau99'); await chup(t, 'gd1-doi-mk-sai_390'); await t.fill('#mk-lai', '');
    k('D2 Đổi mật khẩu: ô nhập lại rỗng → nút KHOÁ', await nut.isDisabled());
    await t.fill('#mk-lai', 'khacnhau99');
    k('D2 Đổi mật khẩu: khác nhau → "Hai mật khẩu chưa giống nhau", nút khoá', (await dem(t, '#matkhau .mk-lech')) === 1 && await nut.isDisabled());
    await t.fill('#mk-lai', MK);
    k('D2 Đổi mật khẩu: khớp → "Đã khớp", nút MỞ', (await dem(t, '#matkhau .mk-khop')) === 1 && !(await nut.isDisabled()));
    await chup(t, 'gd1-doi-mk-khop_390');
    await nut.click();
    k('D3 Đổi mật khẩu: PUT /mat-khau thân CHỈ { mat_khau_moi, mat_khau_cu } — không ô nhập lại', await doi(t, async () => S.put.length === 1) && J(Object.keys(S.put[0]).sort()) === J(['mat_khau_cu', 'mat_khau_moi']) && S.put[0].mat_khau_moi === MK && S.put[0].mat_khau_cu === MK_CU, J(S.put));
    k('D3 Đổi mật khẩu: sau khi lưu cả ba ô được xoá', await doi(t, async () => (await t.locator('#mk-moi').inputValue()) === '' && (await t.locator('#mk-lai').inputValue()) === '' && (await t.locator('#mk-cu').inputValue()) === ''));
    k('D3 Đổi mật khẩu: không lưu mật khẩu ở kho trình duyệt', !(await kho(t)).includes(MK));
  });

  // ── 4a: ô nhập lại — tiêu điểm đi sang nút "Hiện" của CHÍNH ô thì chưa tính là rời; ra khỏi cả ô (Tab / chạm ra ngoài) mới báo ──
  them('tao-mk-hien-390', { rong: 390, dn: false }, async ({ t }) => {
    await taoMk(t);
    await t.fill('#login #mat-khau-moi', MK);
    await t.fill('#login #mat-khau-lai', 'tra');
    await t.keyboard.press('Tab'); // → nút "Hiện" của ô 2
    k('4a Tab từ ô 2 sang nút "Hiện" của chính ô → CHƯA báo lệch (khách đang gõ dở)', (await t.evaluate(() => document.activeElement && document.activeElement.className)) === 'mk-hien' && (await dem(t, '#login .mk-lech')) === 0);
    await t.keyboard.press('Tab'); // ra khỏi cả ô
    k('4a Tab tiếp ra khỏi cả ô → báo lệch (ngắn hơn nhưng đã rời)', await doi(t, async () => (await dem(t, '#login .mk-lech')) === 1));
    await t.fill('#login #mat-khau-lai', 'tra'); await t.locator('#login #mat-khau-lai').focus();
    await t.locator('#login .mk-o', { has: t.locator('#mat-khau-lai') }).locator('.mk-hien').click();
    k('4a chạm "Hiện" của ô 2 khi gõ dở → KHÔNG báo đỏ; ô hiện chữ; tiêu điểm vẫn ở ô 2', (await dem(t, '#login .mk-lech')) === 0 && (await t.locator('#login #mat-khau-lai').getAttribute('type')) === 'text' && (await t.evaluate(() => document.activeElement && document.activeElement.id)) === 'mat-khau-lai');
    await t.locator('#login .dn-dau').click();
    k('4a chạm ra ngoài sau khi gõ dở → báo lệch', await doi(t, async () => (await dem(t, '#login .mk-lech')) === 1));
  });
  // ── D3: Back ở bước Tạo mật khẩu xoá cả hai ô; khách mới: bước "Thông tin của bạn" ──
  them('tao-mk-back-390', { rong: 390, dn: false }, async ({ t }) => {
    await taoMk(t);
    await t.fill('#login #mat-khau-moi', MK); await t.fill('#login #mat-khau-lai', MK);
    await t.goBack();
    k('D3 Back ở bước Tạo mật khẩu → về bước 1 (không còn hai ô)', await doi(t, async () => (await dem(t, '#login #mat-khau-moi')) === 0 && (await dem(t, '#login #mat-khau')) === 1));
    await t.getByText('Nhận mã qua Zalo', { exact: true }).first().click();
    await t.waitForSelector('#login #ma'); await t.fill('#login #ma', '123456');
    await t.locator('#login .checkout-btn', { hasText: 'Xác nhận' }).click();
    await t.waitForSelector('#login #mat-khau-moi');
    k('D3 vào lại bước Tạo mật khẩu → CẢ HAI ô rỗng (không giữ chữ cũ)', (await t.locator('#login #mat-khau-moi').inputValue()) === '' && (await t.locator('#login #mat-khau-lai').inputValue()) === '');
  });
  them('thong-tin-360', { rong: 360, dn: false, S0: { moi: true } }, async ({ t }) => {
    await mo(t, '/dangnhap'); await nap_css(t);
    await t.waitForSelector('#login #sdt'); await t.fill('#login #sdt', SDT);
    await t.getByText('Nhận mã qua Zalo', { exact: true }).first().click();
    await t.waitForSelector('#login #ma'); await t.fill('#login #ma', '123456');
    await t.locator('#login .checkout-btn', { hasText: 'Xác nhận' }).click();
    await t.waitForSelector('#login #ten');
    const bad = await oNho(t);
    k('E3 [360] Đăng nhập bước "Thông tin của bạn" (Tên, Địa chỉ): mọi ô nhập ≥ 16px; không tràn ngang', bad.length === 0 && (await t.locator('input:visible').count()) >= 2 && !(await tranNgang(t)), J(bad));
  });
  // ── F1: /giohang ở 360 — ô mã khuyến mãi (16px) trong .promo-box (flex) phải co được, nút "Áp dụng" nằm trọn trong màn (đo .screens như thu_KHMUA1 E1) ──
  them('gio-hang-360', { rong: 360, dn: false, gio: [{ ma: 'TLB', so_luong: 2, ghi_chu: 'ít ngọt, nhiều đá, để riêng ly giúp mình nhé cảm ơn quán' }, { ma: 'HET', so_luong: 1, ghi_chu: '' }] }, async ({ t }) => {
    await mo(t, '/giohang'); await nap_css(t);
    await doi(t, async () => (await dem(t, '.promo-box input')) > 0);
    const m = await t.evaluate(() => {
      const box = document.querySelector('.promo-box'), s = document.querySelector('.screens'), sr = s.getBoundingClientRect();
      const nut = [...box.querySelectorAll('button')].find((b) => /Áp dụng/.test(b.textContent)) || box.querySelector('button');
      const r = nut ? nut.getBoundingClientRect() : null;
      const inp = box.querySelector('input');
      return { nut: !!nut, minW: inp ? getComputedStyle(inp).minWidth : null, phai: r ? Math.round(r.right) : null, bien: Math.round(sr.right), cuon: s.scrollWidth, rong: s.clientWidth };
    });
    k('F1 [360] /giohang: ô mã min-width 0 (co được trong flex — không phụ thuộc phông máy); .screens không tràn ngang; nút "Áp dụng" nằm trọn trong màn', m.minW === '0px' && m.cuon <= m.rong + 1 && m.nut && m.phai <= m.bien, J(m));
  });
  // ── Ưu đãi chưa đăng nhập: thẻ mời .the-moi dùng chung với Trang chủ nên 1a đổi cả ở đây ──
  them('uu-dai-khach-390', { rong: 390, dn: false }, async ({ t }) => {
    await mo(t, '/uudai'); await nap_css(t);
    await doi(t, async () => (await dem(t, '.the-moi')) === 1);
    const cot = await t.locator('.the-moi .card-bottom').evaluate((e) => getComputedStyle(e).flexDirection);
    k('1a Ưu đãi chưa đăng nhập: thẻ mời cũng xếp dọc (dùng chung .the-moi); không tràn ngang', cot === 'column' && !(await tranNgang(t)), cot);
    await chup(t, 'gd1-uu-dai-khach_390');
  });

  // ── Ưu đãi có thẻ Vàng (thẻ dùng chung — chữ khắc chìm áp mọi nơi) ──
  them('uu-dai-vang-390', { rong: 390, dn: true, S0: {} }, async ({ t, S }) => {
    S.hang = { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2026-11-15T23:59:59' };
    await mo(t, '/taikhoan'); await nap_css(t); // KH-UUDAI-GON: thẻ hạng lớn của khách chuyển từ Ưu đãi sang đầu Tài khoản
    await doi(t, async () => (await dem(t, '.thv.vang')) >= 1);
    const m = await t.locator('.thv.vang .thv-ten span').first().evaluate((e) => { const c = getComputedStyle(e); return { mau: c.color, clip: c.webkitBackgroundClip }; });
    k('C1 Tài khoản (thẻ hạng lớn — chuyển từ Ưu đãi, KH-UUDAI-GON): thẻ Vàng của khách cũng khắc chìm (thẻ dùng chung), vẫn role="img" (không phải thẻ bán)', m.mau === 'rgba(0, 0, 0, 0)' && /text/.test(m.clip) && (await t.locator('.thv.vang').first().getAttribute('role')) === 'img', J(m));
    await chup(t, 'gd1-uu-dai_390');
  });

  // ── E3: cỡ chữ mọi ô nhập (16px) trên các màn có ô ──
  const manCoChu = (t, S) => async (ten, duong, chuan, thu = async () => {}) => {
    await mo(t, duong); await nap_css(t);
    if (chuan) await doi(t, async () => (await dem(t, chuan)) > 0);
    await thu(S); await t.waitForTimeout(150);
    const bad = await oNho(t);
    k(`E3 [360] ${ten}: mọi ô nhập nhìn thấy ≥ 16px`, bad.length === 0 && (await t.locator('input:visible, textarea:visible, select:visible').count()) > 0, J(bad));
    k(`E3 [360] ${ten}: không tràn ngang`, !(await tranNgang(t)));
  };
  them('co-chu-360-khach', { rong: 360, dn: false, gio: require('./thu_KHMUA1b.js').GIO }, async ({ t, S }) => {
    const man = manCoChu(t, S);
    await man('Đăng nhập (SĐT + mật khẩu)', '/dangnhap', '#login #mat-khau');
    await man('Menu (tìm món)', '/menu', '.search-box input');
    await man('Giỏ hàng (mã giảm)', '/giohang', '.promo-box input');
    await man('Trang món (ghi chú)', '/mon/tra-luc-bao', '.note-in');
    await man('/admin (đăng nhập quản trị)', '/admin', '.cs-in');
  });
  them('co-chu-360-dn', { rong: 360, dn: true }, async ({ t, S }) => {
    const man = manCoChu(t, S);
    await man('Hồ sơ (Tài khoản › Thông tin)', '/taikhoan/thongtin', '#ten-toi');
    await man('Mật khẩu & PIN (đổi)', '/taikhoan/matkhau', '#mk-cu', async (x) => { x.coMk = true; });
    await man('Kế hoạch (tìm việc)', '/kehoach', '#timViec');
    for (const ti of ['vankhan', 'xeco', 'uongthuoc', 'ngaycannho']) await man(`Tiện ích ${ti}`, `/kehoach/${ti}`, null, async () => { // mở biểu mẫu (nút "+ Thêm …") nếu màn chỉ hiện ô nhập sau khi bấm
      await t.waitForTimeout(300);
      const them = t.locator('.today-btn:visible').first();
      if ((await t.locator('input:visible').count()) === 0 && await them.count()) { await them.click(); await t.waitForTimeout(300); }
    });
  });

  for (const ca of CA) await ca();
}
