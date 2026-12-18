#!/usr/bin/env node
// THỬ KH-TAI-1 — trang /tai: MỘT mã QR thông minh trên hoá đơn (tải App + nhận điểm của đơn vừa mua).
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần nhanhTai / laKhungIphone (src/caiApp.js), bảng đường dẫn, danh mục, đọc nguồn (MỘT nơi đọc ?ma=, không lưu mã máy).
// Phần 2: App thật trong Chromium (Playwright; không có / KHONG_TRINH_DUYET=1 → in "BỎ QUA", không tính ca): POS giả bằng page.route, đồng hồ giả 05.12.2026 09:00 giờ VN.
// Chạy: node cong_cu/thu_KHTAI1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch(() => null);
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
// Khớp nguồn trên code ĐÃ BỎ chú thích: chữ nằm trong chú thích không làm bài xanh.
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const code = (f) => boChuThich(doc(f));
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };
const lietKe = (d) => fs.readdirSync(path.join(GOC, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lietKe(path.join(d, e.name)) : [path.join(d, e.name)]));

// UA thật (rút gọn phần phiên bản không ảnh hưởng nhận dạng) — cùng bộ với thu_KHCAI1.js.
const UA = {
  chromeAndroid: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  samsung: 'Mozilla/5.0 (Linux; Android 13; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36',
  androidWebView: 'Mozilla/5.0 (Linux; Android 13; SM-A546E Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36',
  safari17: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  safariIpad: 'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
  chromeIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.153 Mobile/15E148 Safari/604.1',
  zaloIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo/23.12.1 ZaloTheme/light',
  zaloAndroid: 'Mozilla/5.0 (Linux; Android 13; SM-A546E Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 ZaloTheme/light Zalo/23.12.1',
  facebookIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/460.0.0.0;FBBV/1;FBDV/iPhone14,5]',
  khungApp: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  chromeMay: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  safariMac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
};
const LINK_AS = 'https://apps.apple.com/vn/app/tu-quy-duong/id1234567890';
const NHOM = 'Trang /tai (mã QR hoá đơn)';

(async () => {
  const CA = await nap('src/caiApp.js'), ND = await nap('src/noiDung/nd.js'), DM = await nap('src/noiDung/nd/index.js'), DD = await nap('src/duongDan.js'), MN = await nap('src/noiDung/manNhom.js');
  const HN = require('./ha_no_chu.js');

  console.log('A2 — nhanhTai (hàm thuần, UA thật)');
  const N = (ua, o = {}, link = '') => (CA && CA.nhanhTai && CA.loaiMay
    ? CA.nhanhTai({ loai: CA.loaiMay({ ua, coHop: false, daCai: false, chamDuoc: false, ...o }), ua, chamDuoc: !!o.chamDuoc, linkAppStore: link }) : undefined);
  k('A2 Android: Chrome có sự kiện cài / chưa có, Samsung → android', N(UA.chromeAndroid, { coHop: true }) === 'android' && N(UA.chromeAndroid) === 'android' && N(UA.samsung) === 'android');
  k('A2 iPhone Safari / iPad / Chrome iOS KHÔNG có link App Store → ios-web', [UA.safari17, UA.safariIpad, UA.chromeIos].every((u) => N(u) === 'ios-web'));
  k('A2 iPhone Safari / iPad / Chrome iOS CÓ link App Store → ios-appstore', [UA.safari17, UA.safariIpad, UA.chromeIos].every((u) => N(u, {}, LINK_AS) === 'ios-appstore'));
  k('A2 link sai dạng (không phải https://apps.apple.com/…) → coi như trống → ios-web', ['https://evil.example/apps.apple.com/', 'http://apps.apple.com/x', 'javascript:alert(1)', ' ', null, undefined].every((l) => N(UA.safari17, {}, l) === 'ios-web'));
  k('A2 khung App iPhone (UA iPhone không có Safari/) → trong-app, dù có / không link', N(UA.khungApp) === 'trong-app' && N(UA.khungApp, {}, LINK_AS) === 'trong-app');
  k('A2 PWA / App đã cài (standalone) ở Android, iPhone → trong-app', N(UA.chromeAndroid, { daCai: true }) === 'trong-app' && N(UA.safari17, { daCai: true }, LINK_AS) === 'trong-app');
  k('A2 (luật KH-CAI-2) máy tính, Safari Mac → khac (không nút cài); WebView Android của app khác → nho (nút Cài App mở bảng Mở bằng trình duyệt)', [UA.chromeMay, UA.safariMac].every((u) => N(u, {}, LINK_AS) === 'khac') && N(UA.androidWebView, {}, LINK_AS) === 'nho');
  k('A2 (luật KH-CAI-2) Zalo / Facebook: Android → nho; iPhone có link App Store → ios-appstore, chưa có link → nho', N(UA.zaloAndroid, {}, LINK_AS) === 'nho' && [UA.zaloIos, UA.facebookIos].every((u) => N(u, {}, LINK_AS) === 'ios-appstore' && N(u) === 'nho'));
  k('A2 UA rỗng / thiếu → khac', N('') === 'khac' && N(undefined) === 'khac');
  const KI = (ua, loai) => (CA && CA.laKhungIphone ? CA.laKhungIphone(ua, loai) : undefined);
  k('A2 App chạy trên iPad (iPadOS giả UA Macintosh, cảm ứng) → trong-app; Mac không cảm ứng → khac', N(UA.safariMac.replace(' Version/17.5 Safari/605.1.15', ''), { chamDuoc: true }) === 'trong-app' && N(UA.safariMac.replace(' Version/17.5 Safari/605.1.15', '')) === 'khac' && N(UA.safariMac, { chamDuoc: true }) === 'ios-web');
  k('A2 laKhungIphone: chỉ khi UA iPhone / iPad / iPod mà loại máy = khong', KI(UA.khungApp, 'khong') === true && KI(UA.safari17, 'ios-safari') === false && KI(UA.chromeMay, 'khong') === false && KI('', 'khong') === false && KI(undefined, 'khong') === false);

  console.log('A1 — đường dẫn /tai');
  await thu('A1 duongDan', async () => {
    const r1 = DD.docDuongDan('/tai'), r2 = DD.docDuongDan('/tai?ma=ABC&x=1'), r3 = DD.docDuongDan('/Tai/');
    k('A1 /tai mở trang tai, KHÔNG cần đăng nhập, không đổi tab; mã KHÔNG nằm trong đường dẫn chuẩn (không rò sang tiep= của đăng nhập)', [r1, r2, r3].every((r) => r.trang === 'tai' && !r.canDN && r.tab === null) && r1.chuan === '/tai' && r2.chuan === '/tai' && r3.chuan === '/tai', JSON.stringify([r1.trang, r2.chuan]));
    k('A1 taoDuongDan("tai") = /tai; có trong DS_MAN (Đi tới màn ở /admin); tên tab', DD.taoDuongDan('tai') === '/tai' && DD.DS_MAN.some((e) => e.trang === 'tai') && /Tải App/.test(DD.tieuDeTrang('tai') || ''), String(DD.tieuDeTrang && DD.tieuDeTrang('tai')));
    k('A1 các đường dẫn cũ không đổi: /cai-app, /uudai, /trangchu', DD.docDuongDan('/cai-app').trang === 'caiapp' && DD.docDuongDan('/uudai').trang === 'uudai' && DD.docDuongDan('/trangchu').trang === 'trangchu');
  });

  console.log('A1 — đọc nguồn: MỘT nơi đọc mã, không lưu mã');
  const ap = code('src/App.jsx'), tai = code('src/pages/TaiApp.jsx'), cs = code('src/caiApp.js');
  const khoiMa = (/function docVaXoaMaTrenDiaChi\(\) \{[\s\S]*?\n\}/.exec(ap) || [''])[0];
  const dangDoc = /docMaTuDiaChi\(|URLSearchParams|searchParams|\.(?:get|has)\(\s*['"]ma['"]\s*\)/;
  const ngoai = lietKe('src').filter((f) => /\.(js|jsx)$/.test(f) && !/^src[\\/](maBill\.js|App\.jsx|luongDangNhap\.js)$/.test(f.replace(/\\/g, '/')) && !/^src[\\/]noiDung[\\/]/.test(f)).filter((f) => /docMaTuDiaChi\(|\.(?:get|has)\(\s*['"]ma['"]\s*\)/.test(code(f)));
  // luongDangNhap.js được miễn: KH-GT-1 docMaLinkMoi đọc MÃ GIỚI THIỆU của link /moi (không phải mã hoá đơn) — chat gộp 05.12.
  k('A1 `docMaTuDiaChi(` chỉ ở App.jsx — đúng HAI chỗ: địa chỉ lúc mở trang + moDuongKhung của App iPhone (KH-IOS-WEB-1, gộp 05.12); không tệp nào khác trong src/ đọc tham số ma của địa chỉ', (ap.match(/docMaTuDiaChi\(/g) || []).length === 2 && ngoai.length === 0, ngoai.join(','));
  k('A1 (luật KH-NHAP-MA-2) App.jsx: docVaXoaMaTrenDiaChi vẫn xoá ?ma= bằng replaceState và có nhánh /tai (ở lại /tai); link khác → /nhapma (không còn /uudai)', /replaceState/.test(khoiMa) && /'\/tai'/.test(khoiMa) && /'\/nhapma'/.test(khoiMa) && !/'\/uudai'/.test(khoiMa), khoiMa.slice(0, 200));
  k('A1/D2 App.jsx: nhánh /tai vẫn xoá mã khỏi thanh địa chỉ — dựng đích bằng boMaKhoiDiaChi (không ghép window.location.search nguyên)', /'\/tai'\s*\+\s*boMaKhoiDiaChi\(/.test(khoiMa) && !/'\/tai'\s*\+\s*window\.location\.search/.test(khoiMa));
  const luuMa = lietKe('src').filter((f) => /\.(js|jsx)$/.test(f)).filter((f) => /(?:localStorage|sessionStorage|document\.cookie)[^;\n]*\b(?:MA_TU_LINK|maCho|maSan|docMaTuDiaChi)\b|\b(?:MA_TU_LINK|maCho|maSan|docMaTuDiaChi)\b[^;\n]*(?:localStorage|sessionStorage|document\.cookie)/.test(code(f)));
  k('A1/§7 mã hoá đơn chỉ ở bộ nhớ trang: KHÔNG tệp nào trong src/ ghi MA_TU_LINK / maCho / maSan ra localStorage / sessionStorage / cookie', lietKe('src').length > 100 && luuMa.length === 0, luuMa.join(','));
  k('A1 App.jsx: nhập TaiApp + MỘT dòng <TaiApp … ma={maCho} /> cho trang tai', (ap.match(/<TaiApp /g) || []).length === 1 && /import TaiApp from '\.\/pages\/TaiApp\.jsx'/.test(ap) && /trang === 'tai' && <TaiApp [^>]*ma=\{maCho\}/.test(ap));
  k('A1 TaiApp.jsx: nhận mã từ props (không tự đọc địa chỉ), KHÔNG lưu mã (localStorage / sessionStorage / cookie)', tai.length > 400 && !dangDoc.test(tai) && !/location\.search|location\.href\s*=\s*[^l]|localStorage|sessionStorage|document\.cookie/.test(tai.replace(/location\.href = [^;]*;/g, '')));
  k('A2 TaiApp.jsx gọi hàm cài của KH-CAI-1 (dungCaiApp → chamVao) + nhanhTai; KHÔNG tự viết beforeinstallprompt / prompt() / Capacitor', /dungCaiApp\(/.test(tai) && /chamVao/.test(tai) && /nhanhTai\(/.test(tai) && !/beforeinstallprompt|\.prompt\(|Capacitor|iphone\.js/.test(tai));
  k('A2 caiApp.js: nhanhTai / laKhungIphone là hàm thuần (không DOM, không window), không đụng Capacitor', /export function nhanhTai/.test(cs) && /laKhungIphone/.test(cs) && !/Capacitor/.test(cs));

  console.log('A4 — danh mục + manNhom + K10 + K9');
  const loi = ND && DM ? ND.kiemDanhMuc(DM.DANH_MUC || []) : ['không nạp được danh mục'];
  k('A4 danh mục hợp lệ (kiemDanhMuc)', loi.length === 0, loi.slice(0, 3).join(' | '));
  const nhom = DM ? (DM.DANH_MUC || []).filter((m) => m.man === NHOM) : [];
  const khoaNhom = new Set(nhom.map((m) => m.khoa));
  k('A4 có nhóm man "Trang /tai (mã QR hoá đơn)" ≥ 14 mục; khoá bắt đầu tai. / hien.tai. (trừ tên tab tieuDe.tai)', nhom.length >= 14 && nhom.every((m) => /^(tai|hien\.tai)\./.test(m.khoa) || m.khoa === 'tieuDe.tai'), `số mục ${nhom.length}`);
  k('A4 hien.tai.ma + hien.tai.moi là mục battat mặc định true', ['hien.tai.ma', 'hien.tai.moi'].every((x) => { const m = nhom.find((y) => y.khoa === x); return m && m.loai === 'battat' && m.macDinh === true; }));
  const FILES = ['src/pages/TaiApp.jsx'];
  const nguon = FILES.map(code).join('\n');
  const dungKhoa = new Set([...nguon.matchAll(/['"`]((?:tai|hien\.tai|tieuDe)\.[\w.]+)['"`]/g)].map((m) => m[1]));
  const thieu = [...dungKhoa].filter((x) => !khoaNhom.has(x)), thua = [...khoaNhom].filter((x) => !dungKhoa.has(x) && x !== 'tieuDe.tai');
  k('A4 mọi khoá tai.* dùng trong màn đều có trong danh mục (và ngược lại: không mục chết)', dungKhoa.size >= 12 && thieu.length === 0 && thua.length === 0, `thiếu: ${thieu.join(',')} · thừa: ${thua.join(',')}`);
  k('A4 màn đọc qua nd() / ndHien() / ndAnh() + gắn data-nd (ndDau / Chu)', /ndHien\('hien\.tai\.ma'\)/.test(nguon) && /ndHien\('hien\.tai\.moi'\)/.test(nguon) && /ndAnh\(/.test(nguon) && /ndDau\(/.test(nguon));
  k('A4 manNhom: tuyến tai gắn nhóm "Trang /tai (mã QR hoá đơn)" + "Cài App" (chỗ sửa link App Store)', !!MN && Array.isArray(MN.NHOM_THEO_TRANG && MN.NHOM_THEO_TRANG.tai) && MN.NHOM_THEO_TRANG.tai.includes(NHOM) && MN.NHOM_THEO_TRANG.tai.includes('Cài App'));
  const tim = MN && MN.timChu && DM ? MN.timChu(DM.DANH_MUC, 'Sao chép mã').map((m) => m.khoa) : [];
  k('A4 tới được ở /admin: "Chữ của màn này" (tuyến tai) liệt kê nhóm /tai trước; ô "Tìm chữ" tìm ra tai.ma.sao + tai.nut.cai; "Đi tới màn" có tab "Tải App"', !!MN && MN.nhomCuaTrang('tai')[0] === NHOM && tim.includes('tai.ma.sao') && !!MN.timChu(DM.DANH_MUC, 'Cài App Tứ Quý', (m) => m.macDinh).find((m) => m.khoa === 'tai.nut.cai') && khoaNhom.has('tieuDe.tai'), tim.join(','));
  const cung = ['src/pages/TaiApp.jsx'].map((f) => [f, HN.demChuCung(doc(f))]).filter(([, n]) => n > 0);
  k('A4/K10 tệp mới 0 chữ tiếng Việt viết thẳng', cung.length === 0 && doc('src/pages/TaiApp.jsx').length > 400, cung.map(([f, n]) => `${f} ${n}`).join(' · '));
  const css = doc('src/giaoDien/tai_app.css'), demo = doc('thiet_ke/app_kh_demo.html').toLowerCase();
  k('K9 tai_app.css: mọi màu #hex có trong demo; mọi lớp bắt đầu tai-', css.length > 300 && (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).every((h) => demo.includes(h.toLowerCase())) && (css.match(/^\.[\w-]+/gm) || []).every((c) => /^\.tai-/.test(c)), 'css ' + css.length);

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } } // CLAUDE.md §9
  if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này (hoặc KHONG_TRINH_DUYET=1) — các ca trình duyệt CHƯA chạy');
  else await trinhDuyet(pw);

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const kq = esbuild.buildSync({
    entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = doc('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const LM = await nap('src/luuMay.js');
  const SDT = '0901234567', GOC_URL = 'http://kh.test';
  const trinh = await pw.chromium.launch();
  const MOC_GIO = '2026-12-05T02:00:00Z'; // = 09:00 ngày 5.12.2026 giờ VN

  // o: ua, hop ('accepted' | null — sự kiện beforeinstallprompt bắn sau lần vẽ đầu), standalone, token, rong, luu (ghi đè localStorage), clip ('ghi' | 'loi' | 'khong' — cách giả navigator.clipboard)
  async function ca(ten, { rong = 390, ua = UA.chromeAndroid, hop = null, standalone = false, token = false, luu = {}, clip = 'ghi' } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, userAgent: ua, baseURL: GOC_URL });
    const t = await ctx.newPage(), loi = [];
    t.on('pageerror', (e) => loi.push(e.message));
    await t.addInitScript(({ luu: ls }) => { try { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(ls)) localStorage.setItem(x, v); } } catch { /* about:blank sau Back: không có kho */ } },
      { luu: { kh_ngay_man_dau: '2026-12-05', ...(token ? { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT) } : {}), ...luu } });
    await t.addInitScript(({ hop: h, standalone: st, clip: cl }) => {
      if (st) { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode:\s*standalone/.test(q) ? { matches: true, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false } : mm(q)); }
      window.__prompt = 0; window.__clip = null; window.__veDau = null; window.__tungCoTai = false;
      const dat = (v) => Object.defineProperty(navigator, 'clipboard', { value: v, configurable: true });
      if (cl === 'ghi') dat({ writeText: (x) => { window.__clip = x; return Promise.resolve(); } });
      else if (cl === 'loi') dat({ writeText: () => Promise.reject(new Error('NotAllowed')) });
      else dat(undefined);
      window.__bao = (kq) => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.__prompt++; return Promise.resolve(); }; e.userChoice = Promise.resolve({ outcome: kq }); window.dispatchEvent(e); return e.defaultPrevented; };
      // Ghi lại: địa chỉ ở LẦN VẼ ĐẦU của React; và trang /tai có TỪNG hiện ra không (nhánh "trong App" không được nháy lời mời).
      const mo = new MutationObserver(() => {
        const r = document.getElementById('root');
        if (r && r.firstChild && window.__veDau === null) { window.__veDau = location.pathname + location.search; if (h) window.__bao(h); }
        if (document.querySelector('.tai-trang')) window.__tungCoTai = true;
      });
      mo.observe(document, { childList: true, subtree: true });
    }, { hop, standalone, clip });
    await t.clock.install({ time: new Date(MOC_GIO) });
    await t.route('https://apps.apple.com/**', (r) => r.fulfill({ contentType: 'text/html', body: '<title>App Store</title>' }));
    await t.route(`${GOC_URL}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname, json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
      if (p === '/api/kh/toi') return json(200, { khach: { sdt: SDT, ten: 'Anh Linh', xung_ho: 'anh', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    try { await chay(t, loi, ctx); } catch (e) { k(`[${ten}] ca dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
  }
  const mo = async (t, duong, sel = '.tai-trang') => { await t.goto(GOC_URL + duong); await t.waitForSelector('.phone'); await t.locator(sel).first().waitFor({ timeout: 3000 }).catch(() => {}); await t.waitForTimeout(100); };
  const dem = (t, sel) => t.locator(sel).count();
  const chu = (t, sel) => t.locator(sel).first().textContent({ timeout: 1500 }).catch(() => null);
  const diaChi = (t) => t.evaluate(() => location.pathname + location.search);
  const tuKhoa = (gt) => ({ kh_nd_ban: JSON.stringify({ so_ban: 1, gia_tri: gt }) });
  const chiPath = async (t) => new URL(t.url()).pathname;

  await ca('Android /tai?ma=ABC', { hop: 'accepted' }, async (t, loi) => {
    await mo(t, '/tai?ma=ABC');
    const ve = await t.evaluate(() => window.__veDau);
    k('A1 /tai?ma=ABC: ở LẦN VẼ ĐẦU địa chỉ đã là /tai (mã xoá trước khi vẽ, không bị đẩy sang /uudai)', ve === '/tai', String(ve));
    k('A1 sau khi vẽ địa chỉ vẫn /tai, không còn ?ma=', (await diaChi(t)) === '/tai', await diaChi(t));
    k('K1 Android có mã: nút "Cài App Tứ Quý Đường" + nút phụ "Nhận điểm ngay trên web"; KHÔNG khối mã to', (await chu(t, '.tai-nut')) === 'Cài App Tứ Quý Đường' && (await chu(t, '.tai-web')) === 'Nhận điểm ngay trên web' && (await dem(t, '.tai-ma')) === 0 && (await dem(t, '.tai-nut')) === 1);
    await t.locator('.tai-nut').click();
    k('A2 bấm Cài App → hộp cài của Android (prompt() ĐÚNG 1 lần) — dùng lại hàm của KH-CAI-1', (await t.evaluate(() => window.__prompt)) === 1);
    const kho = await t.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
    k('A1 mã KHÔNG được lưu vào localStorage / sessionStorage', !/ABC/.test(kho), kho.slice(0, 200));
    await t.reload(); await t.locator('.tai-trang').waitFor({ timeout: 3000 });
    k('A1 tải lại: vẫn /tai (mở thẳng đúng), lời mời tải App còn, chỉ không còn mã → nút phụ "Mở App bản web"', (await diaChi(t)) === '/tai' && (await dem(t, '.tai-nut')) === 1 && (await chu(t, '.tai-web')) === 'Mở App bản web');
    k('A1 không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('Android: Back / Tiến', { hop: 'accepted' }, async (t) => {
    await mo(t, '/tai'); await t.locator('.tai-web').click(); await t.waitForURL('**/trangchu', { timeout: 3000 }).catch(() => {});
    const toi = await chiPath(t); await t.goBack(); await t.locator('.tai-trang').waitFor({ timeout: 3000 }).catch(() => {});
    const lui = await chiPath(t); await t.goForward(); await t.waitForTimeout(150);
    k('A1 không mã: /tai → "Mở App bản web" → /trangchu; Back → /tai; Tiến → /trangchu', toi === '/trangchu' && lui === '/tai' && (await chiPath(t)) === '/trangchu', `${toi} ${lui}`);
  });
  await ca('Android: mã sai dạng', { hop: 'accepted' }, async (t) => {
    await mo(t, '/tai?ma=!!');
    k('A1 ?ma=!! (sai dạng) → coi như không có mã: /tai sạch, nút phụ "Mở App bản web"', (await diaChi(t)) === '/tai' && (await chu(t, '.tai-web')) === 'Mở App bản web' && (await dem(t, '.tai-ma')) === 0);
  });
  await ca('Android: /Tai/ viết hoa + dấu gạch cuối', { hop: 'accepted' }, async (t) => {
    await mo(t, '/Tai/?ma=ABC');
    k('A1 /Tai/?ma=ABC (docDuongDan chấp nhận) cũng ở lại /tai, mã xoá khỏi thanh địa chỉ, KHÔNG bị đẩy sang /uudai', (await chiPath(t)) === '/tai' && !t.url().includes('ma=') && (await chu(t, '.tai-web')) === 'Nhận điểm ngay trên web', t.url());
  });
  await ca('Android đã đăng nhập → Nhận điểm', { token: true }, async (t) => {
    await mo(t, '/tai?ma=ABC'); await t.locator('.tai-web').click(); await t.waitForURL('**/nhapma', { timeout: 3000 }).catch(() => {});
    await t.locator('#nmb-o').waitFor({ timeout: 4000 }).catch(() => {});
    k('A1 bấm "Nhận điểm ngay trên web" → /nhapma (luật KH-NHAP-MA-2), ô mã điền sẵn ABC (đúng luồng mã hoá đơn sẵn có — maCho → maSan)', (await chiPath(t)) === '/nhapma' && (await t.locator('#nmb-o').inputValue().catch(() => null)) === 'ABC', `${await chiPath(t)}`);
    await t.goBack(); await t.locator('.tai-trang').waitFor({ timeout: 3000 }).catch(() => {});
    k('A1 Back từ /nhapma về /tai', (await chiPath(t)) === '/tai');
  });
  await ca('Android chưa đăng nhập → Nhận điểm', {}, async (t) => {
    await mo(t, '/tai?ma=ABC'); await t.locator('.tai-web').click(); await t.waitForURL('**/dangnhap**', { timeout: 3000 }).catch(() => {});
    k('K5 chưa đăng nhập: bấm Nhận điểm → /dangnhap?tiep=/nhapma (luồng sẵn có, không mất mã)', (await chiPath(t)) === '/dangnhap' && /tiep=%2Fnhapma|tiep=\/nhapma/.test(t.url()), t.url());
  });
  await ca('iPhone Safari + link App Store', { ua: UA.safari17, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t, loi) => {
    await mo(t, '/tai?ma=ABC');
    const x = await t.evaluate(() => ({ ma: document.querySelector('.tai-ma-so')?.textContent, sao: document.querySelector('.tai-sao')?.textContent, nut: document.querySelector('.tai-nut')?.textContent, huong: document.querySelector('.tai-ma-huong')?.textContent, soNutCai: document.querySelectorAll('.tai-nut').length }));
    k('K1 iPhone có link: hiện MÃ TO "ABC" + nút "Sao chép mã" + câu "Mở App → Nhận điểm → dán mã" + nút "Tải trên App Store"', x.ma === 'ABC' && x.sao === 'Sao chép mã' && x.nut === 'Tải trên App Store' && /Mở App.*Nhận điểm.*dán mã/.test(x.huong || '') && x.soNutCai === 1, JSON.stringify(x));
    const co = await t.evaluate(() => { const m = document.querySelector('.tai-ma-so'); return m ? parseFloat(getComputedStyle(m).fontSize) : 0; });
    k('K1 mã hiện TO (≥ 26px) — khách đọc / chép được từ xa', co >= 26, 'cỡ ' + co);
    await t.locator('.tai-sao').click();
    k('A3 Sao chép mã: navigator.clipboard.writeText("ABC") → nút đổi "Đã sao chép ✓"', (await t.evaluate(() => window.__clip)) === 'ABC' && (await chu(t, '.tai-sao')) === 'Đã sao chép ✓' && (await dem(t, '.tai-ma input')) === 0);
    await t.locator('.tai-nut').click(); await t.waitForURL(LINK_AS, { timeout: 4000 }).catch(() => {});
    k('A2 bấm "Tải trên App Store" → đi tới link App Store (hàm chamVao của KH-CAI-1)', t.url() === LINK_AS, t.url());
    k('A1 không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  for (const [ten, clip] of [['clipboard ném lỗi', 'loi'], ['không có navigator.clipboard', 'khong']]) {
    await ca(`iPhone: ${ten}`, { ua: UA.safari17, clip, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t) => {
      await mo(t, '/tai?ma=ABC'); await t.locator('.tai-sao').click(); await t.locator('.tai-ma input').waitFor({ timeout: 2000 }).catch(() => {});
      const x = await t.evaluate(() => { const i = document.querySelector('.tai-ma input'); return i ? { v: i.value, ro: i.readOnly, a: i.selectionStart, b: i.selectionEnd, nut: document.querySelector('.tai-sao')?.textContent } : null; });
      k(`A3 ${ten}: hiện ô chữ chỉ-đọc chứa ABC, CHỌN SẴN toàn bộ; nút KHÔNG đổi "Đã sao chép"`, !!x && x.v === 'ABC' && x.ro === true && x.a === 0 && x.b === 3 && !/Đã sao chép/.test(x.nut || ''), JSON.stringify(x));
    });
  }
  await ca('iPhone Safari chưa có link App Store', { ua: UA.safari17 }, async (t) => {
    await mo(t, '/tai?ma=ABC', '.tai-web');
    k('K1 iPhone chưa có link: KHÔNG mã to, KHÔNG nút App Store / cài; chỉ nút "Mở App bản web"', (await dem(t, '.tai-ma')) === 0 && (await dem(t, '.tai-nut')) === 0 && (await chu(t, '.tai-web')) === 'Mở App bản web' && (await dem(t, '.tai-trang button')) === 1);
  });
  await ca('iPhone Safari chưa có link, đăng nhập', { ua: UA.safari17, token: true }, async (t) => {
    await mo(t, '/tai?ma=ABC', '.tai-web'); await t.locator('.tai-web').click(); await t.waitForURL('**/nhapma', { timeout: 3000 }).catch(() => {});
    await t.locator('#nmb-o').waitFor({ timeout: 4000 }).catch(() => {});
    k('K1 "Mở App bản web" (iPhone chưa có link) → thẳng Nhận điểm, mã ABC điền sẵn', (await chiPath(t)) === '/nhapma' && (await t.locator('#nmb-o').inputValue().catch(() => null)) === 'ABC');
  });
  await ca('iPhone + link, không có mã', { ua: UA.safari17, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t) => {
    await mo(t, '/tai');
    k('K1 không mã: chỉ lời mời tải — KHÔNG khối mã; nút "Tải trên App Store" + "Mở App bản web"', (await dem(t, '.tai-ma')) === 0 && (await chu(t, '.tai-nut')) === 'Tải trên App Store' && (await chu(t, '.tai-web')) === 'Mở App bản web');
  });
  await ca('Tắt khối ở /admin', { ua: UA.safari17, luu: tuKhoa({ 'cai.appStore': LINK_AS, 'hien.tai.ma': false }) }, async (t) => {
    await mo(t, '/tai?ma=ABC');
    k('A4 hien.tai.ma tắt → mất khối mã to + sao chép; nút App Store còn', (await dem(t, '.tai-ma')) === 0 && (await dem(t, '.tai-nut')) === 1);
  });
  await ca('Tắt nút mời ở /admin', { ua: UA.safari17, luu: tuKhoa({ 'cai.appStore': LINK_AS, 'hien.tai.moi': false }) }, async (t) => {
    await mo(t, '/tai?ma=ABC');
    k('A4 hien.tai.moi tắt → mất nút App Store; mã to + nút vào web còn (khách không bị kẹt)', (await dem(t, '.tai-nut')) === 0 && (await dem(t, '.tai-ma')) === 1 && (await dem(t, '.tai-web')) === 1);
  });
  await ca('Máy tính', { ua: UA.chromeMay, rong: 1100 }, async (t) => {
    await mo(t, '/tai?ma=ABC');
    k('K1 máy tính: không nút cài; chỉ "Nhận điểm ngay trên web"', (await dem(t, '.tai-nut')) === 0 && (await chu(t, '.tai-web')) === 'Nhận điểm ngay trên web');
  });
  await ca('Zalo', { ua: UA.zaloIos, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t) => {
    await mo(t, '/tai?ma=ABC');
    k('A2 (luật KH-CAI-2) trong Zalo iPhone, quán có link App Store: có nút App Store; vẫn "Nhận điểm ngay trên web"', (await dem(t, '.tai-nut')) === 1 && (await chu(t, '.tai-web')) === 'Nhận điểm ngay trên web');
  });
  for (const [ten, o] of [['App iPhone (khung)', { ua: UA.khungApp, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }], ['PWA đã cài (Android)', { standalone: true }], ['PWA đã cài (iPhone)', { ua: UA.safari17, standalone: true }]]) {
    await ca(`${ten} + mã`, { token: true, ...o }, async (t, loi) => {
      await mo(t, '/tai?ma=ABC', '#nmb-o'); await t.waitForURL('**/nhapma', { timeout: 3000 }).catch(() => {});
      k(`A2 ${ten}: /tai?ma=ABC → thẳng Nhập mã hoá đơn (/nhapma — luật KH-NHAP-MA-2), mã ABC điền sẵn; KHÔNG TỪNG hiện lời mời tải`, (await chiPath(t)) === '/nhapma' && (await t.locator('#nmb-o').inputValue().catch(() => null)) === 'ABC' && !(await t.evaluate(() => window.__tungCoTai)), `${await chiPath(t)} nháy=${await t.evaluate(() => window.__tungCoTai)}`);
      const soMuc = await t.evaluate(() => history.length); // about:blank + trang đã thay chỗ = 2 (chuyển bằng đẩy thêm lịch sử → 3)
      await t.goBack(); await t.waitForTimeout(200);
      k(`A1 ${ten}: Back không kẹt ở /tai (đã thay chỗ chứ không thêm lịch sử: ${soMuc} mục)`, soMuc <= 2 && (await chiPath(t)) !== '/tai' && !(await t.evaluate(() => window.__tungCoTai)));
      k(`A1 ${ten}: không lỗi trang`, loi.length === 0, loi.join(' | '));
    });
  }
  await ca('trong App, chưa đăng nhập, có mã', { ua: UA.khungApp }, async (t) => {
    await mo(t, '/tai?ma=ABC', '.screen.active'); await t.waitForURL('**/dangnhap**', { timeout: 3000 }).catch(() => {});
    k('K5 trong App + chưa đăng nhập + có mã: /tai → /dangnhap?tiep=/nhapma (luật KH-NHAP-MA-2), không nháy lời mời, mã chưa mất (xoá khỏi thanh địa chỉ)', (await chiPath(t)) === '/dangnhap' && /tiep=%2Fnhapma|tiep=\/nhapma/.test(t.url()) && !t.url().includes('ma=') && !(await t.evaluate(() => window.__tungCoTai)), t.url());
  });
  await ca('trong PWA + Chế độ sửa (/admin)', { standalone: true, token: true }, async (t) => {
    await t.addInitScript(() => { try { sessionStorage.setItem('nd_ve', JSON.stringify({ ve: 'x', het_han: '', quyen: [], nguoi: {} })); sessionStorage.setItem('nd_sua', '1'); } catch { /* about:blank */ } });
    await mo(t, '/tai?ma=ABC'); await t.waitForTimeout(600);
    k('K5 Chế độ sửa mở bằng PWA / App đã cài: trang /tai Ở LẠI (không bị đá sang /uudai) để chủ quán còn sửa chữ; còn nút vào web', (await chiPath(t)) === '/tai' && (await dem(t, '.tai-web')) === 1);
  });
  await ca('iPhone + link tới MUỘN', { ua: UA.safari17 }, async (t) => {
    await t.route(`${GOC_URL}/api/nd/**`, async (r) => { await new Promise((x) => setTimeout(x, 800)); await r.fulfill({ contentType: 'application/json', body: JSON.stringify({ so_ban: 2, gia_tri: { 'cai.appStore': LINK_AS } }) }); });
    await mo(t, '/tai?ma=ABC', '.tai-web');
    k('K1 trước khi bản nội dung về: iPhone chưa có link → chỉ nút "Mở App bản web", chưa có khối mã', (await chu(t, '.tai-web')) === 'Mở App bản web' && (await dem(t, '.tai-ma')) === 0);
    await t.locator('.tai-ma-so').waitFor({ timeout: 8000 }).catch(() => {});
    k('K5 link App Store về SAU lần vẽ đầu → trang tự đổi: hiện mã to + "Tải trên App Store" + "Nhận điểm ngay trên web" (mã không mất)', (await chu(t, '.tai-ma-so')) === 'ABC' && (await chu(t, '.tai-nut')) === 'Tải trên App Store' && (await chu(t, '.tai-web')) === 'Nhận điểm ngay trên web');
  });
  await ca('Android cài xong (appinstalled)', { hop: 'accepted', token: true }, async (t) => {
    await mo(t, '/tai?ma=ABC'); await t.locator('.tai-nut').click();
    await t.evaluate(() => window.dispatchEvent(new Event('appinstalled'))); await t.waitForURL('**/nhapma', { timeout: 3000 }).catch(() => {});
    k('K5 Android bấm Cài rồi appinstalled: máy đã là App → trang bỏ lời mời, đi thẳng Nhận điểm với mã điền sẵn (không kẹt ở /tai)', (await chiPath(t)) === '/nhapma' && (await t.locator('#nmb-o').inputValue().catch(() => null)) === 'ABC', t.url());
  });
  await ca('App iPhone không mã', { ua: UA.khungApp }, async (t) => {
    await mo(t, '/tai', '.screen.active'); await t.waitForURL('**/trangchu', { timeout: 3000 }).catch(() => {});
    k('A2 trong App, không mã: không có gì để nhận → /trangchu, không nháy lời mời', (await chiPath(t)) === '/trangchu' && !(await t.evaluate(() => window.__tungCoTai)));
  });
  await ca('QR cũ /uudai?ma=', { token: true }, async (t) => {
    await mo(t, '/uudai?ma=XYZ', '#nmb-o');
    k('K5 đường song song: (luật KH-NHAP-MA-2) link cũ /uudai?ma=XYZ → /nhapma, mã điền sẵn, xoá khỏi thanh địa chỉ', (await diaChi(t)) === '/nhapma' && (await t.locator('#nmb-o').inputValue().catch(() => null)) === 'XYZ');
  });
  await ca('?ma= ở trang khác', { token: true }, async (t) => {
    await mo(t, '/trangchu?ma=XYZ', '#nmb-o');
    k('K5 đường song song: (luật KH-NHAP-MA-2) /trangchu?ma=XYZ → /nhapma', (await diaChi(t)) === '/nhapma' && (await t.locator('#nmb-o').inputValue().catch(() => null)) === 'XYZ');
  });
  await ca('data-nd và cỡ màn', { ua: UA.safari17, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t) => {
    const DM = await nap('src/noiDung/nd/index.js'), co = new Set((DM.DANH_MUC || []).map((m) => m.khoa));
    for (const rong of [390, 360, 430]) {
      await t.setViewportSize({ width: rong, height: 844 });
      await mo(t, '/tai?ma=ABC123');
      const x = await t.evaluate(() => ({ ngang: document.documentElement.scrollWidth > window.innerWidth + 1, ds: [...document.querySelectorAll('.tai-trang [data-nd]')].map((e) => e.getAttribute('data-nd')), nut: [...document.querySelectorAll('.tai-trang button')].map((b) => b.getBoundingClientRect().height) }));
      k(`A4 ${rong}px: không tràn ngang; mọi nút cao ≥ 44px; mọi data-nd là khoá của danh mục`, !x.ngang && x.nut.length >= 3 && x.nut.every((h) => h >= 44) && x.ds.length >= 8 && x.ds.every((d) => co.has(d)), JSON.stringify({ ...x, ds: x.ds.filter((d) => !co.has(d)) }));
    }
  });
}
