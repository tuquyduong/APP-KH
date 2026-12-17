#!/usr/bin/env node
// THỬ KH-CAI-1 — đưa App ra màn hình chính: Android một nút là hiện hộp cài; iPhone bảng 5 bước có hình; Zalo / Facebook chỉ cách mở bằng trình duyệt.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần src/caiApp.js (loaiMay, mốc ẩn 30 ngày, link App Store, bắt sự kiện) + đọc nguồn (main.jsx, manifest, danh mục, K10).
// Phần 2: App thật trong Chromium (Playwright; không có / KHONG_TRINH_DUYET=1 → in "BỎ QUA", không tính ca): POS giả bằng page.route, đồng hồ giả 03.12.2026 09:00 giờ VN.
// Chạy: node cong_cu/thu_KHCAI1.js → dòng cuối "n đạt · m hỏng".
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

const NGAY = 24 * 3600 * 1000;
// UA thật (rút gọn phần phiên bản không ảnh hưởng nhận dạng).
const UA = {
  chromeAndroid: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  samsung: 'Mozilla/5.0 (Linux; Android 13; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36',
  firefoxAndroid: 'Mozilla/5.0 (Android 14; Mobile; rv:127.0) Gecko/127.0 Firefox/127.0',
  androidWebView: 'Mozilla/5.0 (Linux; Android 13; SM-A546E Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36',
  safari17: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  safari26: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
  safariIpad: 'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
  safariIpadMac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  chromeIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.153 Mobile/15E148 Safari/604.1',
  firefoxIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/127.0 Mobile/15E148 Safari/605.1.15',
  edgeIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 EdgiOS/126.2592.87 Mobile/15E148 Safari/605.1.15',
  zaloAndroid: 'Mozilla/5.0 (Linux; Android 13; SM-A546E Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 ZaloTheme/light Zalo/23.12.1',
  zaloIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo/23.12.1 ZaloTheme/light',
  facebookIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/460.0.0.0;FBBV/1;FBDV/iPhone14,5]',
  facebookAndroid: 'Mozilla/5.0 (Linux; Android 13; Pixel 7 Build/TQ3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/460.0.0.37.109;]',
  messenger: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/MessengerForiOS;FBAV/460.0.0.0]',
  instagram: 'Mozilla/5.0 (Linux; Android 13; Pixel 7 Build/TQ3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 Instagram 330.0.0.0.0 Android',
  tiktok: 'Mozilla/5.0 (Linux; Android 13; Pixel 7 Build/TQ3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 musical_ly_2023 TikTok/33.0',
  line: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Line/13.0.0',
  khungApp: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  chromeMay: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  safariMac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
};

(async () => {
  const CA = await nap('src/caiApp.js'), ND = await nap('src/noiDung/nd.js'), DM = await nap('src/noiDung/nd/index.js');
  const HN = require('./ha_no_chu.js');

  console.log('A1 — loaiMay (hàm thuần, UA thật)');
  const L = (ua, o = {}) => (CA && CA.loaiMay ? CA.loaiMay({ ua, coHop: false, daCai: false, chamDuoc: false, ...o }) : undefined);
  k('A1 Chrome Android có sự kiện giữ → android-hop; chưa có → android-khac', L(UA.chromeAndroid, { coHop: true }) === 'android-hop' && L(UA.chromeAndroid) === 'android-khac');
  k('A1 Samsung Internet / Firefox Android chưa có sự kiện → android-khac', L(UA.samsung) === 'android-khac' && L(UA.firefoxAndroid) === 'android-khac');
  k('A1 Safari iPhone iOS 17 / iOS 26 / iPad (UA iPad) → ios-safari', [UA.safari17, UA.safari26, UA.safariIpad].every((u) => L(u) === 'ios-safari'));
  k('A1 iPadOS UA giả Mac + cảm ứng → ios-safari; Safari Mac không cảm ứng → khong', L(UA.safariIpadMac, { chamDuoc: true }) === 'ios-safari' && L(UA.safariMac) === 'khong');
  k('A1 Chrome / Firefox / Edge trên iPhone → ios-khac', [UA.chromeIos, UA.firefoxIos, UA.edgeIos].every((u) => L(u) === 'ios-khac'));
  k('A1 Zalo Android + iOS → trinh-duyet-nho (Zalo Android có Android + Safari/ mà vẫn nhỏ: xét TRƯỚC)', L(UA.zaloAndroid) === 'trinh-duyet-nho' && L(UA.zaloIos) === 'trinh-duyet-nho' && L(UA.zaloAndroid, { coHop: true }) === 'trinh-duyet-nho');
  k('A1 Facebook FBAN / FB_IAB, Messenger, Instagram, TikTok, Line → trinh-duyet-nho', [UA.facebookIos, UA.facebookAndroid, UA.messenger, UA.instagram, UA.tiktok, UA.line].every((u) => L(u) === 'trinh-duyet-nho'));
  k('A1 khung App iPhone (WKWebView, không có Safari/) → khong', L(UA.khungApp) === 'khong' && L(UA.khungApp, { chamDuoc: true }) === 'khong');
  k('A1 Chrome máy tính (kể cả có sự kiện giữ) → khong; UA rỗng / thiếu → khong', L(UA.chromeMay) === 'khong' && L(UA.chromeMay, { coHop: true }) === 'khong' && L('') === 'khong' && L(undefined) === 'khong');
  k('A1 (luật KH-CAI-2) WebView Android của app khác (; wv) → trinh-duyet-nho (hướng dẫn mở bằng trình duyệt để cài)', L(UA.androidWebView) === 'trinh-duyet-nho' && L(UA.androidWebView, { coHop: true }) === 'trinh-duyet-nho');
  k('A1 đã cài (standalone) → da-cai ở Android / iPhone; nhưng không đè lên loại nhỏ', L(UA.chromeAndroid, { daCai: true, coHop: true }) === 'da-cai' && L(UA.safari17, { daCai: true }) === 'da-cai');

  console.log('A1 — bắt sự kiện (EventTarget giả)');
  await thu('A1 sự kiện', async () => {
    const muc = new EventTarget();
    CA.batDauNghe(muc); CA.batDauNghe(muc); // gọi hai lần không nghe đôi
    k('A1 chưa có sự kiện → coHopCai() sai; moHopCai() → khong-co', CA.coHopCai() === false && (await CA.moHopCai()) === 'khong-co');
    let so = 0;
    const tao = (kq) => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { so++; return Promise.resolve(); }; e.userChoice = Promise.resolve({ outcome: kq }); return e; };
    const e1 = tao('accepted'); muc.dispatchEvent(e1);
    k('A1 nhận sự kiện: preventDefault() + giữ lại, chưa tự prompt()', e1.defaultPrevented === true && CA.coHopCai() === true && so === 0);
    const kq1 = await CA.moHopCai();
    k('A1 moHopCai() → prompt() đúng 1 lần, kết quả dong-y', kq1 === 'dong-y' && so === 1);
    k('A1 sự kiện chỉ dùng MỘT lần: gọi lại → khong-co, prompt() vẫn 1 lần', (await CA.moHopCai()) === 'khong-co' && so === 1 && CA.coHopCai() === false);
    const e2 = tao('dismissed'); muc.dispatchEvent(e2);
    k('A1 Android báo sự kiện mới → dùng lại được; khách đóng hộp → huy', (await CA.moHopCai()) === 'huy' && so === 2);
    k('A1 appinstalled → daCaiXong() đúng', CA.daCaiXong() === false && (muc.dispatchEvent(new Event('appinstalled')), CA.daCaiXong() === true));
    const e3 = new Event('beforeinstallprompt', { cancelable: true }); e3.prompt = () => Promise.reject(new Error('x')); e3.userChoice = new Promise(() => {}); muc.dispatchEvent(e3);
    k('A1 prompt() ném lỗi → không vỡ, trả khong-co', (await CA.moHopCai()) === 'khong-co');
  });

  console.log('A2 — mốc ẩn 30 ngày (hàm thuần)');
  const T0 = Date.UTC(2026, 11, 3, 2, 0, 0);
  const CAN = (m, b) => (CA && CA.conAn ? CA.conAn(m, b) : undefined);
  k('A2 SO_NGAY_AN = 30, khoá tqd_cai_an', !!CA && CA.SO_NGAY_AN === 30 && CA.KHOA_AN === 'tqd_cai_an');
  k('A2 29 ngày 23 giờ sau × → còn ẩn; đúng 30 ngày → hiện lại', CAN(T0, T0 + 30 * NGAY - 3600000) === true && CAN(T0, T0 + 30 * NGAY) === false && CAN(T0, T0 + 31 * NGAY) === false);
  k('A2 chưa từng bấm × / mốc hỏng / mốc ở tương lai (đồng hồ chỉnh lùi) → hiện', [null, undefined, 0, NaN, 'abc', T0 + 40 * NGAY].every((m) => CAN(m, T0) === false));
  const khoGia = () => { const m = new Map(); return { m, getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => { m.set(x, String(v)); } }; };
  const khoNem = { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('QuotaExceeded'); } };
  const kho1 = khoGia();
  k('A2 ghiAn lưu CHỈ mốc giờ (số) ở khoá tqd_cai_an; docAn thấy ẩn', !!CA && CA.ghiAn(T0, kho1) === true && kho1.m.size === 1 && kho1.m.get('tqd_cai_an') === String(T0) && CA.docAn(kho1, T0 + NGAY) === true && CA.docAn(kho1, T0 + 30 * NGAY) === false);
  k('A2 kho ném lỗi → docAn coi như chưa ẩn (hiện), ghiAn không vỡ và báo false', !!CA && CA.docAn(khoNem, T0) === false && CA.ghiAn(T0, khoNem) === false);

  console.log('A3 — link App Store');
  const AS = (s) => (CA && CA.duongAppStore ? CA.duongAppStore(s) : undefined);
  k('A3 chỉ nhận https://apps.apple.com/…', AS('https://apps.apple.com/vn/app/tu-quy-duong/id123') === 'https://apps.apple.com/vn/app/tu-quy-duong/id123' && AS('  https://apps.apple.com/vn/app/id1 ') === 'https://apps.apple.com/vn/app/id1');
  k('A3 sai dạng → rỗng (http, không có /, tên miền giả, nơi khác, javascript:, rỗng, không phải chuỗi)', ['http://apps.apple.com/x', 'https://apps.apple.com', 'https://apps.apple.com.evil.vn/x', 'https://evil.example/x', 'https://play.google.com/store/apps/x', 'javascript:alert(1)', '', null, undefined, 5].every((s) => AS(s) === ''));
  const tn = (ua) => (CA && CA.tenTrinhDuyetNho ? CA.tenTrinhDuyetNho(ua) : undefined);
  k('A4 đoán tên app từ UA: Zalo / Facebook / Messenger / Instagram / TikTok / Line; không đoán được → rỗng', tn(UA.zaloIos) === 'Zalo' && tn(UA.facebookAndroid) === 'Facebook' && tn(UA.messenger) === 'Messenger' && tn(UA.instagram) === 'Instagram' && tn(UA.tiktok) === 'TikTok' && tn(UA.line) === 'Line' && tn(UA.chromeIos) === '' && tn('') === '');

  console.log('A1/A6/A7 — đọc nguồn');
  const mj = code('src/main.jsx');
  const iNghe = mj.search(/^batDauNghe\(\)/m), iDung = mj.indexOf('createRoot(');
  k('A1 main.jsx gọi batDauNghe() như MỘT lệnh ở gốc tệp, TRƯỚC createRoot (bắt sự kiện sớm)', iNghe >= 0 && iDung > iNghe, `iNghe=${iNghe} iDung=${iDung}`);
  k('A1 main.jsx nhập caiApp.js + cai_app.css (khung thử chung chỉ nạp CSS khai ở main.jsx)', /import \{ batDauNghe \} from '\.\/caiApp\.js'/.test(mj) && /import '\.\/giaoDien\/cai_app\.css'/.test(mj));
  const ca = code('src/caiApp.js');
  k('A1 caiApp.js: preventDefault, beforeinstallprompt, appinstalled; không JSX / React', /preventDefault\(\)/.test(ca) && /beforeinstallprompt/.test(ca) && /appinstalled/.test(ca) && !/from 'react'/.test(ca) && !/<\/?[A-Z]\w*[ />]/.test(ca));
  k('A1 caiApp.js KHÔNG tự gọi mạng (K1) và không đụng iphone.js / Capacitor', !/\bfetch\(|XMLHttpRequest/.test(ca) && !/Capacitor|iphone\.js/.test(ca));
  const tc = code('src/pages/TrangChu.jsx'), tk = code('src/pages/TaiKhoan.jsx');
  k('A2 TrangChu.jsx: nhập DaiCaiApp + MỘT <DaiCaiApp /> (trong DauChung, dưới lời chào, cả hai nhánh đăng nhập)', (tc.match(/<DaiCaiApp \/>/g) || []).length === 1 && /import DaiCaiApp from '\.\.\/components\/DaiCaiApp\.jsx'/.test(tc) && tc.indexOf('<DaiCaiApp />') > tc.indexOf('className="topbar"') && tc.indexOf('<DaiCaiApp />') < tc.indexOf('className="top-row"'));
  k('A5 TaiKhoan.jsx: MỘT <DongCaiApp /> đặt TRƯỚC dòng Mật khẩu & mã PIN', (tk.match(/<DongCaiApp \/>/g) || []).length === 1 && /import DongCaiApp from '\.\.\/components\/DongCaiApp\.jsx'/.test(tk) && tk.indexOf('<DongCaiApp />') < tk.indexOf('ten="tk.mk"') && tk.indexOf('<DongCaiApp />') > tk.indexOf('ten="tk.thongTin"') && tk.indexOf('ten="tk.thongTin"') > 0);
  const ap = code('src/App.jsx'), cp = code('src/pages/CaiApp.jsx');
  k('A9 App.jsx: nhập CaiApp + MỘT dòng <CaiApp vao=… /> cho trang caiapp', (ap.match(/<CaiApp /g) || []).length === 1 && /import CaiApp from '\.\/pages\/CaiApp\.jsx'/.test(ap) && /trang === 'caiapp' && <CaiApp /.test(ap));
  k('A9 CaiApp.jsx quyết theo loại máy (loaiMay qua dungCaiApp), KHÔNG đọc ?may= (không location.search / URLSearchParams)', /dungCaiApp\(/.test(cp) && !/location\.search|URLSearchParams|searchParams/.test(cp));
  k('A9 CaiApp.jsx: iPhone có link → location.replace(link); chưa có link → mở sẵn bảng', /location\.replace\(link\)/.test(cp) && /chamVao\(\)/.test(cp));
  k('A3 chamVao: iPhone có link → location.href = link (không bảng)', /location\.href = link/.test(code('src/components/BangCaiApp.jsx')));
  let mf = null; try { mf = JSON.parse(doc('public/manifest.webmanifest')); } catch { /* hỏng */ }
  k('A6 manifest có "id": "/" và GIỮ mọi trường cũ', !!mf && mf.id === '/' && mf.name === 'Tứ Quý Đường' && mf.short_name === 'Tứ Quý Đường' && mf.lang === 'vi' && mf.start_url === '/' && mf.scope === '/' && mf.display === 'standalone'
    && mf.theme_color === '#C8306C' && mf.background_color === '#FFFAF7' && Array.isArray(mf.icons) && mf.icons.length === 2 && mf.icons[0].src === '/anh/bieu-tuong-192.png' && mf.icons[1].src === '/anh/bieu-tuong-512.png');
  const dem = (f, re) => (doc(f).match(re) || []).length;
  k('A6 KHÔNG đổi public/sw.js / dangKySW.js (còn nguyên chuỗi cốt lõi)', /chienLuoc/.test(doc('public/sw.js')) && /dangKySW/.test(doc('src/dangKySW.js')) && !/beforeinstallprompt|cai_app|caiApp/.test(doc('public/sw.js') + doc('src/dangKySW.js')));

  console.log('A9 — đường dẫn /cai-app');
  const DD = await nap('src/duongDan.js');
  await thu('A9 duongDan', async () => {
    const r1 = DD.docDuongDan('/cai-app?may=iphone'), r2 = DD.docDuongDan('/cai-app?may=android'), r3 = DD.docDuongDan('/cai-app'), r4 = DD.docDuongDan('/Cai-App/?may=lalung');
    k('A9 /cai-app (?may=iphone | android | không có) mở trang caiapp, giữ ?may hợp lệ, KHÔNG cần đăng nhập, không đổi tab', [r1, r2, r3].every((r) => r.trang === 'caiapp' && !r.canDN) && r1.chuan === '/cai-app?may=iphone' && r2.chuan === '/cai-app?may=android' && r3.chuan === '/cai-app' && r1.tab === null);
    k('A9 ?may lạ bị bỏ; /Cai-App/ chuẩn hoá về /cai-app; taoDuongDan("caiapp") = /cai-app', r4.trang === 'caiapp' && r4.chuan === '/cai-app' && DD.taoDuongDan('caiapp') === '/cai-app' && DD.taoDuongDan('caiapp', { may: 'iphone' }) === '/cai-app?may=iphone');
    k('A9 có trong DS_MAN (Đi tới màn ở /admin) + tiêu đề tab "Cài App · Tứ Quý Đường"', DD.DS_MAN.some((e) => e.trang === 'caiapp') && DD.tieuDeTrang('caiapp') === 'Cài App · Tứ Quý Đường', DD.tieuDeTrang && DD.tieuDeTrang('caiapp'));
  });

  console.log('A7 — danh mục + K10');
  const loi = ND && DM ? ND.kiemDanhMuc(DM.DANH_MUC || []) : ['không nạp được danh mục'];
  k('A7 danh mục hợp lệ (kiemDanhMuc)', loi.length === 0, loi.slice(0, 3).join(' | '));
  const nhom = DM ? (DM.DANH_MUC || []).filter((m) => m.man === 'Cài App') : [];
  const TIEU_DE_TRANG = 'tieuDe.caiapp'; // tên tab của trang /cai-app — khoá duy nhất của nhóm không bắt đầu bằng cai.
  const khoaNhom = new Set(nhom.map((m) => m.khoa));
  k('A7 có nhóm man "Cài App" ≥ 25 mục; mọi khoá bắt đầu cai. hoặc hien.cai.', nhom.length >= 30 && nhom.every((m) => /^(cai|hien\.cai)\./.test(m.khoa) || m.khoa === TIEU_DE_TRANG), `số mục ${nhom.length}`);
  k('A7 hien.cai.dai + hien.cai.taiKhoan là mục battat mặc định true', ['hien.cai.dai', 'hien.cai.taiKhoan'].every((x) => { const m = nhom.find((y) => y.khoa === x); return m && m.loai === 'battat' && m.macDinh === true; }));
  const as = nhom.find((m) => m.khoa === 'cai.appStore');
  k('A3 cai.appStore là mục chữ, mặc định RỖNG', !!as && as.loai === 'chu' && as.macDinh === '');
  const FILES = ['src/caiApp.js', 'src/components/DaiCaiApp.jsx', 'src/components/BangCaiApp.jsx', 'src/components/DongCaiApp.jsx', 'src/pages/CaiApp.jsx'];
  const nguon = FILES.map(code).join('\n');
  const dungKhoa = new Set([...nguon.matchAll(/['"`]((?:cai|hien\.cai)\.[\w.]+)['"`]/g)].map((m) => m[1]));
  const thieu = [...dungKhoa].filter((x) => !khoaNhom.has(x)), thua = [...khoaNhom].filter((x) => !dungKhoa.has(x) && x !== TIEU_DE_TRANG);
  k('A7 mọi khoá cai.* dùng trong màn đều có trong danh mục (và ngược lại: không mục chết)', dungKhoa.size >= 30 && thieu.length === 0 && thua.length === 0, `thiếu: ${thieu.join(',')} · thừa: ${thua.join(',')}`);
  k('A7 màn đọc qua nd()/ndPhan()/ndHien()/ndAnh() + gắn data-nd (ndDau / Chu)', /ndHien\('hien\.cai\.dai'\)/.test(nguon) && /ndHien\('hien\.cai\.taiKhoan'\)/.test(nguon) && /ndAnh\(/.test(nguon) && /ndDau\(/.test(nguon) && /ndPhan\(/.test(nguon));
  k('A7 tên app đoán từ UA là mục KHOÁ (tutinh) có chỉ đường', nhom.some((m) => m.khoaBoi === 'tutinh' && m.chiDuong));
  const cung = FILES.map((f) => [f, HN.demChuCung(doc(f))]).filter(([, n]) => n > 0);
  k('A7/K10 tệp mới 0 chữ tiếng Việt viết thẳng', cung.length === 0, cung.map(([f, n]) => `${f} ${n}`).join(' · '));
  const ts = doc('viec/KH-CAI-1/trang_thai.md');
  const mucGan = /## Gắn manNhom khi gộp\s*\n([\s\S]*?)(\n## |$)/.exec(ts);
  k('A7 trang_thai.md mục "Gắn manNhom khi gộp": nhóm Cài App thuộc tuyến / (trang chủ) và /taikhoan', !!mucGan && /Cài App/.test(mucGan[1]) && /`\/`/.test(mucGan[1]) && /`\/taikhoan`/.test(mucGan[1]));
  const css = doc('src/giaoDien/cai_app.css'), demo = doc('thiet_ke/app_kh_demo.html').toLowerCase();
  k('K9 cai_app.css: mọi màu #hex có trong demo; mọi lớp bắt đầu cai-', css.length > 300 && (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).every((h) => demo.includes(h.toLowerCase())) && (css.match(/^\.[\w-]+/gm) || []).every((c) => /^\.cai-/.test(c)), 'css ' + css.length);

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
  const MOC_GIO = '2026-12-03T02:00:00Z'; // = 09:00 ngày 3.12.2026 giờ VN

  // o: ua, hop ('accepted' | 'dismissed' | null — sự kiện beforeinstallprompt bắn NGAY sau lần vẽ đầu của React, trước mọi useEffect), standalone, token, rong, luu (ghi đè localStorage)
  async function ca(ten, { rong = 390, ua = UA.chromeAndroid, hop = null, standalone = false, token = false, luu = {} } = {}, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, userAgent: ua, permissions: ['clipboard-read', 'clipboard-write'], baseURL: GOC_URL });
    const t = await ctx.newPage(), loi = [];
    t.on('pageerror', (e) => loi.push(e.message));
    await t.addInitScript(({ luu: ls }) => { if (!sessionStorage.getItem('da_gieo')) { sessionStorage.setItem('da_gieo', '1'); for (const [x, v] of Object.entries(ls)) localStorage.setItem(x, v); } },
      { luu: { kh_ngay_man_dau: '2026-12-03', ...(token ? { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT) } : {}), ...luu } });
    await t.addInitScript(({ hop: h, standalone: st }) => {
      if (st) { const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode:\s*standalone/.test(q) ? { matches: true, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false } : mm(q)); }
      window.__prompt = 0;
      window.__bao = (kq) => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.__prompt++; return Promise.resolve(); }; e.userChoice = Promise.resolve({ outcome: kq }); window.dispatchEvent(e); return e.defaultPrevented; };
      if (h) { const mo = new MutationObserver(() => { const r = document.getElementById('root'); if (r && r.firstChild) { mo.disconnect(); window.__daPrevent = window.__bao(h); } }); mo.observe(document, { childList: true, subtree: true }); }
    }, { hop, standalone });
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
  const mo = async (t, duong) => { await t.goto(GOC_URL + duong); await t.waitForSelector('.phone'); await t.waitForTimeout(150); };
  const dem = (t, sel) => t.locator(sel).count();
  const tuKhoa = (gt) => ({ kh_nd_ban: JSON.stringify({ so_ban: 1, gia_tri: gt }) });

  for (const dn of [false, true]) {
    const nhan = dn ? 'đã đăng nhập' : 'chưa đăng nhập';
    await ca(`Android hộp cài (${nhan})`, { hop: 'accepted', token: dn }, async (t, loi) => {
      await mo(t, '/trangchu'); await t.locator('.cai-dai').waitFor({ timeout: 3000 });
      const truoc = await t.evaluate(() => ({ p: window.__prompt, pv: window.__daPrevent }));
      k(`K1a Android (${nhan}): sự kiện tới TRƯỚC khi React nghe effect → dải hiện; đã preventDefault; chưa hộp nào tự bật (prompt = 0)`, truoc.p === 0 && truoc.pv === true, JSON.stringify(truoc));
      const bo = await t.evaluate(() => { const d = document.querySelector('.cai-dai'), tb = document.querySelector('.topbar'), tr = document.querySelector('.top-row'); return { duoiChao: !!(tb && d && (tb.compareDocumentPosition(d) & 4)), tren: !!(tr && (d.compareDocumentPosition(tr) & 4)), nut: d.querySelector('.cai-nut')?.textContent, chu: d.textContent }; });
      k(`K1a dải nằm dưới lời chào, trên hàng thẻ; nút "Cài App"; chữ đúng mẫu (${nhan})`, bo.duoiChao && bo.tren && bo.nut === 'Cài App' && /Cài App Tứ Quý Đường/.test(bo.chu) && /Mở nhanh từ màn hình chính/.test(bo.chu), JSON.stringify(bo));
      await t.locator('.cai-nut').click();
      const sau = await t.evaluate(() => window.__prompt);
      k(`K1a bấm "Cài App" → prompt() ĐÚNG 1 lần (${nhan}); không mở bảng hướng dẫn`, sau === 1 && (await dem(t, '.cai-bang')) === 0, 'prompt=' + sau);
      await t.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
      await t.locator('.cai-dai.cai-xong').waitFor({ timeout: 2000 }).catch(() => {});
      const xong = await t.locator('.cai-dai').first().textContent().catch(() => '');
      k(`K1a appinstalled → dải đổi "Đã cài ✓"; nút Cài App biến mất (${nhan})`, /Đã cài ✓/.test(xong) && (await dem(t, '.cai-nut')) === 0, xong);
      await t.clock.runFor(3500);
      k(`K1a ~3 giây sau → dải ẩn hẳn (${nhan})`, (await dem(t, '.cai-dai')) === 0);
      k(`K1a không lỗi trang (${nhan})`, loi.length === 0, loi.join(' | '));
    });
  }
  await ca('Android: sự kiện mới dùng lại được', { hop: 'dismissed' }, async (t) => {
    await mo(t, '/trangchu'); await t.locator('.cai-nut').click();
    k('A1 khách đóng hộp (dismissed) → dải còn, không bảng', (await dem(t, '.cai-dai')) === 1 && (await t.evaluate(() => window.__prompt)) === 1);
    await t.locator('.cai-nut').click(); // hộp đã dùng, chưa có sự kiện mới → bảng hướng dẫn Android (quyết định 4)
    await t.locator('[data-cai="android"]').waitFor({ timeout: 2000 }).catch(() => {});
    k('A2 hộp đã dùng mà chưa có sự kiện mới → bấm lại mở bảng hướng dẫn Android (không im lặng), prompt vẫn 1', (await dem(t, '[data-cai="android"]')) === 1 && (await t.evaluate(() => window.__prompt)) === 1);
    await t.keyboard.press('Escape');
    await t.evaluate(() => window.__bao('accepted'));
    await t.locator('.cai-nut').click();
    k('A1 Android báo sự kiện MỚI → bấm lại gọi prompt() lần 2', (await t.evaluate(() => window.__prompt)) === 2);
  });
  // KH-CAI-2: Samsung có bước riêng (thu_KHCAI2 C2) — bước chung ⋮ là của Chrome
  await ca('Android chưa có sự kiện → bảng hướng dẫn', { ua: UA.chromeAndroid }, async (t, loi) => {
    await mo(t, '/trangchu'); await t.locator('.cai-nut').click();
    await t.locator('[data-cai="android"]').waitFor({ timeout: 2000 }).catch(() => {});
    const n = await dem(t, '[data-cai="android"] .cai-b');
    const chu = await t.locator('[data-cai="android"]').textContent().catch(() => '');
    k('A2 Android chưa có sự kiện: bảng hướng dẫn ngắn 3 bước (⋮ → Cài đặt ứng dụng / Thêm vào màn hình chính)', n === 3 && /Cài đặt ứng dụng/.test(chu) && /Thêm vào màn hình chính/.test(chu), `n=${n} ${chu.slice(0, 120)}`);
    // appinstalled khi bảng đang mở: dải chuyển "Đã cài ✓" rồi ẩn, nhưng bảng ĐANG MỞ không bị kéo đóng theo
    await t.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
    await t.clock.runFor(3500);
    k('A2 appinstalled khi bảng đang mở: dải ẩn sau 3 giây nhưng bảng KHÔNG tự đóng', (await dem(t, '.cai-dai')) === 0 && (await dem(t, '[data-cai="android"]')) === 1);
    k('A2 không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('iPhone Safari', { ua: UA.safari26 }, async (t, loi) => {
    await mo(t, '/trangchu'); await t.locator('.cai-nut').click();
    await t.locator('[data-cai="ios"]').waitFor({ timeout: 2000 }).catch(() => {});
    const x = await t.evaluate(() => { const b = document.querySelector('[data-cai="ios"]'); return b ? { buoc: b.querySelectorAll('.cai-b').length, as: !!b.querySelector('a, .cai-as'), nut: b.querySelector('.cai-hieu')?.textContent, so: [...b.querySelectorAll('.cai-b .cai-so')].map((e) => e.textContent).join(''), chu: b.textContent } : null; });
    k('K1b iPhone Safari, cai.appStore rỗng: bảng 5 bước đánh số 1–5, mỗi bước có hình HTML/CSS; không nút / liên kết App Store; nút "Đã hiểu"', !!x && x.buoc === 5 && x.so === '12345' && !x.as && x.nut === 'Đã hiểu' && /Chia sẻ/.test(x.chu) && /Thêm vào Màn hình chính/.test(x.chu), JSON.stringify(x));
    const hinh = await dem(t, '[data-cai="ios"] .cai-b .cai-hinh');
    k('K1b mỗi bước có hình minh hoạ (.cai-hinh) vẽ bằng HTML/CSS, không <img> chụp màn hình', hinh >= 3 && (await dem(t, '[data-cai="ios"] img.cai-hinh, [data-cai="ios"] .cai-b img')) === 0, 'hinh=' + hinh);
    await t.locator('.cai-hieu').click();
    k('K1b "Đã hiểu" đóng bảng', (await dem(t, '[data-cai="ios"]')) === 0);
    k('K1b không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  const LINK_AS = 'https://apps.apple.com/vn/app/tu-quy-duong/id1234567890';
  await ca('iPhone + link App Store hợp lệ', { ua: UA.safari17, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t, loi) => {
    await mo(t, '/trangchu'); await t.locator('.cai-nut').waitFor({ timeout: 3000 });
    await t.locator('.cai-nut').click();
    await t.waitForURL(LINK_AS, { timeout: 4000 }).catch(() => {});
    k('K1b cai.appStore hợp lệ: bấm "Cài App" (dải) đi THẲNG tới link App Store, không bảng hướng dẫn', t.url() === LINK_AS, t.url());
    k('K1b không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('iPhone Chrome + link App Store', { ua: UA.chromeIos, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t) => {
    await mo(t, '/trangchu'); await t.locator('.cai-nut').click(); await t.waitForURL(LINK_AS, { timeout: 4000 }).catch(() => {});
    k('A3 Chrome iPhone + link → cũng đi thẳng App Store', t.url() === LINK_AS, t.url());
  });
  await ca('iPhone + link App Store sai dạng', { ua: UA.safari17, luu: tuKhoa({ 'cai.appStore': 'https://evil.example/apps.apple.com/' }) }, async (t) => {
    await mo(t, '/trangchu'); await t.locator('.cai-nut').click(); await t.locator('[data-cai="ios"]').waitFor({ timeout: 2000 }).catch(() => {});
    k('K1b cai.appStore sai dạng → coi như rỗng: KHÔNG điều hướng, hiện bảng 5 bước', t.url().startsWith(GOC_URL) && (await dem(t, '[data-cai="ios"] .cai-b')) === 5, t.url());
  });
  await ca('Tài khoản iPhone + link', { ua: UA.safari26, token: true, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t) => {
    await mo(t, '/taikhoan'); await t.locator('.cai-dong').click(); await t.waitForURL(LINK_AS, { timeout: 4000 }).catch(() => {});
    k('A5/A3 dòng Tài khoản + link → đi thẳng App Store', t.url() === LINK_AS, t.url());
  });
  await ca('Zalo', { ua: UA.zaloIos }, async (t, loi) => {
    // kh.test là http (không phải bối cảnh an toàn → không có navigator.clipboard): thay bằng bản ghi lại để thử đúng lời gọi writeText
    await t.addInitScript(() => { window.__clip = null; Object.defineProperty(navigator, 'clipboard', { value: { writeText: (x) => { window.__clip = x; return Promise.resolve(); } }, configurable: true }); });
    await mo(t, '/trangchu'); await t.locator('.cai-nut').click(); await t.locator('[data-cai="nho"]').waitFor({ timeout: 2000 }).catch(() => {});
    const x = await t.evaluate(() => { const b = document.querySelector('[data-cai="nho"]'); return b ? { chip: b.querySelector('.cai-chip')?.textContent, buoc: b.querySelectorAll('.cai-b').length, sao: b.querySelector('.cai-sao')?.textContent } : null; });
    k('K1c Zalo: bảng "Mở bằng trình duyệt" có chip "Đang mở trong Zalo", 3 bước, nút "Sao chép đường link"', !!x && x.chip === 'Đang mở trong Zalo' && x.buoc === 3 && x.sao === 'Sao chép đường link', JSON.stringify(x));
    await t.locator('.cai-sao').click();
    await t.waitForFunction(() => /Đã sao chép/.test(document.querySelector('.cai-sao')?.textContent || ''), null, { timeout: 2000 }).catch(() => {});
    const sao = await t.locator('.cai-sao').textContent(), cb = await t.evaluate(() => window.__clip);
    k('K1c bấm sao chép → "Đã sao chép ✓", clipboard = location.origin + "/"', sao === 'Đã sao chép ✓' && cb === GOC_URL + '/', `${sao} | ${cb}`);
    k('K1c không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('Zalo: clipboard lỗi', { ua: UA.facebookAndroid }, async (t) => {
    await t.addInitScript(() => { try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('NotAllowed')) } }); } catch { /* bỏ qua */ } });
    await mo(t, '/trangchu'); await t.locator('.cai-nut').click(); await t.locator('[data-cai="nho"]').waitFor({ timeout: 2000 }).catch(() => {});
    const chip = await t.locator('.cai-chip').textContent();
    await t.locator('.cai-sao').click();
    await t.locator('.cai-link').waitFor({ timeout: 2000 }).catch(() => {});
    const lk = await t.locator('.cai-link').textContent().catch(() => '');
    k('K1c Facebook: chip "Đang mở trong Facebook"; clipboard lỗi → hiện đường link để khách tự chép (không báo "Đã sao chép")', chip === 'Đang mở trong Facebook' && lk.includes(GOC_URL + '/') && !/Đã sao chép/.test(await t.locator('.cai-sao').textContent()), `${chip} | ${lk}`);
  });
  await ca('iPhone Chrome', { ua: UA.chromeIos }, async (t) => {
    await mo(t, '/trangchu'); await t.locator('.cai-nut').click(); await t.locator('[data-cai="nho"]').waitFor({ timeout: 2000 }).catch(() => {});
    const chip = await t.locator('.cai-chip').textContent().catch(() => '');
    k('A4 Chrome iPhone (ios-khac): bảng mở bằng trình duyệt; chip chữ chung (không đoán được tên → không bịa "Zalo")', chip.length > 0 && !/Zalo|Facebook/.test(chip) && (await dem(t, '[data-cai="nho"] .cai-b')) === 3, chip);
  });
  await ca('× ẩn 30 ngày', { hop: 'accepted', token: true }, async (t) => {
    await mo(t, '/trangchu'); await t.locator('.cai-x').click();
    const moc = await t.evaluate(() => localStorage.getItem('tqd_cai_an'));
    k('K1d bấm × → dải ẩn; localStorage tqd_cai_an = mốc giờ (số), không dữ liệu khách', (await dem(t, '.cai-dai')) === 0 && /^\d{13}$/.test(moc || '') && Math.abs(Number(moc) - Date.parse(MOC_GIO)) < 60000, String(moc));
    await t.reload(); await t.waitForSelector('.phone'); await t.waitForTimeout(150);
    k('K1d tải lại vẫn ẩn (dù sự kiện cài vẫn tới)', (await dem(t, '.cai-dai')) === 0);
    await mo(t, '/taikhoan');
    k('A5 dòng ở Tài khoản KHÔNG phụ thuộc dải đã ẩn: vẫn còn sau khi bấm ×', (await dem(t, '.cai-dong')) === 1);
  });
  const MOC = Date.parse(MOC_GIO);
  await ca('mốc × 29 ngày 23 giờ trước', { hop: 'accepted', luu: { tqd_cai_an: String(MOC - 30 * NGAY + 3600000) } }, async (t) => {
    await mo(t, '/trangchu'); await t.waitForTimeout(300);
    k('K1d mốc × cách đây 29 ngày 23 giờ → dải còn ẩn', (await dem(t, '.cai-dai')) === 0);
  });
  await ca('mốc × đúng 30 ngày trước', { hop: 'accepted', luu: { tqd_cai_an: String(MOC - 30 * NGAY) } }, async (t) => {
    await mo(t, '/trangchu'); await t.locator('.cai-dai').waitFor({ timeout: 3000 }).catch(() => {});
    k('K1d mốc × đúng 30 ngày trước → dải hiện lại', (await dem(t, '.cai-dai')) === 1);
  });
  await ca('Tài khoản dòng Cài App', { hop: 'accepted', token: true }, async (t, loi) => {
    await mo(t, '/taikhoan'); await t.locator('.cai-dong').waitFor({ timeout: 3000 });
    const x = await t.evaluate(() => { const d = document.querySelector('.cai-dong'), mk = document.querySelector('[data-nd="tk.mk"]'), tt = document.querySelector('[data-nd="tk.thongTin"]'); return { chu: d.textContent, truocMk: !!(mk && (d.compareDocumentPosition(mk) & 4)), sauThongTin: !!(tt && (tt.compareDocumentPosition(d) & 4)), role: d.getAttribute('role'), kieu: d.classList.contains('menu-item') && d.classList.contains('acc-it') }; });
    k('A5 dòng "Cài App ra màn hình chính" dùng kiểu dòng có sẵn (menu-item acc-it), nằm SAU "Thông tin cá nhân" và TRƯỚC "Mật khẩu & mã PIN"', /Cài App ra màn hình chính/.test(x.chu) && /Mở nhanh như một ứng dụng/.test(x.chu) && x.truocMk && x.sauThongTin && x.role === 'button' && x.kieu, JSON.stringify(x));
    await t.locator('.cai-dong').click();
    k('A5 bấm dòng (Android có hộp) → prompt() 1 lần', (await t.evaluate(() => window.__prompt)) === 1);
    k('A5 không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('Tài khoản iPhone', { ua: UA.safari26, token: true }, async (t) => {
    await mo(t, '/taikhoan'); await t.locator('.cai-dong').click(); await t.locator('[data-cai="ios"]').waitFor({ timeout: 2000 }).catch(() => {});
    k('A5 iPhone Safari: bấm dòng Tài khoản → bảng 5 bước', (await dem(t, '[data-cai="ios"] .cai-b')) === 5);
  });
  // (g) trang /cai-app — đích của 2 mã QR
  const GT = async (t) => { await t.goto(GOC_URL + '/cai-app?may=android'); await t.waitForSelector('.phone'); await t.waitForTimeout(150); };
  await ca('/cai-app iPhone + link', { ua: UA.safari26, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t, loi) => {
    await t.goto(GOC_URL + '/cai-app?may=iphone').catch(() => {}); await t.waitForURL(LINK_AS, { timeout: 4000 }).catch(() => {});
    k('K1g /cai-app trên iPhone Safari có link: chuyển NGAY sang App Store', t.url() === LINK_AS, t.url());
    k('K1g không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('/cai-app iPhone chưa có link', { ua: UA.safari26 }, async (t) => {
    await t.goto(GOC_URL + '/cai-app?may=iphone'); await t.locator('[data-cai="ios"]').waitFor({ timeout: 3000 }).catch(() => {});
    k('K1g /cai-app iPhone chưa có link → bảng iPhone tạm 5 bước (tự mở)', (await dem(t, '[data-cai="ios"] .cai-b')) === 5 && (await t.title()) === 'Cài App · Tứ Quý Đường', await t.title());
  });
  await ca('/cai-app iPhone + link sai dạng', { ua: UA.safari26, luu: tuKhoa({ 'cai.appStore': 'https://evil.example/apps.apple.com/' }) }, async (t) => {
    await t.goto(GOC_URL + '/cai-app?may=iphone'); await t.locator('[data-cai="ios"]').waitFor({ timeout: 3000 }).catch(() => {});
    k('K1g /cai-app + link sai dạng → KHÔNG điều hướng đi đâu, hiện bảng 5 bước (soát vòng 1: chốt ở trang QR cũng phải có ca riêng)', t.url().startsWith(GOC_URL + '/cai-app') && (await dem(t, '[data-cai="ios"] .cai-b')) === 5, t.url());
  });
  await ca('/cai-app iPhone + link tới MUỘN (khách mới: chưa có bản nội dung trên máy)', { ua: UA.safari26 }, async (t) => {
    await t.route(`${GOC_URL}/api/nd/**`, async (r) => { await new Promise((x) => setTimeout(x, 800)); await r.fulfill({ contentType: 'application/json', body: JSON.stringify({ so_ban: 2, gia_tri: { 'cai.appStore': LINK_AS } }) }); });
    await t.goto(GOC_URL + '/cai-app?may=iphone').catch(() => {}); await t.waitForURL(LINK_AS, { timeout: 8000 }).catch(() => {});
    k('K1g /cai-app: link App Store về SAU lần vẽ đầu (bảng 5 bước đã mở sẵn) → vẫn chuyển thẳng sang App Store (soát vòng 2: cờ "đã mở bảng" không được nuốt việc chuyển link)', t.url() === LINK_AS, t.url());
  });
  await ca('/cai-app iPhone + link, đang ở Chế độ sửa (/admin)', { ua: UA.safari26, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t) => {
    await t.addInitScript(() => { sessionStorage.setItem('nd_ve', JSON.stringify({ ve: 'x', het_han: '', quyen: [], nguoi: {} })); sessionStorage.setItem('nd_sua', '1'); });
    await t.goto(GOC_URL + '/cai-app?may=iphone').catch(() => {}); await t.waitForSelector('.phone').catch(() => {}); await t.waitForTimeout(1800);
    k('K1g /cai-app trong Chế độ sửa: KHÔNG tự chuyển sang App Store (chủ quán còn phải sửa chữ của trang; soát vòng 3), hiện bảng 5 bước để sửa chữ', t.url().startsWith(GOC_URL + '/cai-app') && (await dem(t, '[data-cai="ios"] .cai-b')) === 5, t.url());
  });
  await ca('dải: nút chạm ≥ 44 px', { hop: 'accepted' }, async (t) => {
    await mo(t, '/trangchu'); await t.locator('.cai-nut').waitFor({ timeout: 3000 });
    const ca44 = async (sel) => { const b = await t.locator(sel).boundingBox(); return !!b && b.width >= 44 && b.height >= 44 - 0.5; };
    const bt = await t.evaluate(() => { const r = document.querySelector('.cai-nut').getBoundingClientRect(); return { w: r.width, h: r.height }; });
    k('C2 dải: nút "Cài App" cao ≥ 44 px và nút × rộng, cao ≥ 44 px', bt.h >= 43.5 && (await ca44('.cai-x')), JSON.stringify(bt));
    k('K9 dải: × canh giữa ô (như mẫu), không canh trái do nút kế thừa', (await t.locator('.cai-x').evaluate((e) => getComputedStyle(e).textAlign)) === 'center');
  });
  await ca('bảng iPhone: biểu tượng bước 4 như mẫu', { ua: UA.safari26 }, async (t) => {
    await t.goto(GOC_URL + '/cai-app?may=iphone'); await t.locator('[data-cai="ios"]').waitFor({ timeout: 3000 }).catch(() => {});
    const x = await t.locator('[data-cai="ios"] .cai-ds').evaluateAll((l) => l.map((e) => e.textContent.replace(/\s+/g, '')));
    k('K1g bảng iPhone: bước 2 có ☆ + ⇪; bước 4 có ⧉ + ⊞ (đúng mau.html)', x.length === 2 && /☆/.test(x[0]) && /⇪/.test(x[0]) && /⧉/.test(x[1]) && /⊞/.test(x[1]), x.join(' | '));
    k('K9 nút "Đã hiểu" canh chữ GIỮA như mẫu (button kế thừa canh trái nếu thiếu text-align)', (await t.locator('.cai-hieu').evaluate((e) => getComputedStyle(e).textAlign)) === 'center');
  });
  await ca('/cai-app iPhone Chrome chưa có link', { ua: UA.chromeIos }, async (t) => {
    await t.goto(GOC_URL + '/cai-app?may=iphone'); await t.locator('[data-cai="nho"]').waitFor({ timeout: 3000 }).catch(() => {});
    k('K1g /cai-app Chrome iPhone chưa có link → bảng mở bằng Safari (nho)', (await dem(t, '[data-cai="nho"] .cai-b')) === 3);
  });
  await ca('/cai-app Android có sự kiện', { hop: 'accepted' }, async (t, loi) => {
    await GT(t); await t.locator('.cai-t-nut').waitFor({ timeout: 3000 });
    const truoc = await t.evaluate(() => window.__prompt);
    const x = await t.evaluate(() => ({ nut: document.querySelector('.cai-t-nut').textContent, vao: document.querySelector('.cai-t-vao')?.textContent, ten: document.querySelector('.cai-t-ten')?.textContent, phu: document.querySelector('.cai-t-phu')?.textContent }));
    await t.locator('.cai-t-nut').click();
    k('K1g /cai-app Android có sự kiện: logo + tên + nút lớn "Cài App" + "Vào App"; chưa bấm → prompt 0; bấm → prompt() 1 lần; không lỗi', truoc === 0 && x.nut === 'Cài App' && x.vao === 'Vào App' && x.ten === 'Tứ Quý Đường' && (await t.evaluate(() => window.__prompt)) === 1 && loi.length === 0, JSON.stringify(x));
    await t.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
    await t.waitForFunction(() => /Đã cài App ✓/.test(document.querySelector('.cai-trang')?.textContent || ''), null, { timeout: 2000 }).catch(() => {});
    k('K1g appinstalled → trang đổi "Đã cài App ✓", hết nút Cài App', (await dem(t, '.cai-t-nut')) === 0 && /Đã cài App ✓/.test(await t.locator('.cai-trang').textContent()));
  });
  await ca('/cai-app Android chưa có sự kiện', { }, async (t) => {
    await GT(t); await t.locator('.cai-t-nut').click();
    await t.locator('[data-cai="android-trang"]').waitFor({ timeout: 2000 }).catch(() => {});
    const n = await dem(t, '[data-cai="android-trang"] .cai-b'), p0 = await t.evaluate(() => window.__prompt);
    k('K1g /cai-app Android CHƯA có sự kiện: nút vẫn hiện; bấm → 2 bước menu ⋮ → Cài đặt ứng dụng (luôn làm được ngay), dòng "Chrome chưa cho hộp cài"', n === 2 && p0 === 0 && /Chrome chưa cho hộp cài/.test(await t.locator('.cai-t-phu').textContent()), `n=${n} p0=${p0}`);
    await t.evaluate(() => window.__bao('accepted'));
    await t.waitForFunction(() => /Bấm Cài App để cài/.test(document.querySelector('.cai-t-phu')?.textContent || ''), null, { timeout: 2000 }).catch(() => {});
    k('K1g rồi sự kiện tới → dòng phụ đổi "Bấm Cài App để cài"', /Bấm Cài App để cài/.test(await t.locator('.cai-t-phu').textContent()));
    await t.locator('.cai-t-nut').click();
    k('K1g nút giờ gọi prompt() đúng 1 lần', (await t.evaluate(() => window.__prompt)) === 1);
  });
  await ca('/cai-app ?may=iphone trên Android', { hop: 'accepted' }, async (t) => {
    await t.goto(GOC_URL + '/cai-app?may=iphone'); await t.waitForSelector('.phone'); await t.locator('.cai-t-nut').waitFor({ timeout: 3000 });
    await t.locator('.cai-t-nut').click();
    k('K1g ?may=iphone trên máy Android vẫn ra trang Android (tham số KHÔNG quyết định): không chuyển trang, không bảng iPhone, prompt() 1 lần', t.url().startsWith(GOC_URL + '/cai-app') && (await dem(t, '[data-cai="ios"]')) === 0 && (await t.evaluate(() => window.__prompt)) === 1, t.url());
  });
  await ca('/cai-app Zalo', { ua: UA.zaloAndroid }, async (t) => {
    await GT(t); await t.locator('[data-cai="nho"]').waitFor({ timeout: 3000 }).catch(() => {});
    k('K1g /cai-app trong Zalo → bảng "Mở bằng trình duyệt" (chip Zalo, 3 bước)', (await dem(t, '[data-cai="nho"] .cai-b')) === 3 && /Zalo/.test(await t.locator('.cai-chip').textContent()));
  });
  await ca('/cai-app máy tính', { ua: UA.chromeMay }, async (t) => {
    await GT(t); await t.locator('.cai-t-vao').waitFor({ timeout: 3000 });
    k('K1g /cai-app trên máy tính: câu "Mở trang này trên điện thoại", KHÔNG nút Cài App, có "Vào App"', (await dem(t, '.cai-t-nut')) === 0 && /Mở trang này trên điện thoại/.test(await t.locator('.cai-trang').textContent()));
    await t.locator('.cai-t-vao').click(); await t.waitForFunction(() => location.pathname === '/trangchu', null, { timeout: 3000 }).catch(() => {});
    k('K1g "Vào App" → về Trang chủ', new URL(t.url()).pathname === '/trangchu', t.url());
  });
  await ca('/cai-app đã cài', { standalone: true }, async (t) => {
    await GT(t); await t.locator('.cai-t-vao').waitFor({ timeout: 3000 });
    k('K1g /cai-app khi đã cài: "Đã cài App ✓", không nút Cài App', (await dem(t, '.cai-t-nut')) === 0 && /Đã cài App ✓/.test(await t.locator('.cai-trang').textContent()));
  });
  await ca('K5 không dải / không dòng', { ua: UA.chromeMay, hop: 'accepted', token: true }, async (t, loi) => {
    await mo(t, '/trangchu'); await t.waitForTimeout(300);
    const a = await dem(t, '[class*="cai-"]'); const p = await t.evaluate(() => window.__prompt);
    await mo(t, '/taikhoan'); const b = await dem(t, '[class*="cai-"]');
    k('K1e/A8 Chrome máy tính (dù có sự kiện cài): Trang chủ + Tài khoản KHÔNG có dải / dòng / lớp cai-*; không hộp tự bật', a === 0 && b === 0 && p === 0, `a=${a} b=${b} p=${p}`);
    k('K1e không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('K5 khung App iPhone', { ua: UA.khungApp, token: true }, async (t) => {
    await mo(t, '/trangchu'); const a = await dem(t, '[class*="cai-"]'); await mo(t, '/taikhoan'); const b = await dem(t, '[class*="cai-"]');
    k('K1e/A8 khung App iPhone (WKWebView): không dải, không dòng', a === 0 && b === 0, `a=${a} b=${b}`);
  });
  await ca('đã cài (standalone)', { standalone: true, hop: 'accepted', token: true }, async (t, loi) => {
    await mo(t, '/trangchu'); await t.waitForTimeout(300);
    const a = await dem(t, '.cai-dai'); await mo(t, '/taikhoan'); await t.locator('.cai-dong').waitFor({ timeout: 3000 });
    const x = await t.evaluate(() => { const d = document.querySelector('.cai-dong'); return { chu: d.textContent, role: d.getAttribute('role'), tab: d.getAttribute('tabindex'), da: d.classList.contains('cai-da') }; });
    await t.locator('.cai-dong').click({ force: true });
    k('K1f/A5 standalone: không dải ở Trang chủ; Tài khoản "Đã cài App ✓" (không bấm được: không role button / tabindex); bấm không mở gì, prompt 0', a === 0 && /Đã cài App ✓/.test(x.chu) && x.role === null && x.tab === null && x.da && (await dem(t, '.cai-bang')) === 0 && (await t.evaluate(() => window.__prompt)) === 0, JSON.stringify(x));
    k('K1f không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('ẩn khối ở /admin', { hop: 'accepted', token: true, luu: tuKhoa({ 'hien.cai.dai': false, 'hien.cai.taiKhoan': false }) }, async (t) => {
    await mo(t, '/trangchu'); await t.waitForTimeout(300); const a = await dem(t, '[class*="cai-"]');
    await mo(t, '/taikhoan'); const b = await dem(t, '[class*="cai-"]');
    k('A7 tắt hien.cai.dai + hien.cai.taiKhoan → dải và dòng biến mất (hiện lại khi bật)', a === 0 && b === 0, `a=${a} b=${b}`);
  });
  await ca('360 / 430 không tràn', { rong: 360, hop: 'accepted' }, async (t) => {
    await mo(t, '/trangchu'); await t.locator('.cai-dai').waitFor({ timeout: 3000 });
    const o = await t.evaluate(() => { const d = document.querySelector('.cai-dai').getBoundingClientRect(), p = document.querySelector('.phone').getBoundingClientRect(); return { traiOk: d.left >= p.left - 1, phaiOk: d.right <= p.right + 1, cao: d.height }; });
    k('A8 360px: dải không tràn khung điện thoại', o.traiOk && o.phaiOk && o.cao > 40, JSON.stringify(o));
  });
  await trinh.close();
}
