#!/usr/bin/env node
// THỬ KH-SUA-TONG-1 — đơn / tiền rõ ràng (viec/KH-THU-TONG-1/bao_cao_loi.md T-01…T-04), thẻ mời thông báo chỉ cho đơn App (T-TB), Menu tự làm mới món còn / hết (LM).
// App CHỈ hiện số POS trả: dòng "Đã giảm" là `giam` của GET /don/:ma (hợp đồng v12), không tự tính.
// Phần 1 (luôn chạy): hàm thuần (docDon, menuLuu), mã nguồn (App.jsx 401, dungMenu), danh mục nội dung. Phần 2 (Chromium 390×844, POS giả viec/KH-THU-TONG-1/pos_gia.js).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng). Chạy: node cong_cu/thu_KHSUATONG1.js → dòng cuối "n đạt · m hỏng".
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
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch(() => ({}));
const tong = () => { console.log(`  (chạy hết ${Math.round(process.uptime())} giây — bộ kiểm cắt ở 120 giây)`); console.log(`\n${dat} đạt · ${hong} hỏng`); process.exit(hong ? 1 : 0); };
// Thân một hàm `const ten = (…) => { … };` viết trên MỘT dòng của App.jsx.
const ham = (src, ten) => (new RegExp(`const ${ten} = \\([^)]*\\) => \\{[^\\n]*`).exec(src) || [''])[0];

let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* bản gốc chưa có POS giả */ }
const SDT = '0909123456';

(async () => {
  console.log('Phần 1 — hàm thuần, mã nguồn, danh mục');
  const DD = await nap('src/datDon.js');
  const doc = (d) => (DD.docDon ? DD.docDon({ don: { ma: 'A1', tien_trinh: 'cho_tra', mon: [], ...d } }) : null);
  const d1 = doc({ giam: 20000, kenh: 'quay' }), d2 = doc({ giam: '20000', kenh: '' }), d3 = doc({}), d4 = doc({ giam: 0, kenh: 'app' });
  k('T-01 docDon giữ `giam` POS là số (v12), chữ / vắng → null (K3: không hiện số bịa)', !!d1 && d1.giam === 20000 && d2.giam === null && d3.giam === null && d4.giam === 0, JSON.stringify([d1 && d1.giam, d2 && d2.giam, d3 && d3.giam]));
  k('T-TB docDon giữ `kenh` (app / quay / giá trị lạ nguyên văn); vắng / rỗng → null', !!d1 && d1.kenh === 'quay' && d4.kenh === 'app' && d2.kenh === null && d3.kenh === null && doc({ kenh: 'grab' }).kenh === 'grab');

  const ML = await nap('src/menuLuu.js');
  const m1 = { data: [{ ma: 'TLB', con_hang: true }] };
  k('LM hằng số GIAY_LAM_MOI_MENU (≈ 60 giây) đặt một chỗ ở menuLuu.js', typeof ML.GIAY_LAM_MOI_MENU === 'number' && ML.GIAY_LAM_MOI_MENU >= 30 && ML.GIAY_LAM_MOI_MENU <= 120);
  k('LM menuGiong: cùng nội dung → true (không vẽ lại); đổi con_hang / chưa có bản → false', typeof ML.menuGiong === 'function' && ML.menuGiong(m1, JSON.parse(JSON.stringify(m1)))
    && !ML.menuGiong(m1, { data: [{ ma: 'TLB', con_hang: false }] }) && !ML.menuGiong(null, m1) && !ML.menuGiong(m1, null));
  const dm = docTho('src/dungMenu.js');
  k('LM dungMenu: làm mới ngầm (ngam) khi visibilitychange, theo GIAY_LAM_MOI_MENU, khi vào Thanh toán; giống thì giữ nguyên trạng thái', /lamMoiNgam/.test(dm) && /ngam\(layMenu\)/.test(dm)
    && /visibilitychange/.test(dm) && /GIAY_LAM_MOI_MENU/.test(dm) && /'thanhtoan'/.test(dm) && /menuGiong\(t\.dl, dl\)[^:]*\? t :/.test(dm));
  k('LM public/sw.js không giữ /api (đi thẳng mạng)', /if \(\/\^\\\/api\(\\\/\|\$\)\/\.test\(p\)[^\n]*return null;/.test(docTho('public/sw.js')));

  const app = docTho('src/App.jsx');
  const het = ham(app, 'hetPhien'), don = ham(app, 'donPhien'), xuat = ham(app, 'dangXuat');
  k('T-02 401 gọi hetPhien: báo app.hetPhien, dọn bằng donPhien, KHÔNG tự chuyển trang (trang cần đăng nhập → canDangNhap đưa tới /dangnhap?tiep=)',
    /datKhiHetPhien\(hetPhien\)/.test(app) && /datThongBao\(nd\('app\.hetPhien'\)\)/.test(het) && /donPhien\(\)/.test(het) && !/thay\(/.test(het) && !!don && !/thay\(/.test(don));
  k('T-02 Đăng xuất tự bấm → Trang chủ, KHÔNG lời báo hết phiên', /thay\('\/trangchu'\)/.test(xuat) && /donPhien\(\)/.test(xuat) && !/hetPhien/.test(xuat));

  const ND = await nap('src/noiDung/nd.js');
  const DM = await nap('src/noiDung/nd/index.js');
  const MN = await nap('src/noiDung/manNhom.js');
  const muc = (kh) => (DM.DANH_MUC || []).find((m) => m.khoa === kh);
  const MOI = ['app.hetPhien', 'td.giam', 'tt.hetMon', 'hh.hoi', 'hh.khong', 'hh.co', 'hh.aria'];
  k(`danh mục có đủ khoá mới (${MOI.join(', ')}), sửa được (không khoá POS)`, MOI.every((x) => muc(x) && !muc(x).khoaBoi), MOI.filter((x) => !muc(x)).join(', '));
  k('chữ mặc định: hết phiên / vừa hết ({mon}) / hỏi huỷ ({tieu})', !!muc('app.hetPhien') && muc('app.hetPhien').macDinh === 'Phiên đăng nhập đã hết — đăng nhập lại để tiếp tục'
    && !!muc('tt.hetMon') && muc('tt.hetMon').macDinh === '{mon} vừa hết — bỏ món này khỏi giỏ để đặt tiếp' && !!muc('hh.hoi') && /\{tieu\}/.test(muc('hh.hoi').macDinh));
  const loi = ND.kiemDanhMuc ? ND.kiemDanhMuc(DM.DANH_MUC || []) : ['không nạp được'];
  k('danh mục hợp lệ (kiemDanhMuc)', loi.length === 0, loi.slice(0, 3).join(' | '));
  const nhomHh = muc('hh.hoi') && muc('hh.hoi').man;
  k('khoá mới tới được ở /admin "Chữ của màn này" từ Thanh toán + Theo dõi đơn (manNhom.nhomCuaTrang)', !!MN.nhomCuaTrang
    && [['hh.hoi', 'thanhtoan', 'theodoi'], ['hh.khong', 'thanhtoan', 'theodoi'], ['hh.co', 'thanhtoan', 'theodoi'], ['tt.hetMon', 'thanhtoan'], ['td.giam', 'theodoi'], ['app.hetPhien', 'thanhtoan', 'menu', 'dangnhap']]
      .every(([x, ...ds]) => muc(x) && ds.every((tr) => MN.nhomCuaTrang(tr).includes(muc(x).man))), nhomHh);
  const td = docTho('src/pages/TheoDoiDon.jsx'), tt = docTho('src/pages/ThanhToan.jsx');
  k('màn gắn data-nd cho chữ mới (td.giam, tt.hetMon) và hỏi huỷ dùng HoiXoa ở CẢ HAI màn (K4)', /k="td\.giam"/.test(td) && /'tt\.hetMon'/.test(tt) && /<HoiXoa[^>]*khoa=\{HOI_HUY\}/.test(td) && /<HoiXoa[^>]*khoa=\{HOI_HUY\}/.test(tt));
  k('T-TB thẻ mời thông báo chỉ cho đơn App (kenh app / vắng)', /donApp && <TheMoiThongBao/.test(td) && /const donApp = [^;\n]*!don\.kenh \|\| don\.kenh === 'app'/.test(td));

  k('T-02 (KH-CHAN-TRANG-3, chủ quán 12.12 09:20) Đăng xuất từ Tài khoản → Ở LẠI /taikhoan (màn rút gọn của khách vãng lai); rời phiên ở màn khác (xoá tài khoản) → Trang chủ', /const dangXuat = \(\) => \{[^\n]*if \(trang === 'taikhoan'\) thay\(taoDuongDan\('taikhoan'\)\); else thay\('\/trangchu'\);/.test(docTho('src/App.jsx')));
  console.log('Phần 2 — App thật trong Chromium (390 × 844)');
  if (!PG) k('nạp POS giả viec/KH-THU-TONG-1/pos_gia.js', false);
  else if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  return tong();
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const ANH = process.env.LUU_ANH_DIR || '';
  const chup = async (t, ten) => { if (ANH) { fs.mkdirSync(ANH, { recursive: true }); await t.screenshot({ path: path.join(ANH, `suatong1_${ten}.png`) }).catch(() => {}); } };
  const doi = async (t, fn, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(60); } return false; };
  const chu = (t, sel = '.screen.active') => t.locator(sel).first().innerText().catch(() => '');
  const url = (t) => t.evaluate(() => location.pathname + location.search);
  const hienLai = (t) => t.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  async function may(ten, { dn = null, pos = taoPos(), day = false } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
    const kh = pos.khach.get(SDT); kh.qua_chao_mung = null; // bảng Quà chào mừng không che màn trong các ca này
    const tk = dn ? pos.capToken(dn) : '';
    await ctx.addInitScript(({ tk }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-09');
      if (tk) localStorage.setItem('kh_token', tk);
    }, { tk });
    // `day`: máy nhận được Web Push (kh.test không phải ngữ cảnh an toàn) — service worker / PushManager / Notification giả, quyền 'default' (khuôn của thu_KHTBWEB.js).
    if (day) await ctx.addInitScript(() => {
      const dk = { pushManager: { getSubscription: () => Promise.resolve(null), subscribe: () => Promise.reject(new Error('khong')) }, active: { postMessage() {} } };
      Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { controller: null, ready: Promise.resolve(dk), getRegistration: () => Promise.resolve(dk), register: () => Promise.resolve(dk), getRegistrations: () => Promise.resolve([]), addEventListener() {} } });
      window.PushManager = function PushManager() {};
      Object.defineProperty(window, 'Notification', { configurable: true, writable: true, value: { permission: 'default', requestPermission: () => Promise.resolve('default') } });
    });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(15000);
    const loiTrang = [];
    t.on('pageerror', (e) => loiTrang.push(e.message));
    try { await chay({ t, pos, ctx, kh }); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loiTrang.length === 0, loiTrang[0]);
    await ctx.close();
  }
  const themMon = async (t, ten) => {
    await t.goto(URL0 + '/menu'); await t.locator('#catGrid').getByText(ten).first().click(); await t.locator('.detail-addcart').waitFor();
    await t.click('.detail-addcart'); await doi(t, async () => !/\/mon\//.test(await url(t)));
  };
  // Đặt một đơn QR thẳng ở POS giả (như App đã gửi) → mã đơn.
  let soKhoa = 0;
  const datDon = (pos, mon, them = {}) => {
    const than = { mon, cach_nhan: 'tai_quan', cach_tra: 'qr', khoa_gui: `khoa-suatong1-${String(++soKhoa).padStart(4, '0')}`, ...them };
    const bg = pos.traLoiKh('POST', '/gio/bao-gia', new URLSearchParams(), than, `Bearer ${pos.capToken(SDT)}`);
    const r = pos.traLoiKh('POST', '/don', new URLSearchParams(), { ...than, tong_da_xem: bg.o.tong }, `Bearer ${pos.capToken(SDT)}`);
    return r.o.ma_don;
  };
  const demHuy = (pos, ma) => pos.goi.filter((g) => g.pt === 'POST' && g.duong === `/don/${ma}/huy`).length;
  const demMenu = (pos) => pos.goi.filter((g) => g.pt === 'GET' && g.duong === '/menu').length;
  const toast = (t) => t.locator('.toast.show').first().innerText().catch(() => '');

  // ── T-01 dòng giảm + T-04 hỏi lại ở Theo dõi đơn ──
  await may('T-01 / T-04 Theo dõi đơn', { dn: SDT }, async ({ t, pos, kh }) => {
    const ma = datDon(pos, [{ ma: 'TLB', so_luong: 1 }], { vouchers: ['VC20K'] });
    await t.goto(URL0 + `/don/${ma}`);
    await doi(t, async () => /Tổng cộng/.test(await chu(t, '#tracking')));
    await chup(t, 't01_theo_doi_giam');
    const dong = t.locator('#tracking .summary-row.discount');
    k('T-01 đơn chờ trả, hoa_don rỗng: dòng "Đã giảm −20.000đ" (giam POS) gắn data-nd td.giam', await doi(t, async () => /Đã giảm\s*−20\.000đ/.test(await dong.innerText()) && (await t.locator('#tracking [data-nd="td.giam"]').count()) === 1, 5000));
    const s = await chu(t, '#tracking');
    k('T-01 món 35.000đ − giảm 20.000đ = Tổng cộng 15.000đ (đúng số POS)', /Trà Lục Bảo ×1[\s\S]*35\.000đ/.test(s) && /Tổng cộng\s*15\.000đ/.test(s) && kh.don[0].tong === 15000);
    const d = kh.don[0];
    d.giam = 0; await t.reload(); await doi(t, async () => /Tổng cộng/.test(await chu(t, '#tracking')));
    k('T-01 giam = 0 → không dòng giảm', (await dong.count()) === 0);
    d.giam = 'abc'; await t.reload(); await doi(t, async () => /Tổng cộng/.test(await chu(t, '#tracking')));
    k('T-01 giam không phải số → ẩn (K3)', (await dong.count()) === 0);
    d.giam = 20000; d.hoa_don = [{ loai: 'mon', trai: '1 x Trà Lục Bảo', phai: '35.000', dam: false, gach: false, ghi_chu: null }, { loai: 'tong', trai: 'Tổng', phai: '15.000', dam: true, gach: false, ghi_chu: null }];
    await t.reload(); await doi(t, async () => (await t.locator('#tracking .order-card').count()) === 1);
    k('T-01 có hoa_don[] → giữ tờ hoá đơn POS (HoaDonKhach), không thêm dòng "Đã giảm"', (await t.locator('#tracking [data-nd="td.giam"]').count()) === 0);
    d.hoa_don = []; await t.reload(); await t.locator('#tracking .nut-huy').waitFor();

    await t.locator('#tracking .nut-huy').dblclick();
    await t.waitForTimeout(400);
    k('T-04 chạm (kể cả đúp) "Huỷ đơn" → hỏi lại một lần, CHƯA gọi huỷ', (await t.locator('#tracking .hoi-xoa').count()) === 1 && demHuy(pos, ma) === 0
      && /Bạn chắc chắn huỷ đơn/.test(await chu(t, '#tracking .hoi-xoa')) && (await t.locator('#tracking .hoi-xoa [data-nd="hh.hoi"]').count()) === 1);
    await chup(t, 't04_hoi_huy');
    await t.locator('#tracking .hoi-xoa [data-nd="hh.khong"]').click();
    k('T-04 "Không" → đóng hỏi, đơn còn nguyên (chờ trả, 0 lần POST huỷ)', await doi(t, async () => (await t.locator('#tracking .hoi-xoa').count()) === 0) && d.tien_trinh === 'cho_tra' && demHuy(pos, ma) === 0);
    await t.locator('#tracking .nut-huy').click();
    await t.locator('#tracking .hoi-xoa [data-nd="hh.co"]').dblclick();
    k('T-04 "Huỷ" (bấm đúp) → đúng MỘT POST huỷ, màn "Đã huỷ"', await doi(t, async () => d.tien_trinh === 'da_huy' && /Đã huỷ/.test(await chu(t, '#tracking'))) && (await t.waitForTimeout(600), demHuy(pos, ma) === 1), String(demHuy(pos, ma)));
  });

  // ── T-TB thẻ mời bật thông báo chỉ ở đơn App ──
  await may('T-TB thẻ mời', { dn: SDT, day: true }, async ({ t, pos, kh }) => {
    pos.tinh.thongBao = true;
    const ma = datDon(pos, [{ ma: 'TLB', so_luong: 1 }]); pos.traTien(SDT, ma);
    const d = kh.don[0];
    await t.goto(URL0 + `/don/${ma}`); await doi(t, async () => /Số đơn của bạn/.test(await chu(t, '#tracking')));
    k('T-TB đơn App (kenh app) đã trả → có thẻ mời bật thông báo (K5)', await doi(t, async () => (await t.locator('#tracking .tb-moi').count()) === 1, 6000));
    d.kenh = 'quay'; await t.reload(); await doi(t, async () => /Số đơn của bạn/.test(await chu(t, '#tracking'))); await t.waitForTimeout(1200);
    k('T-TB đơn quầy (kenh quay) → KHÔNG thẻ mời', (await t.locator('#tracking .tb-moi').count()) === 0);
    await chup(t, 'ttb_don_quay');
    delete d.kenh; await t.reload(); await doi(t, async () => /Số đơn của bạn/.test(await chu(t, '#tracking')));
    k('T-TB POS chưa trả kenh (vắng) → coi là đơn App, có thẻ mời', await doi(t, async () => (await t.locator('#tracking .tb-moi').count()) === 1, 6000));
  });

  // ── T-03 món vừa hết ở Thanh toán + T-04 "Huỷ đơn đó" ──
  await may('T-03 / T-04 Thanh toán', { dn: SDT }, async ({ t, pos, kh }) => {
    await themMon(t, 'Trà Lục Bảo');
    pos.tinh.hetHang = 'TLB';
    await t.goto(URL0 + '/thanhtoan'); await t.locator('#checkout .nut-dat').waitFor();
    const coLoi = async () => /Trà Lục Bảo vừa hết — bỏ món này khỏi giỏ để đặt tiếp/.test(await chu(t, '#checkout')) && (await t.locator('#checkout [data-nd="tt.hetMon"]').count()) === 1;
    k('T-03 mở thẳng /thanhtoan, giỏ có món hết → "Trà Lục Bảo vừa hết — bỏ món này khỏi giỏ để đặt tiếp" + nút "Về giỏ hàng"', await doi(t, coLoi, 6000)
      && (await t.locator('#checkout button', { hasText: 'Về giỏ hàng' }).count()) === 1);
    k('T-03 nút đặt vẫn khoá', (await t.locator('#checkout .nut-dat').getAttribute('aria-disabled')) === 'true');
    await chup(t, 't03_thanh_toan_mon_het');
    pos.tinh.hetHang = ''; await hienLai(t);
    k('LM ở Thanh toán: POS bán lại → làm mới ngầm khi App hiện lại, lời "vừa hết" mất, KHÔNG tải lại trang', await doi(t, async () => !(await coLoi()) && (await t.locator('#checkout .nut-dat').getAttribute('aria-disabled')) === 'false', 8000));
    pos.tinh.hetHang = 'TLB'; await hienLai(t);
    k('LM ở Thanh toán: POS hết lại → lời "vừa hết" hiện lại không tải trang', await doi(t, coLoi, 8000));
    await t.locator('#checkout button', { hasText: 'Về giỏ hàng' }).click();
    k('T-03 "Về giỏ hàng" → /giohang; dòng giỏ "Đã bán hết", "Tiếp tục" khoá (giỏ KHÔNG tự xoá)', await doi(t, async () => (await url(t)) === '/giohang' && /Đã bán hết/.test(await chu(t)))
      && /btn-disabled/.test(await t.locator('.screen.active .checkout-btn').getAttribute('class')) && /TLB/.test(await t.evaluate(() => localStorage.getItem('kh_gio'))));
    pos.tinh.hetHang = '';
    const ma = datDon(pos, [{ ma: 'THH', so_luong: 1 }]);
    await t.goto(URL0 + '/thanhtoan');
    const nutHuy = t.locator('#checkout button', { hasText: 'Huỷ đơn đó' });
    await nutHuy.waitFor();
    await nutHuy.dblclick(); await t.waitForTimeout(400);
    k('T-04 Thanh toán "Huỷ đơn đó" (chạm đúp) → hỏi lại, chưa gọi huỷ', (await t.locator('#checkout .hoi-xoa').count()) === 1 && demHuy(pos, ma) === 0);
    await t.locator('#checkout .hoi-xoa [data-nd="hh.khong"]').click();
    k('T-04 Thanh toán "Không" → đơn còn chờ trả', await doi(t, async () => (await t.locator('#checkout .hoi-xoa').count()) === 0) && kh.don[0].tien_trinh === 'cho_tra' && demHuy(pos, ma) === 0);
    await nutHuy.click(); await t.locator('#checkout .hoi-xoa [data-nd="hh.co"]').click();
    k('T-04 Thanh toán "Huỷ" → POS huỷ đúng một lần, mời đặt lại (K5: nhả ví như cũ)', await doi(t, async () => kh.don[0].tien_trinh === 'da_huy' && (await nutHuy.count()) === 0) && demHuy(pos, ma) === 1);
  });

  // ── T-02 hết phiên có lời báo ──
  await may('T-02 hết phiên', { dn: SDT }, async ({ t, pos }) => {
    await themMon(t, 'Trà Lục Bảo');
    await t.goto(URL0 + '/thanhtoan'); await t.locator('#checkout .nut-dat').waitFor();
    if (await t.locator('.the-vi .switch.on').count()) await t.click('.the-vi');
    await doi(t, async () => /Thanh toán qua QR/.test(await chu(t, '#checkout .nut-dat')));
    pos.tinh.hetPhien = true; await t.click('#checkout .nut-dat');
    k('T-02 401 lúc bấm Đặt ở Thanh toán → /dangnhap?tiep=%2Fthanhtoan', await doi(t, async () => (await url(t)) === '/dangnhap?tiep=%2Fthanhtoan'));
    k('T-02 hiện lời "Phiên đăng nhập đã hết — đăng nhập lại để tiếp tục"', await doi(t, async () => /Phiên đăng nhập đã hết — đăng nhập lại để tiếp tục/.test(await toast(t)), 3000));
    await chup(t, 't02_het_phien_thanh_toan');
    k('T-02 dữ liệu trên máy GIỮ (giỏ còn), token xoá', await t.evaluate(() => /TLB/.test(localStorage.getItem('kh_gio') || '') && !localStorage.getItem('kh_token')));
    pos.tinh.hetPhien = false;
    const tk = pos.capToken(SDT);
    await t.evaluate((x) => localStorage.setItem('kh_token', x), tk); await t.reload();
    k('T-02 đăng nhập lại → về đúng /thanhtoan', await doi(t, async () => (await url(t)) === '/thanhtoan'));
    await t.goto(URL0 + '/menu'); await t.locator('#catGrid .prod-card').first().waitFor();
    pos.tinh.hetPhien = true; await t.reload();
    k('T-02 401 ở Menu (ai cũng xem) → Ở LẠI /menu, chỉ báo', await doi(t, async () => /Phiên đăng nhập đã hết/.test(await toast(t)), 8000) && (await url(t)) === '/menu' && (await t.locator('#catGrid .prod-card').count()) > 0);
  });
  await may('T-02 đăng xuất', { dn: SDT }, async ({ t }) => {
    await t.goto(URL0 + '/taikhoan'); await t.locator('.screen.active').getByText('Đăng xuất', { exact: true }).first().click();
    await doi(t, async () => (await t.locator('#account .the-moi').count()) === 1);
    await t.waitForTimeout(500);
    k('T-02 "Đăng xuất" tự bấm → ở lại /taikhoan, màn rút gọn (thẻ mời đăng nhập — KH-CHAN-TRANG-3), KHÔNG lời báo hết phiên', (await url(t)) === '/taikhoan' && (await t.locator('#account .the-moi').count()) === 1 && !/Phiên đăng nhập đã hết/.test(await toast(t)));
  });

  // ── LM menu tự làm mới (khách vãng lai) ──
  await may('LM menu tự làm mới', {}, async ({ t, pos }) => {
    await t.goto(URL0 + '/menu'); await doi(t, async () => (await t.locator('#catGrid .prod-card').count()) === 6);
    await t.evaluate(() => { window.__chuaTai = 1; window.__doi = 0; new MutationObserver((m) => { window.__doi += m.length; }).observe(document.querySelector('#catGrid'), { subtree: true, childList: true, characterData: true, attributes: true }); });
    const n0 = demMenu(pos);
    await hienLai(t); await doi(t, async () => demMenu(pos) > n0, 4000); await t.waitForTimeout(500);
    k('LM App hiện lại → gọi lại GET /menu (bỏ mốc 5 phút); dữ liệu GIỐNG → lưới món không đổi gì', demMenu(pos) === n0 + 1 && (await t.evaluate(() => window.__doi)) === 0, `${demMenu(pos) - n0} lần, ${await t.evaluate(() => window.__doi)} đổi`);
    const the = t.locator('#catGrid .prod-card', { hasText: 'Trà Lục Bảo' }).first();
    pos.tinh.hetHang = 'TLB'; await hienLai(t);
    k('LM POS đổi con_hang → App hiện lại → thẻ món mờ "Đã bán hết", KHÔNG tải lại trang', await doi(t, async () => /\bhet\b/.test(await the.getAttribute('class')) && /Đã bán hết/.test(await the.innerText()), 6000)
      && (await t.evaluate(() => window.__chuaTai)) === 1);
    await chup(t, 'lm_menu_het_sau_hien_lai');
    pos.tinh.hetHang = ''; const n1 = demMenu(pos);
    await t.clock.fastForward(61000);
    k('LM đang ở Menu: sau ~60 giây tự lấy lại → thẻ món bán lại', await doi(t, async () => demMenu(pos) > n1 && !/\bhet\b/.test(await the.getAttribute('class')), 6000) && (await t.evaluate(() => window.__chuaTai)) === 1);
    pos.tinh.loi500 = true; const n2 = demMenu(pos);
    await hienLai(t); await doi(t, async () => demMenu(pos) > n2, 4000); await t.waitForTimeout(600);
    k('LM POS 500 lúc làm mới ngầm → giữ bản cũ (6 món), KHÔNG lời lỗi / nút Thử lại, bản lưu trên máy còn', (await t.locator('#catGrid .prod-card').count()) === 6
      && (await t.locator('.screen.active [data-nd="khung.loi"], .screen.active [data-nd="khung.thuLai"]').count()) === 0 && await t.evaluate(() => !!localStorage.getItem('kh_menu')));
    pos.tinh.loi500 = false;
    await t.locator('#catGrid .prod-card', { hasText: 'Trà Lục Bảo' }).first().click(); await t.locator('.detail-addcart').waitFor();
    await t.click('.detail-addcart'); await doi(t, async () => !/\/mon\//.test(await url(t)));
    await t.locator('.tabbar .tab', { hasText: 'Giỏ hàng' }).click(); await doi(t, async () => (await url(t)) === '/giohang');
    pos.tinh.hetHang = 'TLB'; await t.clock.fastForward(61000);
    k('LM đang ở Giỏ: ~60 giây sau dòng giỏ "Đã bán hết", "Tiếp tục" khoá, giỏ KHÔNG tự xoá', await doi(t, async () => /Đã bán hết/.test(await chu(t)) && /btn-disabled/.test(await t.locator('.screen.active .checkout-btn').getAttribute('class')), 6000)
      && /TLB/.test(await t.evaluate(() => localStorage.getItem('kh_gio'))));
    await chup(t, 'lm_gio_het_sau_60s');
    // KH-UUDAI-GON (sau bài này): Ưu đãi / Trang chủ có lưới món kèm giá đợt / Giờ vàng → cũng tự làm mới (TRANG_LAM_MOI); trang không có món (Tài khoản) thì không.
    await t.locator('.tabbar .tab', { hasText: 'Ưu đãi' }).click(); await doi(t, async () => (await url(t)) === '/uudai');
    const n4 = demMenu(pos); await t.clock.fastForward(61000);
    k('LM ở Ưu đãi (lưới món giá ưu đãi — KH-UUDAI-GON) → ~60 giây tự hỏi lại /menu', await doi(t, async () => demMenu(pos) > n4, 6000), `${demMenu(pos) - n4} lần`);
    await t.locator('.tabbar .tab', { hasText: 'Tài khoản' }).click(); await doi(t, async () => (await url(t)) === '/taikhoan');
    await t.waitForTimeout(500);
    const n3 = demMenu(pos); await t.clock.fastForward(61000); await t.waitForTimeout(800);
    k('LM ở trang không có món (Tài khoản) → KHÔNG hỏi /menu theo đồng hồ', demMenu(pos) === n3, `${demMenu(pos) - n3} lần`);
  });
  await trinh.close();
}
