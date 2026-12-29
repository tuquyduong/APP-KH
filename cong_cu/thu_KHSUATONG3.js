#!/usr/bin/env node
// THỬ KH-SUA-TONG-3 — /admin gọn: "Đi tới màn" báo màn cần đăng nhập khách (T-05 a), giờ dễ đọc (T-07), tên màn không trùng / không lộ mã thô (T-10).
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): nạp thẳng src/noiDung/quanTri.js (dsManDi, qt, gioDeDoc), đọc nguồn /admin.
// Phần 2: App thật trong Chromium 390×844 (vé quản trị + kho nội dung giả tối thiểu).
// Chạy: node cong_cu/thu_KHSUATONG3.js → dòng cuối "n đạt · m hỏng". Không có Playwright / KHONG_TRINH_DUYET=1 → phần 2 BỎ QUA (không tính hỏng).
// LUU_ANH=1 + ANH_TIEN_TO=truoc|sau → ảnh vào viec/KH-SUA-TONG-3/so_anh/.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boChuThich(docTho(f));
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };

const khoGia = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
globalThis.localStorage = khoGia();
globalThis.sessionStorage = khoGia();
globalThis.document = { visibilityState: 'visible', addEventListener: () => {}, querySelector: () => null };

// Thứ tự đường dẫn của "Đi tới màn" ghi từ code GỐC (KH-ADMIN-1) với ds = [Trà Lục Bảo], đơn = [DH1] — việc này KHÔNG đổi thứ tự / số mục.
const DUONG_GOC = ['/trangchu', '/menu', '/mon/tra-luc-bao', '/giohang', '/thanhtoan', '/don/DH1', '/uudai', '/uudai/hang', '/uudai/hang/thanhtoan', '/uudai/vi', '/uudai/vi/nap', '/uudai/thequa', '/uudai/thequa/mua', '/nhanqua', '/uudai/doi-qua', '/uudai/qua', '/taikhoan', '/taikhoan/moiban', '/taikhoan/thongtin', '/taikhoan/matkhau', '/taikhoan/chuong', '/taikhoan/donhang', '/taikhoan/donhang/DH1', '/taikhoan/xoa', '/chinh-sach-rieng-tu', '/xoa-tai-khoan', '/dieu-kien-giao-dich', '/ve-tu-quy-duong', '/thongbao', '/taikhoan/hotro', '/mathanhvien', '/dangnhap', '/cai-app', '/nhapma', '/tai', '/tracnghiem', '/tracnghiem/lam', '/tracnghiem/ketqua', '/kehoach', '/kehoach/theomua', '/kehoach/vankhan/r'];

(async () => {
  console.log('Phần 1 — hàm thuần + nguồn');
  const Q = await nap('src/noiDung/quanTri.js');
  const DP = await nap('src/duongDan.js');
  k('A0 src/noiDung/quanTri.js nạp được, xuất dsManDi / qt / gioDeDoc', typeof Q.dsManDi === 'function' && typeof Q.qt === 'function' && typeof Q.gioDeDoc === 'function', Q.loiNap);
  if (typeof Q.dsManDi === 'function') {
    const ds = Q.dsManDi([{ ma: 'TLB', ten: 'Trà Lục Bảo' }], [{ ma: 'DH1' }]);
    const ten = ds.map((x) => x.ten);
    const theoTen = (t) => ds.find((x) => x.ten === t);
    const trung = ten.filter((t, i) => ten.indexOf(t) !== i);
    k('T-10 mọi tên trong "Đi tới màn" khác nhau', ds.length > 20 && trung.length === 0, `TRÙNG: ${[...new Set(trung)].join(' | ')}`);
    k('T-10 không lộ mã thô (theomua, vankhan…) trong tên', !ten.some((t) => /\b(theomua|vankhan|ngaycannho|uongthuoc|xeco|chuky|saptoi|ngayle)\b/.test(t)), ten.filter((t) => /theomua|vankhan/.test(t)).join(' | '));
    k('T-10 hai "Thanh toán" phân biệt bằng chữ: (đơn hàng) / (thẻ hạng)', !!theoTen('Thanh toán (đơn hàng)') && !!theoTen('Thanh toán (thẻ hạng)'), ten.filter((t) => /Thanh toán/.test(t)).join(' | '));
    k('T-10 hai "Trắc nghiệm" phân biệt: (giới thiệu) / (đang làm)', !!theoTen('Trắc nghiệm (giới thiệu)') && !!theoTen('Trắc nghiệm (đang làm)'), ten.filter((t) => /Trắc nghiệm/.test(t)).join(' | '));
    k('T-10 Kế hoạch tiện ích hiện tên người đọc: "… · Theo mùa"; Văn khấn không còn đuôi mã', ten.some((t) => /^Kế hoạch.* · Theo mùa$/.test(t)) && ten.includes('Văn khấn và lễ cúng'), ten.slice(-3).join(' | '));
    k('K5 thứ tự + số mục "Đi tới màn" không đổi so với code gốc (41 đường dẫn — thêm /taikhoan/chuong KH-NHAC-3, /xoa-tai-khoan KH-ANDROID-3, /ve-tu-quy-duong KH-PHAP-LY-1, /dieu-kien-giao-dich KH-DKGD, /thongbao KH-THONG-BAO, /nhapma KH-NHAP-MA)', JSON.stringify(ds.map((x) => x.duong)) === JSON.stringify(DUONG_GOC), ds.map((x) => x.duong).join(','));
    const canDN = new Set((DP.DS_MAN || []).filter((e) => e.canDN).map((e) => e.trang));
    k('T-05 cờ dn của từng mục = cờ canDN của tuyến (Thông tin cá nhân có; Trang chủ, Tài khoản — rút gọn cho vãng lai, KH-CHAN-TRANG-3 — không; ≥ 15 mục có)', ds.length > 20 && ds.every((x) => x.dn === canDN.has(x.trang)) && ds.find((x) => x.duong === '/taikhoan/thongtin').dn === true && ds.find((x) => x.duong === '/taikhoan').dn === false /* KH-CHAN-TRANG-3: Tài khoản rút gọn cho vãng lai */ && ds.find((x) => x.duong === '/trangchu').dn === false && ds.filter((x) => x.dn).length >= 15, ds.filter((x) => x.dn).length);
    const ds2 = Q.dsManDi([{ ma: 'TLB', ten: 'Trà Lục Bảo' }], [{ ma: 'DH1' }]);
    k('K5 dsManDi chạy lại cho cùng kết quả (hàm thuần)', JSON.stringify(ds) === JSON.stringify(ds2));
  }
  if (typeof Q.qt === 'function') {
    k('T-05 chữ "cần đăng nhập khách" là mục của quanTri.js (qt canDangNhapKhach)', Q.qt('canDangNhapKhach') === 'cần đăng nhập khách', Q.qt('canDangNhapKhach'));
    k('T-07 qt hetHan: giờ máy → "22:30 09/12/2026"', Q.qt('hetHan', { luc: '2026-12-09T22:30:00' }) === 'Phiên quản trị hết hạn lúc 22:30 09/12/2026', Q.qt('hetHan', { luc: '2026-12-09T22:30:00' }));
    k('T-07 qt nguoiKhacLuu + coNhap: giờ dễ đọc, người giữ nguyên', Q.qt('nguoiKhacLuu', { luc: '2026-12-09T10:38:00', nguoi: 'lan' }) === 'Người khác vừa lưu chỗ này lúc 10:38 09/12/2026 (lan)' && Q.qt('coNhap', { nguoi: 'Linh', luc: '2026-12-09T10:38:00' }) === 'Có nháp chưa cập nhật · Linh · 10:38 09/12/2026');
    k('T-07 giờ dạng lạ (rỗng / không phải giờ POS) giữ nguyên, không vỡ', Q.gioDeDoc('hôm qua') === 'hôm qua' && Q.gioDeDoc('') === '' && Q.gioDeDoc('2026-12-09') === '09/12/2026');
    k('K5 qt không có {luc} giữ nguyên chữ cũ (soNhap, banChay)', Q.qt('soNhap', { so: 3 }) === '3 thay đổi chưa cập nhật' && Q.qt('banChay', { so: 7 }) === 'Bản 7 đang chạy');
  }
  const qtr = doc('src/pages/QuanTri.jsx'), cds = doc('src/components/CheDoSua.jsx'), cdb = doc('src/components/CheDoSuaBang.jsx');
  k('T-07 K4 không còn giờ thô {b.luc} / {x.luc} / {nhap.luc} đưa thẳng ra màn trong /admin (QuanTri, CheDoSua, CheDoSuaBang)', !/\{\s*(?:b|x|nhap|v|moi)\.(?:luc|het_han)\s*\}/.test(qtr + cds + cdb), (qtr + cds + cdb).match(/\{\s*(?:b|x|nhap|v|moi)\.(?:luc|het_han)\s*\}/g));
  k('T-07 K4 không `new Date(` trên giờ POS trong /admin', !/new Date\(/.test(qtr + cds + cdb));
  k('T-05 CheDoSua.jsx vẽ 🔒 theo cờ dn, chữ qua qt (không viết thẳng tiếng Việt)', /x\.dn\s*&&/.test(cds) && /qt\('canDangNhapKhach'\)/.test(cds) && !/(cần đăng nhập)/.test(cds));
  k('T-05 K5 bấm mục 🔒 vẫn đi tới (onClick gọi di(x.duong), không có nhánh chặn theo dn)', /onClick=\{\(\) => \{ datBang\(null\); di\(x\.duong\); \}\}/.test(cds) && !/if\s*\(\s*x\.dn/.test(cds));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây — bộ kiểm cắt ở 120 giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);

  async function trinhDuyet(p) {
    const esbuild = require('esbuild');
    const goiApp = (await esbuild.build({
      stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
      bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
      loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
    })).outputFiles[0].text;
    const cssTron = (f) => doc(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
    const css = [...doc('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => cssTron('src/' + m[1])).join('\n');
    const HTML = docTho('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
    const URL0 = 'http://kh.test';
    const ANH_DIR = path.join(GOC, 'viec/KH-SUA-TONG-3/so_anh');
    const chup = process.env.LUU_ANH === '1';
    const tienTo = process.env.ANH_TIEN_TO || 'sau';
    if (chup) fs.mkdirSync(ANH_DIR, { recursive: true });
    const anh = async (t, ten) => { if (chup) await t.screenshot({ path: path.join(ANH_DIR, `${tienTo}_${ten}.png`) }); };
    const QT = (await nap('src/noiDung/quanTri.js')).qt || ((x) => x);
    const MENU_DS = [{ ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà Đông Y', gia: 30000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [] }];
    const trinh = await p.chromium.launch({ args: ['--no-sandbox'] });
    const NGUOI = { ten_dang_nhap: 'linh', ten_hien: 'Chủ quán Linh' };
    const VE = { ve: 've-quan-tri', het_han: '2026-12-09T22:30:00', quyen: ['nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap'], nguoi: NGUOI };

    async function may(ten, sua, chay) {
      const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
      await ctx.clock.install({ time: new Date('2026-12-09T10:30:00+07:00') }); await ctx.clock.resume();
      await ctx.addInitScript(([ve, bat]) => {
        if (sessionStorage.getItem('da_gieo')) return;
        sessionStorage.setItem('da_gieo', '1');
        localStorage.setItem('kh_ngay_man_dau', '2026-12-09');
        sessionStorage.setItem('nd_ve', JSON.stringify(ve));
        if (bat) sessionStorage.setItem('nd_sua', '1');
      }, [VE, sua]);
      const nhap = new Map(); const loiTrang = [];
      const BAN = [{ so_ban: 1, ghi_chu: '', tom_tat: '2 mục', nguoi: NGUOI, luc: '2026-12-09T10:38:00', tu_ban: null, dang_chay: true }];
      await ctx.route(`${URL0}/**`, async (r) => {
        const req = r.request(), u = new URL(req.url()), pa = u.pathname, pt = req.method();
        const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
        if (pa === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
        if (pa.startsWith('/api/nd/')) {
          const duong = pa.slice('/api/nd'.length);
          if (pt === 'GET' && duong === '/ban-dang-chay') return json(200, { success: true, so_ban: 1, gia_tri: {} });
          if (pt === 'GET' && duong === '/nhap') return json(200, { success: true, so_ban: 1, nhap: [...nhap.values()] });
          if (pt === 'GET' && duong === '/phien-ban') return json(200, { success: true, data: BAN });
          return json(404, { error: 'Kho giả: chưa có', code: 'KHONG_TIM_THAY' });
        }
        if (!pa.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(pa) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
        const duong = pa.slice('/api/kh'.length);
        if (duong === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
        if (duong === '/hang' || duong === '/chuong-trinh') return json(200, { success: true, data: [] });
        if (duong === '/gio-hoat-dong') return json(200, { success: true, bay_gio: '2026-12-09T10:30:00', dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
        if (duong === '/menu') return json(200, { success: true, data: MENU_DS });
        if (duong === '/don') return json(200, { success: true, trang: 1, con_nua: false, data: [] });
        return json(200, { success: true, data: [] });
      });
      const t = await ctx.newPage(); t.on('pageerror', (e) => loiTrang.push(e.message)); t.setDefaultTimeout(6000);
      try { await chay({ t, nhap }); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); }
      k(`[${ten}] trang không báo lỗi JS`, loiTrang.length === 0, loiTrang[0]);
      await ctx.close();
    }
    const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(40); } return false; };
    const tren = (t) => t.evaluate(() => location.pathname + location.search);
    const { giu, diem, muc } = require('./giu_de_sua.js'); // chỉ nạp ở phần trình duyệt
    const moDiToi = async (t) => { await muc(t, 'diToi'); await t.locator('#sheetCms .cs-go button').first().waitFor(); };

    await may('di-toi-man', true, async ({ t }) => {
      await t.goto(`${URL0}/trangchu`); await t.locator('.phone.cms-on').waitFor();
      await moDiToi(t);
      const nut = t.locator('#sheetCms .cs-go button');
      const ds = await nut.allTextContents();
      k('T-10 (Chromium) tên các nút "Đi tới màn" khác nhau, không lộ mã thô', ds.length >= 30 && new Set(ds).size === ds.length && !ds.some((x) => /theomua|vankhan/.test(x)), ds.filter((x, i) => ds.indexOf(x) !== i).join(' | '));
      // KH-CHAN-TRANG-3 (chủ quán 12.12 09:20): Tài khoản mở cho vãng lai (màn rút gọn) → mục 🔒 tiêu biểu là "Thông tin cá nhân"
      const tk = nut.filter({ hasText: /^Thông tin cá nhân/ }), tc = nut.filter({ hasText: /^Trang chủ/ });
      k('T-05 (Chromium) mục "Thông tin cá nhân" có 🔒 "cần đăng nhập khách"; "Tài khoản" thì không', (await tk.count()) === 1 && /🔒 cần đăng nhập khách/.test(await tk.textContent()) && (await nut.filter({ hasText: /^Tài khoản/ }).locator('small').count()) === 0);
      k('T-05 (Chromium) mục "Trang chủ" KHÔNG có 🔒', (await tc.count()) === 1 && (await tc.locator('small').count()) === 0);
      const rong = await t.evaluate(() => { const b = document.querySelector('#sheetCms .cs-go'); return b.scrollWidth <= b.clientWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1; });
      k('T-05 (Chromium) 390 px: danh sách không tràn ngang', rong);
      await anh(t, 'di_toi_man');
      await tk.click();
      k('T-05 (Chromium) CHƯA đăng nhập khách mà bấm mục 🔒 → vẫn đi tới (màn Đăng nhập, ?tiep=/taikhoan/thongtin), không chặn', await doi(t, async () => (await tren(t)) === '/dangnhap?tiep=%2Ftaikhoan%2Fthongtin'), await tren(t));
    });

    await may('gio-de-doc', true, async ({ t, nhap }) => {
      await t.goto(`${URL0}/trangchu`); await t.locator('.phone.cms-on').waitFor();
      await doi(t, async () => !!(await diem(t, 'home.mo')));
      nhap.set('home.mo', { khoa: 'home.mo', gia_tri: 'Món của người khác', nguoi: { ten_dang_nhap: 'lan', ten_hien: null }, luc: '2026-12-09T10:38:00', ban_goc: 1 });
      await giu(t, 'home.mo');
      await t.locator('[data-bang-sua="home.mo"]').waitFor();
      const bang = await t.locator('[data-bang-sua="home.mo"]').textContent();
      k('T-07 (Chromium) "Người khác vừa lưu chỗ này lúc 10:38 09/12/2026 (lan)" — không giờ máy', /Người khác vừa lưu chỗ này lúc 10:38 09\/12\/2026 \(lan\)/.test(bang) && !/2026-12-09T/.test(bang), bang.slice(0, 200));
      await anh(t, 'nguoi_khac_luu');
      await t.locator('[data-bang-sua="home.mo"] .cs-h button').click();
      await t.locator('.cms-bar button.pri').click();
      await t.locator('[data-xem-lai="home.mo"]').waitFor();
      const xl = await t.locator('[data-xem-lai="home.mo"]').textContent();
      k('T-07 (Chromium) "Xem lại": "lan · 10:38 09/12/2026"', /lan · 10:38 09\/12\/2026/.test(xl) && !/2026-12-09T/.test(xl), xl);
      await t.locator('#sheetCms .cs-h button').click();
      nhap.set('home.mo', { khoa: 'home.mo', gia_tri: 'Chính tôi lưu', nguoi: NGUOI, luc: '2026-12-09T10:39:00', ban_goc: 1 });
      await giu(t, 'home.mo');
      await t.locator('[data-bang-sua="home.mo"]').waitFor();
      const co = await t.locator('[data-bang-sua="home.mo"]').textContent();
      k('T-07 (Chromium) bảng sửa: "Có nháp chưa cập nhật · … · 10:39 09/12/2026"', /Có nháp chưa cập nhật · .* · 10:39 09\/12\/2026/.test(co) && !/2026-12-09T/.test(co), co.slice(0, 200));
    });

    await may('quan-tri', false, async ({ t }) => {
      await t.goto(`${URL0}/admin`); await t.locator('#qt-bang').waitFor();
      const tx = await t.locator('#qt-bang').textContent();
      k('T-07 (Chromium) /admin: "Phiên quản trị hết hạn lúc 22:30 09/12/2026"', /hết hạn lúc 22:30 09\/12\/2026/.test(tx) && !/2026-12-09T/.test(tx), tx);
      await t.goto(`${URL0}/admin/lichsu`); await t.locator('#qt-lich-su [data-ban="1"]').waitFor();
      const ls = await t.locator('#qt-lich-su [data-ban="1"]').first().textContent();
      k('T-07 (Chromium) Lịch sử phiên bản: "10:38 09/12/2026 · Chủ quán Linh"', /10:38 09\/12\/2026 · Chủ quán Linh/.test(ls) && !/2026-12-09T/.test(ls), ls);
      await anh(t, 'lich_su');
    });
    await trinh.close();
  }
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
