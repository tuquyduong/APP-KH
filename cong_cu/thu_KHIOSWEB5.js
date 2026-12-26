#!/usr/bin/env node
// THỬ KH-IOS-WEB-5 — App iPhone bị phóng to / lệch phải sau khi mở lại: khoá chạm đúp phóng, chuẩn lại khung nhìn khi quay lại từ nền, quét tràn ngang.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): CSS html (touch-action, text-size-adjust), hàm thuần khungNhinLech / chuanLaiKhungNhin (src/khungNhin.js), chỗ gọi ở main.jsx.
// Phần 2 (Chromium — máy này không có WebKit): MỌI tuyến của src/duongDan.js + Đăng ký 3 bước + lớp phủ, ở 360 / 390 / 430 × chữ 100 % / 130 %:
//   scrollWidth ≤ innerWidth và không phần tử nhìn thấy nào có mép phải > innerWidth (trừ trong vùng cuộn ngang có chủ ý); mô phỏng quay lại từ nền khi lệch / không lệch.
// "Chữ 130 %" = cỡ chữ tính ra của MỌI phần tử × 1,3 (cả cỡ px; khung / ảnh giữ nguyên) sau khi màn vẽ xong — xem viec/KH-IOS-WEB-5/ra_soat.md.
// Chạy: node cong_cu/thu_KHIOSWEB5.js → dòng cuối "n đạt · m hỏng". LUU_ANH=<thư mục> → lưu ảnh mọi màn × cỡ. IN_BANG=<tệp> → ghi bảng quét (JSON).
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 600) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boChuThich(docTho(f));
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} chạy không lỗi`, false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e); } };

// Khung nhìn giả cho hàm thuần: ghi lại mọi lệnh cuộn / đổi thẻ meta.
function mayGia({ scrollX = 0, scrollY = 0, scale = 1, meta = 'width=device-width, initial-scale=1.0, viewport-fit=cover', coMeta = true, trongLech, phoneLech } = {}) {
  const ghi = [];
  const the = coMeta ? { _c: meta, getAttribute: () => the._c, setAttribute: (_, v) => { the._c = v; ghi.push(['meta', v]); } } : null;
  const hen = [];
  const win = {
    scrollX, scrollY, visualViewport: scale === undefined ? undefined : { scale },
    scrollTo: (x, y) => ghi.push(['cuon', x, y]),
    requestAnimationFrame: (f) => { hen.push(f); return hen.length; },
    setTimeout: (f) => { hen.push(f); return hen.length; },
  };
  const screens = trongLech === undefined ? null : { scrollLeft: trongLech };
  const phone = phoneLech === undefined ? null : { scrollLeft: phoneLech };
  const docu = { visibilityState: 'visible', querySelector: (s) => (/viewport/.test(s) ? the : s === '.screens' ? screens : s === '.phone' ? phone : null) };
  return { win, docu, the, ghi, screens, phone, chayHen: () => { while (hen.length) hen.shift()(); } };
}

(async () => {
  console.log('Phần 1 — A2. CSS html (src/giaoDien/)');
  const css = fs.readdirSync(path.join(GOC, 'src/giaoDien')).filter((f) => f.endsWith('.css')).map((f) => ({ f, s: doc('src/giaoDien/' + f) }));
  const luatHtml = css.flatMap(({ f, s }) => [...s.matchAll(/(^|\})\s*html\s*\{([^}]*)\}/g)].map((m) => ({ f, than: m[2] })));
  const coLuat = (re) => luatHtml.filter((x) => re.test(x.than));
  const ta = coLuat(/touch-action\s*:\s*manipulation/);
  k('A2 html{ touch-action:manipulation } — đúng MỘT chỗ trong src/giaoDien/', ta.length === 1, JSON.stringify(luatHtml));
  k('A2 html{ -webkit-text-size-adjust:100% } (iOS không tự phóng chữ khi xoay / mở lại)', coLuat(/-webkit-text-size-adjust\s*:\s*100%/).length === 1);
  k('A2 KHÔNG có text-size-adjust không tiền tố (có thể tắt phóng chữ theo cài đặt máy ở Chrome Android — CLAUDE.md §5)', !css.some(({ s }) => /(^|[^-])text-size-adjust\s*:/.test(s)));
  k('A2 luật html nằm ở giaoDien.css (phần riêng của App, KHÔNG sửa demo_*.css)', ta.length === 1 && ta[0].f === 'giaoDien.css', ta.map((x) => x.f).join(','));

  console.log('Phần 1 — A3. src/khungNhin.js (hàm thuần)');
  const KN = await nap('src/khungNhin.js');
  await thu('A3 khungNhinLech', async () => {
    const f = KN.khungNhinLech;
    k('A3 có hàm khungNhinLech', typeof f === 'function', KN.loiNap);
    if (typeof f !== 'function') return;
    const ca = [
      [{ scrollX: 0, scale: 1 }, false, 'bình thường'],
      [{ scrollX: 0.4, scale: 1.0000001 }, false, 'sai số làm tròn (< 1px, scale ≈ 1)'],
      [{ scrollX: 40, scale: 1 }, true, 'trang lệch ngang 40px'],
      [{ scrollX: -12, scale: 1 }, true, 'lệch ngang âm (iOS nảy mép)'],
      [{ scrollX: 0, scale: 1.2 }, true, 'đang phóng 1,2 lần (ảnh IMG_7729)'],
      [{ scrollX: 0, scale: 0.9 }, true, 'đang thu nhỏ 0,9'],
      [{ scrollX: 30, scale: 1.25 }, true, 'vừa lệch vừa phóng'],
      [{ scrollX: 0, scale: undefined }, false, 'trình duyệt không có visualViewport'],
      [{ scrollX: NaN, scale: NaN }, false, 'số hỏng → không làm gì'],
      [{}, false, 'không có gì'],
    ];
    for (const [vao, mong, ten] of ca) k(`A3 khungNhinLech(${JSON.stringify(vao)}) = ${mong} — ${ten}`, f(vao) === mong, f(vao));
    k('A3 khungNhinLech() không đối số → false (không ném lỗi)', f() === false);
  });
  await thu('A3 chuanLaiKhungNhin', async () => {
    const f = KN.chuanLaiKhungNhin;
    k('A3 có hàm chuanLaiKhungNhin(win, doc)', typeof f === 'function');
    if (typeof f !== 'function') return;
    let m = mayGia();
    k('A3 bình thường → trả false, KHÔNG cuộn, KHÔNG đụng thẻ meta', f(m.win, m.docu) === false && (m.chayHen(), m.ghi.length === 0), JSON.stringify(m.ghi));
    m = mayGia({ scrollX: 40, scrollY: 250 });
    const r1 = f(m.win, m.docu); m.chayHen();
    k('A3 lệch ngang 40px → cuộn về x = 0, GIỮ nguyên y (250)', r1 === true && m.ghi.some((g) => g[0] === 'cuon' && g[1] === 0 && g[2] === 250), JSON.stringify(m.ghi));
    const goc = m.the._c;
    m = mayGia({ scale: 1.2 });
    const r2 = f(m.win, m.docu);
    const giua = m.the._c;
    m.chayHen();
    k('A3 đang phóng 1,2 → tạm đặt maximum-scale=1 (cách hay dùng để bỏ phóng — chưa đo trên WebKit) rồi TRẢ LẠI nguyên nội dung cũ (khách vẫn chụm phóng được)',
      r2 === true && /maximum-scale=1/.test(giua) && m.the._c === goc && !/maximum-scale/.test(m.the._c), JSON.stringify(m.ghi));
    k('A3 đang phóng → cũng cuộn về x = 0', m.ghi.some((g) => g[0] === 'cuon' && g[1] === 0));
    m = mayGia({ scale: 1.2 });
    f(m.win, m.docu); f(m.win, m.docu); // visibilitychange + pageshow nối nhau trước khi hẹn giờ trả lại chạy (lỗi soát vòng 1)
    const giua2 = m.the._c; m.chayHen();
    k('A3 gọi HAI lần liên tiếp khi đang phóng → cuối cùng thẻ meta = đúng nội dung gốc (không kẹt maximum-scale=1)', /maximum-scale=1/.test(giua2) && m.the._c === goc, m.the._c);
    m = mayGia({ trongLech: 30 });
    const r3 = f(m.win, m.docu); m.chayHen();
    k('A3 vùng cuộn .screens lệch ngang 30px (window không lệch) → kéo .screens về 0', r3 === true && m.screens.scrollLeft === 0, JSON.stringify(m.screens));
    m = mayGia({ phoneLech: 25, trongLech: 0 });
    const r4 = f(m.win, m.docu); m.chayHen();
    k('A3 .phone (overflow:hidden — iOS tự cuộn tới ô nhập) lệch ngang 25px → kéo .phone về 0', r4 === true && m.phone.scrollLeft === 0, JSON.stringify(m.phone));
    m = mayGia({ trongLech: 0 });
    k('A3 .screens không lệch, window không lệch → không làm gì', f(m.win, m.docu) === false && (m.chayHen(), m.ghi.length === 0));
    m = mayGia({ scale: 1.2, coMeta: false });
    k('A3 không có thẻ meta viewport → không ném lỗi, vẫn cuộn về 0', (() => { try { f(m.win, m.docu); m.chayHen(); return m.ghi.some((g) => g[0] === 'cuon'); } catch { return false; } })());
    m = mayGia({ scale: 1.2 }); m.docu.visibilityState = 'hidden';
    k('A3 trang đang ẩn (App vừa xuống nền) → không làm gì', f(m.win, m.docu) === false && (m.chayHen(), m.ghi.length === 0), JSON.stringify(m.ghi));
  });
  await thu('A3 chỗ gọi', async () => {
    const kn = doc('src/khungNhin.js'), mn = doc('src/main.jsx');
    k('A3 src/khungNhin.js nghe visibilitychange (khung App iPhone chưa có hàm "quay lại App") + pageshow (trang lấy lại từ bộ nhớ đệm)',
      /addEventListener\(\s*'visibilitychange'/.test(kn) && /addEventListener\(\s*'pageshow'/.test(kn));
    k('A3 main.jsx gọi theoDoiKhungNhin() một lần lúc mở App', /import\s*\{\s*theoDoiKhungNhin\s*\}\s*from\s*'\.\/khungNhin\.js'/.test(mn) && (mn.match(/theoDoiKhungNhin\(\)/g) || []).length === 1);
    k('A5 src/khungNhin.js không có chữ tiếng Việt cho khách (không chữ mới)', !/['"`][^'"`\n]*[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ][^'"`\n]*['"`]/i.test(kn));
    k('A2 index.html KHÔNG bị đổi (chưa có maximum-scale / user-scalable — chờ chủ quán duyệt)', !/maximum-scale|user-scalable/.test(docTho('index.html')));
  });

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ───────────────────────── Phần 2 ─────────────────────────
const BAY = '2026-12-04T20:30:00';
const SDT = '0909123456';
const MON = (ma, ten, nhom, gia) => ({ ma, ten, nhom, gia, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [{ hang_id: 1, gia: gia - 3000 }], nhu_cau: ['ngu_ngon'], the_chat: ['am_hu'], mo_ta: 'Trà thảo mộc nấu theo bài thuốc cổ truyền, uống nóng hay lạnh đều ngon, hợp người hay mất ngủ, nóng trong.', cong_dung: 'Thanh nhiệt, an thần, dễ ngủ', thanh_phan: 'Hoa cúc, táo đỏ, kỷ tử, long nhãn, cam thảo', anh: '' });
const MENU = [MON('TLB', 'Trà Lục Bảo', 'Trà Đông Y', 30000), MON('CHE', 'Chè Dưỡng Nhan Tuyết Yến Nhựa Đào Hạt Sen Long Nhãn', 'Chè Dưỡng Nhan', 45000), MON('SC', 'Sữa chua nếp cẩm', 'Món ăn vặt', 25000)];
const HANG = [{ id: 1, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, gia_the: 199000, thu_tu: 1 }, { id: 2, ten: 'Kim Cương', phan_tram: 15, phan_tram_nhom_dac_biet: 8, gia_the: 499000, thu_tu: 2 }];
const DON = { ma: 'TQD41', ngay: BAY, tong: 81000, da_tra: 81000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', qr: null, tien_ve_cho_doi_soat: false };
const GIO = [{ ma: 'TLB', ten: 'Trà Lục Bảo', gia: 30000, so_luong: 2, ghi_chu: 'ít ngọt' }];

// Danh sách màn quét: [tên, đường dẫn, đã đăng nhập?, thao tác thêm (lớp phủ / bước)]. MỌI dòng của BANG (trừ /admin*) có ít nhất một màn — bài kiểm ở dưới.
const MAN = [
  ['trangchu', '/trangchu', true], ['trangchu-khach', '/trangchu', false],
  ['menu', '/menu', true], ['menu-nhom', '/menu/tra-dong-y', true],
  ['mon', '/mon/tra-luc-bao', true], ['mon-dai', '/mon/che-duong-nhan-tuyet-yen-nhua-dao-hat-sen-long-nhan', true],
  ['giohang', '/giohang', true], ['thanhtoan', '/thanhtoan', true], ['thanhtoan-pin', '/thanhtoan', true, 'pin'],['theodoi', '/don/TQD41', true],
  ['uudai', '/uudai', true], ['uudai-khach', '/uudai', false], ['hang', '/uudai/hang?h=1', true], ['thanhtoanthe', '/uudai/hang/thanhtoan?h=1&thang=12', true],
  ['vi', '/uudai/vi', true], ['vi-bang-nap', '/uudai/vi?nap=1', true], ['napvi', '/uudai/vi/nap?goi=1', true],
  ['doiqua', '/uudai/doi-qua', true], ['quatoi', '/uudai/qua', true], ['phieuqua', '/uudai/qua/Q1', true],
  ['taikhoan', '/taikhoan', true], ['thongtin', '/taikhoan/thongtin', true], ['matkhau', '/taikhoan/matkhau', true], ['nhapma', '/nhapma', true],
  ['donhang', '/taikhoan/donhang', true], ['don', '/taikhoan/donhang/TQD41', true], ['hotro', '/taikhoan/hotro', true],
  ['qr', '/mathanhvien', true], ['caiapp', '/cai-app', false], ['moibanbe', '/taikhoan/moiban', true], // KH-GT-1 (gộp 05.12) // KH-CAI-1 (gộp 05.12)
  ['chinhsach', '/chinh-sach-rieng-tu', false], ['xoatk', '/taikhoan/xoa', true], // KH-IOS-WEB-2 (bản 2 gộp 06.12)
  ['xoatkcong', '/xoa-tai-khoan', false], // KH-ANDROID-3 (26.12)
  ['dieukien', '/dieu-kien-giao-dich', false], // KH-DKGD (11.12)
  ['vetqd', '/ve-tu-quy-duong', false], // KH-PHAP-LY-1 (gộp 10.12) — thêm ở KH-HD-47 (bài này đỏ trên main từ PHAP-LY-1)
  ['thongbao', '/thongbao', true], ['thongbao-khach', '/thongbao', false], // KH-THONG-BAO (hộp tin 🔔 — ai cũng xem) — thêm ở KH-DON-4 (bài này đỏ trên main từ KH-THONG-BAO)
  ['tai', '/tai', false], ['thequa', '/uudai/thequa', false], ['thanhtoanqua', '/uudai/thequa/mua?menh=1', true], ['nhanqua', '/nhanqua', false], // KH-TAI-1, KH-QUA-1 (gộp 05.12)
  ['dangnhap', '/dangnhap', false], ['dangky-ma', '/dangnhap', false, 'ma'], ['dangky-thongtin', '/dangnhap', false, 'thongtin'],
  ['tracnghiem', '/tracnghiem', true], ['tracnghiemlam', '/tracnghiem/lam', true], ['tracnghiemketqua', '/tracnghiem/ketqua', true],
  ['kehoach', '/kehoach', true],
  ...['theomua', 'ngayle', 'saptoi', 'ngaycannho', 'vankhan', 'xeco', 'uongthuoc', 'chuky'].map((x) => [`tienich-${x}`, `/kehoach/${x}`, true]),
  ['vankhan-dip', '/kehoach/vankhan/DIP', true],
];

async function trinhDuyet(pw) {
  const { cssNhuApp } = require('./thu_KHMUA1b.js');
  const esbuild = require('esbuild');
  const goiApp = (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const { css } = await cssNhuApp();
  const URL0 = 'http://kh.test';
  const HTML = docTho('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const { MA_DIP } = await import(pathToFileURL(path.join(GOC, 'src/noiDung/vanKhan.js')).href);
  const dip = (Array.isArray(MA_DIP) ? MA_DIP : Object.keys(MA_DIP || {}))[0] || 'ram-thang-gieng';
  const DS = MAN.map(([ten, d, dn, buoc]) => [ten, d.replace('DIP', dip), dn, buoc]);
  const { DS_MAN, docDuongDan } = await import(pathToFileURL(path.join(GOC, 'src/duongDan.js')).href);
  const trangDaQuet = new Set(DS.map(([, d]) => docDuongDan(d).trang));
  const thieu = [...new Set(DS_MAN.map((e) => e.trang))].filter((x) => !trangDaQuet.has(x));
  k('A1 danh sách quét phủ MỌI trang của src/duongDan.js (trừ /admin)', thieu.length === 0, thieu.join(','));

  const ANH = process.env.LUU_ANH || '';
  const chup = !!ANH;
  if (chup) fs.mkdirSync(ANH, { recursive: true });
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });

  async function may(rong, { dn = true, chu = 100 } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    await ctx.clock.install({ time: new Date('2026-12-04T20:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript(({ dn, gio, chu }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-04');
      if (dn) localStorage.setItem('kh_token', 'tok-A');
      localStorage.setItem('kh_gio', JSON.stringify(gio));
    }, { dn, gio: GIO, chu });
    const loi = [];
    await ctx.route(`${URL0}/**`, async (r) => {
      const req = r.request(), p = new URL(req.url()).pathname, pt = req.method();
      const json = (st, o) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (p.startsWith('/api/nd/')) return json(200, { success: true, so_ban: 0, gia_tri: {} });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const d = p.slice('/api/kh'.length);
      if (d === '/gio-hoat-dong') return json(200, { success: true, bay_gio: BAY, dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
      if (d === '/hang') return json(200, { success: true, data: HANG });
      if (d === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (d === '/giao/cai-dat') return json(200, { success: true, mo: true, dang_nhan: true, gio_nhan: '', km_toi_da: 10, goi_y: false, chu_khong_hoan: 'Không hoàn tiền phí giao khi đơn đã đi.' });
      if (d === '/goi-nap') return json(200, { success: true, data: [{ ma: 1, ten: 'Gói 100K', tra: 100000, vao: 105000 }, { ma: 2, ten: 'Gói 1 triệu', tra: 1000000, vao: 1100000 }] });
      if (d === '/quang-cao') return json(200, { success: true, bay_gio: BAY, data: [{ id: 1, chu_dai: 'Mua 2 tặng 1 trà thảo mộc cả ngày hôm nay — chỉ tại quán', tieu_de: 'Trà mới', phu: 'Ngon', chu_nut: 'Xem', dich: '/menu', ma_mon: null, tu_gio: null, den_gio: null, uu_tien: 1 }] });
      if (d === '/chuong-trinh') return json(200, { success: true, data: [{ ma: 'SN', ten: 'Sinh nhật', mo_ta: 'Giảm 20% đơn trong tuần sinh nhật', loai: 'sinh_nhat', dang_bat: true }] });
      if (d === '/menu') return json(200, { success: true, data: MENU });
      if (d === '/thong-bao' || d === '/thong-bao/chung') return json(200, { success: true, data: [{ id: '41', nhom: 'uu_dai', tieu_de: 'Giờ vàng hôm nay giảm 30% toàn bộ trà thảo mộc Đông Y', noi_dung: 'Từ 14:00 đến 16:00 tại quán và trên App — áp dụng cho mọi hạng thẻ, không giới hạn số ly, mời bạn ghé quán', luc: BAY, het_han: null, mo: 'gio_vang' }] }); // KH-DON-4
      if (d === '/dang-nhap/xin-ma') return json(200, { success: true, lay_ma_tai_quay: false });
      if (d === '/dang-nhap/xac-minh') return json(400, { error: 'Bạn là khách mới — mời nhập tên', code: 'CAN_TEN' });
      if (!/tok-A/.test(req.headers().authorization || '')) return json(401, { error: 'Cần đăng nhập', code: 'KH_TOKEN_SAI' });
      if (d === '/toi') return json(200, { success: true, khach: { sdt: SDT, ten: 'Nguyễn Thị Phương Linh', ngay_tao: BAY, xung_ho: 'chi', dia_chi: '12 ngõ 74/3 Trường Chinh, Phường Khương Đình, Hà Nội', qr: 'QR', hang: { id: 1, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2027-01-15T23:59:59' }, so_du_vi: 1250000, co_mat_khau: true, co_pin: true } });
      if (d === '/diem') return json(200, { success: true, points: 1234, history: [] });
      if (d.startsWith('/voucher')) return json(200, { success: true, data: [], ma_khach_moi: [] });
      if (d.startsWith('/vi')) return json(200, { success: true, trang: 1, con_nua: false, data: [] });
      if (d === '/kho-qua') return json(200, { success: true, diem: 1234, data: [] });
      if (d === '/qua-cua-toi') return json(200, { success: true, data: [] });
      if (d === '/don' && pt === 'GET') return json(200, { success: true, trang: 1, con_nua: false, data: [DON] });
      if (d === '/don/TQD41') return json(200, { success: true, don: { ...DON, mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 2, don_gia: 30000, thanh_tien: 60000, ghi_chu: 'ít ngọt' }] } });
      if (d === '/gio/bao-gia') return json(200, { success: true, dong: [{ ma: 'TLB', so_luong: 2, don_gia: 30000, thanh_tien: 60000 }], tam_tinh: 60000, giam: [], phi_giao: 0, tong: 60000, ma_giam_loi: null, voucher_loi: [] });
      if (d === '/gia-han') return json(200, { success: true, token: 'tok-A', het_han: '2027-01-03T08:00:00' });
      return json(200, { success: true, data: [] });
    });
    const t = await ctx.newPage(); t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(5000);
    if (!chay) return { t, loi, dong: () => ctx.close() };
    try { return await chay(t); } finally { await ctx.close(); }
  }

  // Vùng cuộn ngang CÓ CHỦ Ý = bộ chọn có `overflow-x:auto|scroll` viết trong src/giaoDien/*.css (.filter-row, .ss-khung…). KHÔNG dùng overflow tính ra
  // của trình duyệt: `.screens{overflow-y:auto}` làm overflow-x tính ra auto → mọi phần tử trong màn bị miễn (lỗi agent soát bắt).
  const VUNG = fs.readdirSync(path.join(GOC, 'src/giaoDien')).filter((f) => f.endsWith('.css'))
    .flatMap((f) => [...doc('src/giaoDien/' + f).matchAll(/([^{}]+)\{[^}]*overflow-x\s*:\s*(?:auto|scroll)/g)].map((m) => m[1].trim()));
  k('A1 vùng cuộn ngang có chủ ý lấy từ CSS (đủ .filter-row, .ss-khung; không có .screens)', VUNG.includes('.filter-row') && VUNG.includes('.ss-khung') && !VUNG.some((s) => /\.screens|\.phone/.test(s)), VUNG.join(' | '));
  // "Chữ to" của máy (Android cỡ chữ / iOS Dynamic Type trong App): MỌI chữ to lên, kể cả cỡ viết bằng px — CSS của App gần như toàn px nên
  // html{font-size} không đủ (lỗi soát vòng 1). Nhân cỡ chữ TÍNH RA của mọi phần tử (đọc hết trước, rồi mới gán) — khung / ảnh giữ nguyên.
  const PHONG_CHU = (he) => {
    const ds = [...document.querySelectorAll('body *')].map((e) => [e, parseFloat(getComputedStyle(e).fontSize)]);
    for (const [e, f] of ds) if (f > 0) e.style.setProperty('font-size', `${(f * he).toFixed(2)}px`, 'important');
    return ds.length;
  };
  // Đo tràn ngang. Bỏ qua phần tử nằm TRONG vùng cuộn ngang có chủ ý và phần tử không nhìn thấy.
  const DO = (VUNG) => {
    const W = window.innerWidth;
    const cuonNgang = (e) => VUNG.some((s) => { const a = e.parentElement && e.parentElement.closest(s); return !!a; })
      || nenTrangTri(e);
    // Lớp nền trang trí (demo .aurora-bg: mây mờ cố ý lấn mép): tổ tiên không bấm được (pointer-events:none) TỰ CẮT (overflow hidden / clip) và nằm trọn trong màn.
    // .phone / .screens bấm được → thẻ tràn thật trong màn KHÔNG được miễn.
    function nenTrangTri(e) {
      for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (s.pointerEvents === 'none' && /hidden|clip/.test(s.overflowX) && a.getBoundingClientRect().right <= W + 1) return true;
      }
      return false;
    }
    const tenPt = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '');
    const ra = [];
    for (const e of document.querySelectorAll('body *')) {
      const r = e.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.right <= W + 1) continue;
      const cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || cs.display === 'contents' || +cs.opacity === 0) continue;
      if (r.left >= W) continue; // nằm hẳn ngoài màn (trang trượt chờ sẵn) — không ai thấy
      if (cuonNgang(e)) continue;
      ra.push(`${tenPt(e)} phải=${Math.round(r.right)}`);
    }
    // gọn: bỏ phần tử con khi cha đã nằm trong danh sách
    return { sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, W, sx: window.scrollX, tran: ra.slice(0, 12), soTran: ra.length };
  };
  const cho = async (t, ms = 700) => { await t.waitForSelector('.phone'); await t.waitForTimeout(ms); };
  // Mỗi cỡ (rộng × chữ) một cặp máy (đã / chưa đăng nhập) chạy SONG SONG; trong một máy đi lần lượt mọi màn (bộ kiểm cắt bài ở 120 giây).
  const CO = [360, 390, 430].flatMap((rong) => [100, 130].map((chu) => ({ rong, chu })));
  const quetCo = async ({ rong, chu }) => {
    const m = { true: await may(rong, { dn: true, chu }), false: await may(rong, { dn: false, chu }) };
    const ra = {};
    for (const [ten, d, dn, buoc] of DS) {
      const { t, loi } = m[dn];
      const loiTruoc = loi.length;
      ra[ten] = await (async () => {
          await t.goto(URL0 + d); await cho(t, 350);
          if (buoc === 'pin') {
            await t.locator('#checkout .switch').first().click().catch(() => {});
            await t.locator('#checkout .nut-dat').first().click().catch(() => {});
            if (!(await t.waitForSelector('.pin-pad', { timeout: 3000 }).then(() => true, () => false))) return { loi: 'không mở được bảng PIN' };
            await t.waitForTimeout(300);
          } else if (buoc) {
            await t.fill('#login #sdt', SDT).catch(() => {});
            await t.getByText('Nhận mã qua Zalo', { exact: true }).first().click().catch(() => {});
            const coMa = await t.waitForSelector('#login #ma', { timeout: 3000 }).then(() => true, () => false);
            if (buoc === 'thongtin' && coMa) {
              await t.fill('#login #ma', '123456').catch(() => {});
              await t.locator('#login .checkout-btn', { hasText: 'Xác nhận' }).click().catch(() => {});
            }
            await t.waitForTimeout(600);
            const toi = buoc === 'ma' ? coMa : (await t.locator('#login input:not(#sdt):not(#ma)').count()) > 0;
            if (!toi) return { loi: `không tới được bước "${buoc}" của Đăng ký` };
          }
          if (chu !== 100) { await t.evaluate(PHONG_CHU, chu / 100); await t.waitForTimeout(120); }
          const o = await t.evaluate(DO, VUNG);
          if (ten === 'trangchu') { // tự kiểm bộ đo: thẻ 420px trong màn (bị .phone cắt, scrollWidth không đổi) PHẢI bị bắt
            o.moi = await t.evaluate((V) => { const x = document.createElement('div'); x.id = 'thu-rong'; x.style.minWidth = `${innerWidth + 60}px`; x.style.height = '5px'; document.querySelector('.screens, .phone').appendChild(x); return V; }, VUNG).then((V) => t.evaluate(DO, V)).then((r) => r.soTran);
            await t.evaluate(() => document.getElementById('thu-rong').remove());
          }
          if (chup) await t.screenshot({ path: path.join(ANH, `${ten}_${rong}_${chu}.png`) });
          return { ...o, loiJs: loi.slice(loiTruoc)[0] };
        })().catch((e) => ({ loi: String(e && e.message).split('\n')[0] }));
    }
    await m.true.dong(); await m.false.dong();
    return ra;
  };
  const kqCo = await Promise.all(CO.map(quetCo));
  const bang = [];
  for (const [ten, d] of DS) {
    CO.forEach(({ rong, chu }, i) => {
      const kq = kqCo[i][ten];
      bang.push({ ten, d, rong, chu, ...kq });
      if (ten === 'trangchu') k(`A1 [${rong}px chữ ${chu}%] bộ đo tự kiểm: thẻ rộng hơn màn 60px chèn vào màn BỊ BẮT (dù .phone cắt mất)`, kq.moi > 0, kq.moi);
      const dung = !kq.loi && kq.sw <= kq.W && kq.soTran === 0;
      k(`A1 [${ten} ${rong}px chữ ${chu}%] không tràn ngang (scrollWidth ${kq.sw} ≤ ${kq.W}; ${kq.soTran ?? '?'} phần tử vượt mép phải)`, dung, kq.loi || (kq.tran || []).join(' · '));
    });
  }
  if (process.env.IN_BANG) fs.writeFileSync(process.env.IN_BANG, JSON.stringify(bang, null, 1));

  // A3 trong trình duyệt: giả "đang phóng 1,2 + lệch 40px" rồi phát visibilitychange (App quay lại) → được chuẩn lại; bình thường → không làm gì.
  const moPhong = (lech) => may(390, { dn: false }, async (t) => {
    await t.goto(URL0 + '/dangnhap'); await cho(t);
    return t.evaluate(async (lech) => {
      const ghi = [];
      const meta = document.querySelector('meta[name=viewport]'), goc = meta.getAttribute('content');
      new MutationObserver(() => ghi.push(['meta', meta.getAttribute('content')])).observe(meta, { attributes: true });
      const cuon = window.scrollTo; window.scrollTo = (...a) => { ghi.push(['cuon', ...a]); return cuon.apply(window, a); };
      if (lech) {
        Object.defineProperty(window, 'scrollX', { configurable: true, get: () => 40 });
        Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => ({ scale: 1.2, addEventListener() {}, removeEventListener() {} }) });
      }
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
      document.dispatchEvent(new Event('visibilitychange'));
      window.dispatchEvent(new Event('pageshow')); // khung App iPhone phát thêm pageshow (ra_soat.md) — hai lần gọi nối nhau
      await new Promise((x) => setTimeout(x, 300));
      return { ghi, goc, cuoi: meta.getAttribute('content') };
    }, lech);
  });
  const a = await moPhong(true);
  k('A3 Chromium: quay lại App khi đang phóng 1,2 + lệch 40px → cuộn về x = 0', a.ghi.some((g) => g[0] === 'cuon' && g[1] === 0), JSON.stringify(a.ghi));
  k('A3 Chromium: … và thẻ meta tạm có maximum-scale=1 rồi trả lại đúng như cũ', a.ghi.some((g) => g[0] === 'meta' && /maximum-scale=1/.test(g[1])) && a.cuoi === a.goc, JSON.stringify(a));
  const b = await moPhong(false);
  k('A3 Chromium: quay lại App khi bình thường → KHÔNG cuộn, KHÔNG đổi thẻ meta', b.ghi.length === 0, JSON.stringify(b.ghi));
  const ta = await may(390, { dn: false }, async (t) => { await t.goto(URL0 + '/dangnhap'); await cho(t); return t.evaluate(() => { const s = getComputedStyle(document.documentElement); return { ta: s.touchAction, tsa: s.webkitTextSizeAdjust || s.textSizeAdjust }; }); });
  k('A2 Chromium: html có touch-action: manipulation (chặn chạm đúp phóng to)', ta.ta === 'manipulation', JSON.stringify(ta));
  await trinh.close();
}
