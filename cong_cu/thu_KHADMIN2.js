#!/usr/bin/env node
// THỬ KH-ADMIN-2 — Chế độ sửa: MỌI mục danh mục đều TỚI ĐƯỢC (CLAUDE.md §11).
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): bảng nhóm theo màn `src/noiDung/manNhom.js` đủ nhóm / đủ tuyến / không gõ sai, hàm tìm, nguồn CheDoSua + CSS.
// Phần 2: App thật trong Chromium (vé quản trị + kho nội dung giả tối thiểu) — Hỗ trợ khi trống, ô Tìm chữ, đầu bảng đứng yên, cỡ chữ, 360 / 768 / 1280.
// Chạy: node cong_cu/thu_KHADMIN2.js → dòng cuối "n đạt · m hỏng". Không có Playwright / KHONG_TRINH_DUYET=1 → phần 2 BỎ QUA (không tính hỏng).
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
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} chạy không lỗi`, false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e); } };

// Kho giả (localStorage / sessionStorage) — đặt TRƯỚC khi nạp mô-đun.
const khoGia = () => { const m = new Map(); return { getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
globalThis.localStorage = khoGia();
globalThis.sessionStorage = khoGia();
globalThis.document = { visibilityState: 'visible', addEventListener: () => {}, querySelector: () => null };

(async () => {
  console.log('Phần 1 — A. Bảng nhóm theo màn (src/noiDung/manNhom.js)');
  const MN = await nap('src/noiDung/manNhom.js');
  const DM = (await nap('src/noiDung/nd/index.js')).DANH_MUC || [];
  const DP = await nap('src/duongDan.js');
  await thu('A', async () => {
    k('A1 src/noiDung/manNhom.js nạp được, xuất nhomCuaTrang / NHOM_THEO_TRANG / NHOM_MOI_MAN / timChu', typeof MN.nhomCuaTrang === 'function' && !!MN.NHOM_THEO_TRANG && Array.isArray(MN.NHOM_MOI_MAN) && typeof MN.timChu === 'function', MN.loiNap);
    if (!MN.NHOM_THEO_TRANG) return;
    const trongBang = new Set([...Object.values(MN.NHOM_THEO_TRANG).flat(), ...MN.NHOM_MOI_MAN]);
    const nhomDM = [...new Set(DM.map((m) => m.man))];
    const chuaGan = nhomDM.filter((g) => !trongBang.has(g));
    k(`C1(a) MỌI nhóm \`man\` của danh mục (${nhomDM.length}) đã gắn vào ≥ 1 tuyến hoặc NHOM_MOI_MAN — nhóm mới phải gắn ở src/noiDung/manNhom.js`, nhomDM.length > 30 && chuaGan.length === 0, `CHƯA GẮN: ${chuaGan.join(' | ')}`);
    const tuyen = [...new Set((DP.DS_MAN || []).map((e) => e.trang))];
    const chuaTuyen = tuyen.filter((t) => !Array.isArray(MN.NHOM_THEO_TRANG[t]));
    k(`C1(b) MỌI tuyến DS_MAN (${tuyen.length}) có dòng trong manNhom.js — tuyến mới phải gắn`, tuyen.length > 20 && chuaTuyen.length === 0, `CHƯA GẮN: ${chuaTuyen.join(' | ')}`);
    const thua = Object.keys(MN.NHOM_THEO_TRANG).filter((t) => !tuyen.includes(t));
    k('C1(b) không có dòng tuyến thừa / gõ sai trong manNhom.js', thua.length === 0, thua.join(' | '));
    const lac = [...trongBang].filter((g) => !nhomDM.includes(g));
    k('C1(c) mọi nhóm trong manNhom.js có thật trong danh mục (không gõ sai)', lac.length === 0, `KHÔNG CÓ TRONG DANH MỤC: ${lac.join(' | ')}`);
    // C1(e) ĐÚNG nhóm cho ĐÚNG màn (soát độc lập KH-ADMIN-2): mọi khoá danh mục viết thẳng trong tệp màn phải thuộc nhóm mà bảng gắn cho (các) tuyến dùng tệp đó
    const TEP_MAN = { trangchu: ['TrangChu'], menu: ['Menu'], mon: ['TrangMon', 'MonTheoDuong'], giohang: ['GioHang'], thanhtoan: ['ThanhToan'], theodoi: ['TheoDoiDon'], uudai: ['UuDai'], hang: ['HangThanhVien'], thanhtoanthe: ['ThanhToan'], vi: ['ViTien'], napvi: ['ThanhToan'], doiqua: ['DoiQua'], quatoi: ['QuaCuaToi'], phieuqua: ['PhieuQua'], taikhoan: ['TaiKhoan'], thongtin: ['HoSo'], matkhau: ['MatKhauPin'], donhang: ['Don'], don: ['Don'], hotro: ['HoTro'], qr: ['ManQR'], dangnhap: ['DangNhap'], tracnghiem: ['TracNghiem'], tracnghiemlam: ['TracNghiemLam'], tracnghiemketqua: ['TracNghiemKetQua'], kehoach: ['KeHoach'], tienich: ['TienIch'] };
    const manCua = new Map(DM.map((m) => [m.khoa, m.man]));
    const theoTep = {};
    for (const [t, ds] of Object.entries(TEP_MAN)) for (const f of ds) (theoTep[f] = theoTep[f] || []).push(t);
    const lech = [];
    for (const [f, ts] of Object.entries(theoTep)) {
      const src = docTho(`src/pages/${f}.jsx`);
      const duoc = new Set(ts.flatMap((t) => MN.nhomCuaTrang(t)));
      const thieu = {};
      for (const x of src.matchAll(/['"`]([A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_]+)+)['"`]/g)) if (manCua.has(x[1]) && !duoc.has(manCua.get(x[1]))) (thieu[manCua.get(x[1])] = thieu[manCua.get(x[1])] || []).push(x[1]);
      for (const [g, ks] of Object.entries(thieu)) lech.push(`${f}.jsx [${ts.join(',')}] thiếu nhóm "${g}" (vd ${ks[0]})`);
    }
    k('C1(e) mọi khoá danh mục viết thẳng trong src/pages/<màn>.jsx thuộc nhóm đã gắn cho tuyến của màn đó (gắn lệch → nêu tệp + nhóm thiếu)', lech.length === 0 && Object.keys(theoTep).length > 20, lech.join(' | '));
    k('A1 mỗi tuyến chỉ liệt kê nhóm một lần', Object.entries(MN.NHOM_THEO_TRANG).every(([, ds]) => new Set(ds).size === ds.length));
    const ht = MN.nhomCuaTrang('hotro');
    k('A2 nhomCuaTrang("hotro") → "Hỗ trợ" ĐẦU, "Khung chung" CUỐI', ht[0] === 'Hỗ trợ' && ht[ht.length - 1] === 'Khung chung' && ht.includes('Báo lỗi từ quầy'), JSON.stringify(ht));
    const tk = MN.nhomCuaTrang('taikhoan');
    k('A2 nhomCuaTrang("taikhoan") có Tài khoản + Hỗ trợ trước Khung chung', tk.indexOf('Tài khoản') >= 0 && tk.indexOf('Hỗ trợ') >= 0 && tk.indexOf('Hỗ trợ') < tk.indexOf('Khung chung'), JSON.stringify(tk));
    const gb = MN.nhomCuaTrang('hotro', ['Menu', 'Khung chung', 'Hỗ trợ']);
    k('A2 nhóm của bút đang thấy được GIỮ (hành vi cũ): sau nhóm của màn, trước nhóm mọi màn, không trùng', JSON.stringify(gb) === JSON.stringify(['Hỗ trợ', 'Menu', 'Chân trang', 'Màn rộng', 'Báo lỗi từ quầy', 'Khung chung']), JSON.stringify(gb));
    k('A2 tuyến lạ → chỉ nhóm bút + mọi màn (không vỡ)', JSON.stringify(MN.nhomCuaTrang('khongthay', ['Menu'])) === JSON.stringify(['Menu', 'Chân trang', 'Màn rộng', 'Báo lỗi từ quầy', 'Khung chung']));
  });

  console.log('Phần 1 — B. Hàm tìm chữ (timChu)');
  await thu('B', async () => {
    if (typeof MN.timChu !== 'function') { k('B timChu có', false); return; }
    const gt = (m) => m.macDinh;
    const khoa = (hoi) => MN.timChu(DM, hoi, gt).map((m) => m.khoa);
    k('C1(d) "dien thoai" (không dấu) ra ht.dienThoai', khoa('dien thoai').includes('ht.dienThoai'), khoa('dien thoai').slice(0, 5).join(','));
    k('C1(d) "ĐIỆN THOẠI" (hoa, có dấu) ra ht.dienThoai', khoa('ĐIỆN THOẠI').includes('ht.dienThoai'));
    k('C1(d) "zalo" ra ht.zalo', khoa('zalo').includes('ht.zalo'));
    k('C1(d) khoá đúng tên "ht.email" ra ht.email và xếp ĐẦU', khoa('ht.email')[0] === 'ht.email', khoa('ht.email').slice(0, 3).join(','));
    k('C1(d) tìm theo tên nhóm: "ho tro" ra cả 7 mục Hỗ trợ', DM.filter((m) => m.man === 'Hỗ trợ').every((m) => khoa('ho tro').includes(m.khoa)));
    k('C1(d) tìm theo chữ đang chạy: tên màn trên tab "Tứ Quý Đường" ra tieuDe.mau', khoa('tu quy duong').includes('tieuDe.mau'));
    k('C1(d) chuỗi lạ → rỗng', khoa('qwxzv9').length === 0 && khoa('').length === 0);
    k('C1(d) dưới 2 ký tự → rỗng', khoa('z').length === 0 && khoa(' a ').length === 0);
    k('C1(d) tìm TRONG TOÀN danh mục (mục nhóm Trắc nghiệm cũng ra, không chỉ một màn)', MN.timChu(DM, 'tracnghiem', gt).length > 0 || khoa('trac nghiem').length > 0);
    const m0 = DM.find((m) => m.khoaBoi);
    k('C1(d) mục khoá (khoaBoi) vẫn tìm ra theo tên, không văng lỗi khi không có giá trị', !m0 || MN.timChu(DM, m0.ten.slice(0, 8)).some((m) => m.khoa === m0.khoa));
  });

  console.log('Phần 1 — C. Nguồn CheDoSua + CSS + chữ quản trị');
  await thu('C', async () => {
    const cd = doc('src/components/CheDoSua.jsx');
    k('A2 CheDoSua.jsx dùng nhomCuaTrang (nhóm theo màn đang đứng, đọc tuyến từ docDuongDan)', /nhomCuaTrang\(/.test(cd) && /docDuongDan/.test(cd));
    k('A3 CheDoSua.jsx dùng timChu cho ô Tìm chữ', /timChu\(/.test(cd));
    const css = doc('src/giaoDien/che_do_sua.css');
    k('B2 quy tắc 18px chỉ áp cho mũi tên: có `.cs-todo > span`, KHÔNG còn `.cs-todo span{font-size:18px}` đè giá trị', /\.cs-todo\s*>\s*span\s*\{[^}]*font-size:\s*18px/.test(css) && !/\.cs-todo\s+span\s*\{[^}]*18px/.test(css));
    k('B2 giá trị dòng cắt MỘT dòng có "…" (ellipsis)', /\.cs-todo\s+small\s*\{[^}]*text-overflow:\s*ellipsis/.test(css));
    k('B1 đầu bảng đứng yên: .cs-dau sticky', /\.cs-dau\s*\{[^}]*position:\s*sticky/.test(css));
    k('B1 bảng danh sách cao ~85%', /max-height:\s*85%/.test(css));
    const qt = doc('src/noiDung/quanTri.js');
    k('A3 chữ ô tìm (chuManTim, chuManKhongThay) nằm ở quanTri.js', /chuManTim:/.test(qt) && /chuManKhongThay:/.test(qt));
    k('A3 CheDoSua.jsx không có chữ tiếng Việt viết thẳng (K10 — mọi chữ qua qt() ở quanTri.js)', !/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(cd));
    k('A3 dòng kết quả (role="button") bấm được bằng bàn phím Enter / Space', /role="button"[^>]*onClick=\{[^}]*\}\s*onKeyDown=\{[^}]*Enter/.test(cd));
  });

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
    const ANH_DIR = path.join(GOC, 'viec/KH-ADMIN-2/so_anh');
    const chup = process.env.LUU_ANH === '1';
    if (chup) fs.mkdirSync(ANH_DIR, { recursive: true });
    const QT = (await nap('src/noiDung/quanTri.js')).qt || ((x) => x);
    const HT = DM.filter((m) => m.man === 'Hỗ trợ').map((m) => m.khoa);
    const MENU_DS = [{ ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà Đông Y', gia: 30000, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [] }];
    const trinh = await p.chromium.launch({ args: ['--no-sandbox'] });
    const VE = { ve: 've-quan-tri', het_han: '2026-12-31T23:00:00', quyen: ['nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap'], nguoi: { ten_dang_nhap: 'linh', ten_hien: 'Chủ quán Linh' } };

    async function may(ten, rong, chay) {
      const ctx = await trinh.newContext({ viewport: { width: rong, height: rong >= 1024 ? 900 : 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
      await ctx.clock.install({ time: new Date('2026-12-02T20:30:00+07:00') }); await ctx.clock.resume();
      await ctx.addInitScript((ve) => {
        if (sessionStorage.getItem('da_gieo')) return;
        sessionStorage.setItem('da_gieo', '1');
        localStorage.setItem('kh_ngay_man_dau', '2026-12-02');
        localStorage.setItem('kh_token', 'tok-A');
        sessionStorage.setItem('nd_ve', JSON.stringify(ve)); sessionStorage.setItem('nd_sua', '1');
      }, VE);
      const nhap = new Map(); const goiKho = [];
      const loiTrang = [];
      await ctx.route(`${URL0}/**`, async (r) => {
        const req = r.request(), u = new URL(req.url()), pa = u.pathname, pt = req.method();
        const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
        if (pa === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
        if (pa.startsWith('/api/nd/')) {
          const duong = pa.slice('/api/nd'.length); let than; try { than = JSON.parse(req.postData()); } catch { than = undefined; }
          goiKho.push({ pt, duong, than });
          if (pt === 'GET' && duong === '/ban-dang-chay') return json(200, { success: true, so_ban: 0, gia_tri: {} });
          if (pt === 'GET' && duong === '/nhap') return json(200, { success: true, so_ban: 0, nhap: [...nhap.values()] });
          if (pt === 'PUT' && duong === '/nhap') { nhap.set(than.khoa, { khoa: than.khoa, gia_tri: than.gia_tri, nguoi: { ten_dang_nhap: 'linh', ten_hien: 'Chủ quán Linh' }, luc: '2026-12-02T20:31:00', ban_goc: 0 }); return json(200, { success: true, khoa: than.khoa, luc: '2026-12-02T20:31:00' }); }
          return json(404, { error: 'Kho giả: chưa có', code: 'KHONG_TIM_THAY' });
        }
        if (!pa.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(pa) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
        const duong = pa.slice('/api/kh'.length);
        if (duong === '/quan') return json(404, { error: 'Không tìm thấy', code: 'KHONG_TIM_THAY' }); // POS chưa có /quan → mục liên hệ /admin sửa được (v45: POS trả /quan thì khoá)
        if (duong === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
        if (duong === '/hang' || duong === '/chuong-trinh') return json(200, { success: true, data: [] });
        if (duong === '/gio-hoat-dong') return json(200, { success: true, bay_gio: '2026-12-02T20:30:00', dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
        if (duong === '/menu') return json(200, { success: true, data: MENU_DS });
        if (duong === '/toi') return json(200, { success: true, khach: { sdt: '0909123456', ten: 'Linh', ngay_tao: '2026-10-30T08:00:00', xung_ho: 'chi', dia_chi: null, qr: 'QR', hang: null, so_du_vi: 0 } });
        if (duong === '/diem') return json(200, { success: true, points: 0, history: [] });
        if (duong === '/voucher') return json(200, { success: true, data: [], ma_khach_moi: [] });
        if (duong === '/don') return json(200, { success: true, trang: 1, con_nua: false, data: [] });
        if (duong === '/gia-han') return json(200, { success: true, token: 'tok-A', het_han: '2026-12-31T08:00:00' });
        return json(200, { success: true });
      });
      const t = await ctx.newPage(); t.on('pageerror', (e) => loiTrang.push(e.message)); t.setDefaultTimeout(6000);
      try { await chay({ t, nhap, goiKho }); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); if (process.env.ANH_LOI) await t.screenshot({ path: path.join(process.env.ANH_LOI, `loi_${ten}.png`) }).catch(() => {}); }
      k(`[${ten}] trang không báo lỗi JS`, loiTrang.length === 0, loiTrang[0]);
      await ctx.close();
    }
    const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(40); } return false; };
    const anh = async (t, ten) => { if (chup) await t.screenshot({ path: path.join(ANH_DIR, `${ten}.png`) }); };
    const moChuMan = async (t) => { await t.locator(`.cms-bar button:has-text("${QT('chuMan')}")`).click(); await t.locator('#sheetCms .cs-dau').waitFor(); };
    const dongBang = async (t) => { await t.locator('#sheetCms .cs-h button').first().click(); await doi(t, async () => (await t.locator('#sheetCms').count()) === 0); };
    const khoaHang = (t) => t.locator('#sheetCms [data-chu-man]').evaluateAll((ds) => ds.map((d) => d.dataset.chuMan));

    for (const rong of [360, 768, 1280]) {
      await may(`hotro-${rong}`, rong, async ({ t, nhap }) => {
        await t.goto(`${URL0}/taikhoan/hotro`); await t.locator('.cms-bar').waitFor();
        await t.locator('.phone.cms-on').waitFor();
        k(`[${rong}] màn Hỗ trợ khi chưa có liên hệ: KHÔNG có hàng gọi / Zalo / email (chỉ còn hàng địa chỉ mặc định → bản đồ, KH-IOS-WEB-2 A5), KHÔNG có bút ht.dienThoai (trường hợp lỗi chủ quán gặp)`, (await t.locator('a.support-row').count()) === (await t.locator('a.support-row[href^="https://www.google.com/maps?q="]').count()) && (await t.locator('.cms-lop .cms-pen[data-but="ht.dienThoai"]').count()) === 0);
        await moChuMan(t);
        const khoa = await khoaHang(t);
        k(`[${rong}] A2 "Chữ của màn này" ở Hỗ trợ (trống) có đủ mục nhóm Hỗ trợ (7 mục ht.* cũ + ht.diaChi.t, ht.diaChi, csrt.dongHoTro của KH-IOS-WEB-2 + mục khoá ht.pos của KH-HD-43 + ht.chiDuong v45)`, HT.length === 12 && HT.includes('ht.pos') && HT.includes('ht.chiDuong') && HT.every((x) => khoa.includes(x)), khoa.slice(0, 10).join(','));
        k(`[${rong}] A2 mục nhóm Hỗ trợ đứng ĐẦU danh sách; nhóm Khung chung ở cuối`, HT.every((x) => khoa.slice(0, HT.length).includes(x)) && DM.find((m) => m.khoa === khoa[khoa.length - 1]).man === 'Khung chung', khoa.slice(0, 8).join(','));
        k(`[${rong}] "số điện thoại quán", "số Zalo", "email" đều hiện tên trên bảng`, await doi(t, async () => { const tx = await t.locator('#sheetCms').textContent(); return /số điện thoại quán/.test(tx) && /số Zalo/.test(tx) && /email của quán/.test(tx); }));
        const dau = await t.evaluate(() => { const p = document.querySelector('#sheetCms .panel'), n = p.querySelector('.cs-dau'); const r = p.getBoundingClientRect(); return { khung: window.innerHeight, cao: r.height, daiHon: p.scrollHeight > p.clientHeight, ngang: p.scrollWidth <= p.clientWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1, hasDau: !!n }; });
        k(`[${rong}] B3 bảng không tràn ngang`, dau.ngang, JSON.stringify(dau));
        const caoPhone = await t.evaluate(() => document.querySelector('.phone').getBoundingClientRect().height);
        const caoBang = await t.evaluate(() => document.querySelector('#sheetCms .panel').getBoundingClientRect().height);
        k(`[${rong}] B1 bảng "Chữ của màn này" cao ≥ 75% khung .phone (không "thấp")`, caoBang >= caoPhone * 0.75 && caoBang <= caoPhone * 0.9, `${caoBang} / ${caoPhone}`);
        const cs = await t.evaluate(() => { const s = document.querySelector('#sheetCms .cs-todo small span'); const m = document.querySelector('#sheetCms .cs-todo > span'); return { gt: s ? parseFloat(getComputedStyle(s).fontSize) : -1, tt: m ? parseFloat(getComputedStyle(m).fontSize) : -1, mot: s ? getComputedStyle(s.parentElement).whiteSpace : '' }; });
        k(`[${rong}] B2 giá trị dòng cỡ chữ ≤ 12px (đang ${cs.gt}), mũi tên › vẫn 18px, giá trị một dòng`, cs.gt > 0 && cs.gt <= 12 && cs.tt === 18 && cs.mot === 'nowrap', JSON.stringify(cs));
        await anh(t, `${rong}_chu_cua_man_ho_tro`);
        // B1: cuộn tới cuối → đầu bảng vẫn thấy
        const cuon = await t.evaluate(async () => { const p = document.querySelector('#sheetCms .panel'); p.scrollTop = p.scrollHeight; await new Promise((x) => setTimeout(x, 100)); const n = p.querySelector('.cs-dau').getBoundingClientRect(), pr = p.getBoundingClientRect(); return { cuon: p.scrollTop, dauTren: n.top - pr.top, dauThay: n.bottom > pr.top && n.top >= pr.top - 1 && n.top <= pr.top + 2 }; });
        k(`[${rong}] B1 cuộn xuống cuối: đầu bảng (tiêu đề + Đóng + ô Tìm) vẫn dính ở mép trên`, cuon.cuon > 50 && cuon.dauThay, JSON.stringify(cuon));
        await t.evaluate(() => { document.querySelector('#sheetCms .panel').scrollTop = 0; });
        // sửa số điện thoại quán → Lưu nháp → màn Hỗ trợ hiện hàng Gọi quán
        await t.locator('[data-chu-man="ht.dienThoai"]').click();
        await t.locator('[data-bang-sua="ht.dienThoai"] input.cs-in').fill('0909 123 456');
        await t.locator('[data-bang-sua="ht.dienThoai"] .cs-next').click();
        await doi(t, async () => nhap.has('ht.dienThoai'));
        k(`[${rong}] C1 Lưu nháp "số điện thoại quán" → PUT /nhap ht.dienThoai`, nhap.has('ht.dienThoai') && nhap.get('ht.dienThoai').gia_tri === '0909 123 456');
        await t.locator('[data-bang-sua="ht.dienThoai"] .cs-h button').click();
        k(`[${rong}] C1 sau khi sửa: màn Hỗ trợ hiện hàng Gọi quán (tel:)`, await doi(t, async () => (await t.locator('a.support-row[href^="tel:"]').count()) === 1));
      });
    }

    await may('tim-chu', 390, async ({ t }) => {
      await t.goto(`${URL0}/trangchu`); await t.locator('.phone.cms-on').waitFor();
      await t.locator('.cms-lop .cms-pen').first().waitFor();
      await moChuMan(t);
      const dsMan = await khoaHang(t);
      k('C1 ở Trang chủ chưa gõ gì: danh sách theo màn (có mục Trang chủ, KHÔNG có ht.*)', dsMan.length > 30 && !dsMan.includes('ht.email') && DM.find((m) => m.khoa === dsMan[0]).man === 'Trang chủ', dsMan.slice(0, 3).join(','));
      const cuon = await t.evaluate(async () => { const p = document.querySelector('#sheetCms .panel'); p.scrollTop = p.scrollHeight; await new Promise((x) => setTimeout(x, 100)); const n = p.querySelector('.cs-dau').getBoundingClientRect(), pr = p.getBoundingClientRect(); return { cuon: p.scrollTop, dauThay: Math.abs(n.top - pr.top) <= 2 && n.height > 30 }; });
      k('B1 danh sách dài (Trang chủ): cuộn xuống cuối, đầu bảng + ô Tìm vẫn thấy', cuon.cuon > 200 && cuon.dauThay, JSON.stringify(cuon));
      await t.evaluate(() => { document.querySelector('#sheetCms .panel').scrollTop = 0; });
      await t.locator('#sheetCms .cs-tim').fill('email');
      k('C1 gõ "email" ở Trang chủ → ra ht.email (tìm TOÀN danh mục, không chỉ màn này)', await doi(t, async () => (await khoaHang(t)).includes('ht.email')), (await khoaHang(t)).slice(0, 5).join(','));
      const caoTim = await t.evaluate(() => document.querySelector('#sheetCms .panel').getBoundingClientRect().height / document.querySelector('.phone').getBoundingClientRect().height);
      k('B1 chỉ còn 2 kết quả mà bảng vẫn cao ~85% (không co lại, ô Tìm không nhảy chỗ khi gõ)', caoTim >= 0.75 && caoTim <= 0.9, caoTim);
      const dong = t.locator('#sheetCms [data-chu-man="ht.email"]');
      k('A3 kết quả ghi tên nhóm nhỏ dưới tên mục ("Hỗ trợ")', /Hỗ trợ/.test(await dong.textContent()));
      await anh(t, '390_tim_chu_email');
      await t.locator('#sheetCms .cs-tim').fill('DIEN THOAI');
      k('A3 gõ hoa, không dấu "DIEN THOAI" → ra ht.dienThoai', await doi(t, async () => (await khoaHang(t)).includes('ht.dienThoai')));
      await t.locator('#sheetCms .cs-tim').fill('qwxzv9');
      k('A3 chuỗi lạ → "Không thấy chữ nào"', await doi(t, async () => (await khoaHang(t)).length === 0 && /Không thấy chữ nào/.test(await t.locator('#sheetCms').textContent())));
      await t.locator('#sheetCms .cs-tim').fill('e');
      k('A3 gõ 1 ký tự → vẫn danh sách theo màn (chưa tìm)', await doi(t, async () => (await khoaHang(t)).length === dsMan.length));
      await t.locator('#sheetCms .cs-tim').fill('ng');
      k('A3 kết quả nhiều: chỉ vẽ tối đa 60 dòng + báo "Còn N mục nữa"', await doi(t, async () => { const n = (await khoaHang(t)).length; return n === 60 && /Còn \d+ mục nữa/.test(await t.locator('#sheetCms').textContent()); }), (await khoaHang(t)).length);
      await t.locator('#sheetCms .cs-tim').fill('email');
      await t.locator('#sheetCms [data-chu-man="ht.email"]').click();
      k('A3 chạm kết quả → bảng sửa của mục đó mở', await doi(t, async () => (await t.locator('[data-bang-sua="ht.email"]').count()) === 1));
      await dongBang(t);
      await moChuMan(t);
      await t.locator('#sheetCms .cs-tim').fill('email');
      await t.locator('#sheetCms [data-chu-man="ht.email"]').waitFor();
      await t.locator('#sheetCms [data-chu-man="ht.email"]').focus();
      await t.keyboard.press('Enter');
      k('A3 bàn phím: tới dòng kết quả (Tab / focus) + Enter → bảng sửa mở', await doi(t, async () => (await t.locator('[data-bang-sua="ht.email"]').count()) === 1));
    });
    await trinh.close();
  }
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
