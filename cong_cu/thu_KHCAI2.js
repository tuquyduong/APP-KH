#!/usr/bin/env node
// THỬ KH-CAI-2 — mọi điện thoại đều có nút "Cài App" (iPhone: App Store), kể cả Huawei HarmonyOS mới, trình duyệt trong app (Zalo, Facebook, Shopee…),
// Android không có hộp cài 1 chạm (bước theo trình duyệt + nút "Mở bằng Chrome"). Chủ quán yêu cầu 07:54 17.12.2026.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần src/caiApp.js + đọc nguồn + danh mục. Phần 2: App thật trong Chromium (không có / KHONG_TRINH_DUYET=1 → "BỎ QUA").
// Chạy: node cong_cu/thu_KHCAI2.js → dòng cuối "n đạt · m hỏng".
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


const NGAY = 24 * 3600 * 1000; void NGAY;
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
UA.harmony = 'Mozilla/5.0 (Phone; OpenHarmony 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36 ArkWeb/4.1.6.1 Mobile HuaweiBrowser/5.0.4.300';
UA.huaweiEmui = 'Mozilla/5.0 (Linux; Android 10; HUAWEI P30) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/99.0.4844.88 HuaweiBrowser/14.0.5.303 Mobile Safari/537.36';
UA.opera = 'Mozilla/5.0 (Linux; Android 13; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 OPR/79.0.4195.76592';
UA.xiaomi = 'Mozilla/5.0 (Linux; U; Android 13; vi-vn; 2201117TY) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/112.0.5615.136 Mobile Safari/537.36 XiaoMi/MiuiBrowser/14.5.6-gn';
UA.coccoc = 'Mozilla/5.0 (Linux; Android 13; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) coc_coc_browser/113.0.200 Chrome/107.0.0.0 Mobile Safari/537.36';
UA.edgeAndroid = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 EdgA/126.0.2592.80';
UA.lgWebView = 'Mozilla/5.0 (Linux; Android 12; SM-A125F Build/SP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/119.0.0.0 Mobile Safari/537.36 Shopee/3.20';
UA.harmonyZalo = 'Mozilla/5.0 (Phone; OpenHarmony 5.0; HarmonyOS 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36 ArkWeb/4.1.6.1 Mobile Zalo/24.1';
UA.harmonyApp = 'Mozilla/5.0 (Phone; OpenHarmony 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36 ArkWeb/4.1.6.1 Mobile';
UA.harmonyPc = 'Mozilla/5.0 (PC; OpenHarmony 5.0; HarmonyOS 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36 ArkWeb/4.1.6.1 HuaweiBrowser/5.0';
const LINK_AS = 'https://apps.apple.com/vn/app/tu-quy-duong/id1234567890';
const CAN_HAM = ['loaiMay', 'nhanhTai', 'maTrinhDuyet', 'nenMoChrome', 'moiMoChrome', 'duongMoChrome', 'laIphoneUa', 'laAndroidUa'];

(async () => {
  const CA0 = await nap('src/caiApp.js');
  console.log('A — hàm thuần src/caiApp.js');
  const thieuHam = CAN_HAM.filter((f) => !CA0 || typeof CA0[f] !== 'function');
  k('A0 src/caiApp.js có đủ hàm thuần của KH-CAI-2', thieuHam.length === 0, thieuHam.join(','));
  const CA = thieuHam.length ? null : CA0; // thiếu hàm → mọi ca A ĐỎ từng ca, không dừng giữa chừng
  const L = (ua, o = {}) => (CA && CA.loaiMay ? CA.loaiMay({ ua, coHop: false, daCai: false, chamDuoc: false, ...o }) : undefined);
  const N = (ua, link = '', o = {}) => (CA && CA.nhanhTai ? CA.nhanhTai({ loai: L(ua, o), ua, chamDuoc: !!o.chamDuoc, linkAppStore: link }) : undefined);
  k('A1 Huawei HarmonyOS mới (không có chữ Android) → nhánh Android: có hộp cài → android-hop, chưa → android-khac', L(UA.harmony, { coHop: true }) === 'android-hop' && L(UA.harmony) === 'android-khac');
  k('A1 Huawei đời EMUI (có Android) vẫn android-khac; Opera / Xiaomi / Cốc Cốc / Edge Android → android-*', [UA.huaweiEmui, UA.opera, UA.xiaomi, UA.coccoc, UA.edgeAndroid].every((u) => L(u) === 'android-khac'));
  k('A2 trình duyệt trong app Android không ghi tên (Shopee…, ; wv) → trinh-duyet-nho', L(UA.lgWebView) === 'trinh-duyet-nho' && L(UA.androidWebView) === 'trinh-duyet-nho');
  k('A2 máy tính / Mac / khung App iPhone / máy tính Huawei "(PC; OpenHarmony" vẫn khong (không mời cài)', [UA.chromeMay, UA.safariMac, UA.khungApp, UA.harmonyPc].every((u) => L(u) === 'khong'));
  k('A2 HarmonyOS: Zalo / app không tên (ArkWeb, không HuaweiBrowser) → trinh-duyet-nho (KHÔNG coi là trình duyệt Huawei)', L(UA.harmonyZalo) === 'trinh-duyet-nho' && L(UA.harmonyApp) === 'trinh-duyet-nho' && L(UA.harmonyApp, { coHop: true }) === 'trinh-duyet-nho');
  k('A3 nhanhTai: iPhone ở Zalo / Facebook / Messenger + có link → ios-appstore; chưa link → nho', [UA.zaloIos, UA.facebookIos, UA.messenger].every((u) => N(u, LINK_AS) === 'ios-appstore' && N(u) === 'nho'));
  k('A4 nhanhTai: Android ở Zalo / Facebook / Shopee → nho (có nút Cài App), kể cả có link App Store', [UA.zaloAndroid, UA.facebookAndroid, UA.lgWebView].every((u) => N(u, LINK_AS) === 'nho'));
  k('A4 nhanhTai: Huawei HarmonyOS mới → android; máy tính → khac; link App Store sai dạng ở Zalo iPhone → nho', N(UA.harmony) === 'android' && N(UA.chromeMay, LINK_AS) === 'khac' && N(UA.zaloIos, 'https://evil.example/apps.apple.com/') === 'nho');
  const M = (u) => (CA && CA.maTrinhDuyet ? CA.maTrinhDuyet(u) : undefined);
  const mong = [[UA.samsung, 'samsung'], [UA.harmony, 'huawei'], [UA.huaweiEmui, 'huawei'], [UA.xiaomi, 'xiaomi'], [UA.opera, 'opera'], [UA.firefoxAndroid, 'firefox'], [UA.coccoc, 'coccoc'], [UA.edgeAndroid, 'edge'], [UA.chromeAndroid, 'chrome'], ['', 'chung'], [undefined, 'chung']];
  const sai = mong.filter(([u, m]) => M(u) !== m);
  k('A5 maTrinhDuyet nhận đúng 9 trình duyệt Android (Samsung / Edge / Opera / Cốc Cốc / Xiaomi mang "Chrome/" vẫn ra đúng tên); lạ → chung', sai.length === 0, sai.map(([u, m]) => `${m}≠${M(u)}`).join(','));
  k('A5 nenMoChrome: mời mở Chrome cho Xiaomi / Opera / Firefox / UC / lạ; KHÔNG cho Chrome / Edge / Samsung / Cốc Cốc / Huawei', !!CA && CA.nenMoChrome
    && ['xiaomi', 'opera', 'firefox', 'uc', 'chung'].every(CA.nenMoChrome) && !['chrome', 'edge', 'samsung', 'coccoc', 'huawei'].some(CA.nenMoChrome));
  const MC = (ua, o = {}) => (CA ? CA.moiMoChrome({ ua, loai: L(ua, o) }) : undefined);
  k('A6 moiMoChrome CÓ: Zalo / Facebook / Instagram Android; Opera / Firefox / Xiaomi Android chưa có hộp cài', [UA.zaloAndroid, UA.facebookAndroid, UA.instagram, UA.opera, UA.firefoxAndroid, UA.xiaomi].every((u) => MC(u) === true));
  const khongMoi = [['Chrome', UA.chromeAndroid], ['Samsung', UA.samsung], ['Edge', UA.edgeAndroid], ['Cốc Cốc', UA.coccoc], ['Huawei EMUI', UA.huaweiEmui], ['HarmonyOS', UA.harmony], ['Zalo HarmonyOS', UA.harmonyZalo],
    ['app không tên HarmonyOS', UA.harmonyApp], ['Shopee wv', UA.lgWebView], ['WebView không tên', UA.androidWebView], ['Zalo iPhone', UA.zaloIos], ['Facebook iPhone', UA.facebookIos], ['máy tính', UA.chromeMay], ['khung App iPhone', UA.khungApp]];
  const moiSai = khongMoi.filter(([, u]) => MC(u) !== false);
  k('A6 moiMoChrome KHÔNG: Chrome / Samsung / Edge / Cốc Cốc / Huawei / mọi HarmonyOS / WebView không tên / iPhone / máy tính', moiSai.length === 0, moiSai.map(([t]) => t).join(','));
  k('A6 moiMoChrome: Opera ĐÃ có hộp cài (android-hop) → không mời', MC(UA.opera, { coHop: true }) === false);
  const dc = CA ? CA.duongMoChrome('https://tuquyduong.com') : '';
  k('A5 duongMoChrome: intent mở /cai-app bằng Chrome, có đường lui https://…/cai-app (mã hoá)', dc === 'intent://tuquyduong.com/cai-app#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=https%3A%2F%2Ftuquyduong.com%2Fcai-app;end', dc);
  k('A5 duongMoChrome: gốc không phải http(s) / có đường dẫn / rỗng → "" (không dựng link lạ); http giữ scheme http', CA && CA.duongMoChrome('http://kh.test').includes(';scheme=http;') && ['ftp://kh.test', 'https://a.com/x', 'javascript:alert(1)', '', null].every((g) => CA.duongMoChrome(g) === '') && CA.duongMoChrome('https://tuquyduong.com/') === dc);
  k('A5 laIphoneUa: iPhone / iPad / iPadOS giả Mac + cảm ứng; Mac không cảm ứng / Android → false', !!CA && CA.laIphoneUa(UA.zaloIos) && CA.laIphoneUa(UA.safariIpadMac, true) && !CA.laIphoneUa(UA.safariMac) && !CA.laIphoneUa(UA.zaloAndroid));

  console.log('B — đọc nguồn + danh mục');
  const bang = code('src/components/BangCaiApp.jsx'), cai = code('src/pages/CaiApp.jsx'), tai = code('src/pages/TaiApp.jsx');
  k('B1 chamVao: iPhone ở trình duyệt nhỏ + có link → mở thẳng App Store (laIphoneUa)', /iphoneNho\s*=\s*loai === 'trinh-duyet-nho' && laIphoneUa\(/.test(bang) && /loai === 'ios-khac' \|\| iphoneNho\)\) \{ location\.href = link/.test(bang));
  const nutMC = (/export function NutMoChrome\(\{ loai \}\) \{[\s\S]*?\n\}/.exec(bang) || [''])[0];
  k('B2 NutMoChrome tự quyết bằng MỘT hàm: if (!ndHien(hien.cai.moChrome) || !duong || !moiMoChrome({ ua, loai })) return null; là thẻ <a href> (khách bấm mới mở)',
    /\n  if \(!ndHien\('hien\.cai\.moChrome'\) \|\| !duong \|\| !moiMoChrome\(\{ ua: navigator\.userAgent, loai \}\)\) return null;\n/.test(nutMC) && /<a className="cai-chrome" href=\{duong\}/.test(nutMC));
  const goiMC = [...bang.matchAll(/<NutMoChrome[^>]*\/>/g), ...cai.matchAll(/<NutMoChrome[^>]*\/>/g)].map((m) => m[0]);
  k('B2 mọi chỗ gọi <NutMoChrome …/> chỉ truyền loai, KHÔNG bọc điều kiện riêng (3 chỗ: bảng Android, bảng trình duyệt nhỏ, /cai-app)', goiMC.length === 3 && goiMC.every((x) => /^<NutMoChrome loai=(\{loai\}|"trinh-duyet-nho") \/>$/.test(x))
    && !/&& <NutMoChrome/.test(bang + cai) && !/nenMoChrome|laAndroidUa/.test(bang + cai), goiMC.join(' | '));
  k('B2 bảng Android: chip trình duyệt + bước theo trình duyệt (buocAndroid) + dòng ghi chú', /<ChipTrinhDuyet ma=\{ma\} \/>/.test(bang) && /buocAndroid\(ma\)\.map/.test(bang) && /'cai\.and\.ghiChu'/.test(bang));
  const QT = await nap('src/noiDung/quanTri.js');
  k('B2 Chế độ sửa (/admin): link Mở bằng Chrome nằm trong NUT_KHOA_KHI_SUA (rời App = nút làm thật)', !!QT && (QT.NUT_KHOA_KHI_SUA || []).includes('cai.and.moChrome'));
  k('B3 trang /cai-app dùng bước theo trình duyệt (buocAndroid + ChipTrinhDuyet); trang /tai có nút Cài App cho nhánh nho', /buocAndroid\(ma\)\.slice\(0, 2\)/.test(cai) && /const ma = maTrinhDuyet\(navigator\.userAgent\);/.test(cai) && /<ChipTrinhDuyet/.test(cai) && /nhanh === 'android' \|\| nhanh === 'nho' \? 'tai\.nut\.cai'/.test(tai));
  const ND = await nap('src/noiDung/nd.js'), DM = await nap('src/noiDung/nd/index.js');
  const ds = DM ? (DM.DANH_MUC || []) : [];
  const can = ['cai.and.chip', 'cai.and.ghiChu', 'cai.and.moChrome', 'cai.and.moChrome.phu', 'hien.cai.moChrome',
    ...['chrome', 'edge', 'coccoc', 'samsung', 'huawei', 'xiaomi', 'opera', 'firefox', 'uc'].map((x) => `cai.td.${x}.ten`),
    ...['samsung', 'huawei', 'opera', 'firefox', 'chung'].flatMap((x) => [`cai.td.${x}.b1`, `cai.td.${x}.b2`])];
  const thieu = can.filter((x) => !ds.some((m) => m.khoa === x && m.man === 'Cài App'));
  k('B4 đủ 24 khoá mới trong nhóm "Cài App" (sửa được ở /admin, tới được qua Trang chủ / Tài khoản)', thieu.length === 0, thieu.join(','));
  const mc = ds.find((m) => m.khoa === 'hien.cai.moChrome');
  k('B4 hien.cai.moChrome là battat mặc định bật; danh mục hợp lệ (kiemDanhMuc)', !!mc && mc.loai === 'battat' && mc.macDinh === true && !!ND && ND.kiemDanhMuc(ds).length === 0);
  const sam = ds.find((m) => m.khoa === 'cai.td.samsung.b2');
  k('B4 bước Samsung: "Thêm trang vào" rồi "Màn hình chờ" (Samsung Việt Nam gọi màn hình chính là "Màn hình chờ")', !!sam && /Thêm trang vào/.test(sam.macDinh) && /Màn hình chờ/.test(sam.macDinh));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } }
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
  const chuBang = (t) => t.locator('.cai-bang').first().textContent().catch(() => '');
  const moBang = async (t, sel) => { await t.locator('.cai-nut').click(); await t.locator(sel).waitFor({ timeout: 2500 }).catch(() => {}); };

  await ca('Huawei HarmonyOS mới: có dải + bảng bước Huawei', { ua: UA.harmony }, async (t, loi) => {
    await mo(t, '/trangchu');
    k('C1 HarmonyOS: dải Cài App hiện ở Trang chủ', (await dem(t, '.cai-dai .cai-nut')) === 1);
    await moBang(t, '[data-cai="android"]');
    const c = await chuBang(t);
    k('C1 bấm Cài App → bảng Android "Bạn đang dùng Trình duyệt Huawei", bước Huawei, KHÔNG nút Mở bằng Chrome', /Bạn đang dùng Trình duyệt Huawei/.test(c) && /Thêm lối tắt/.test(c) && (await dem(t, '.cai-chrome')) === 0, c.slice(0, 200));
    k('C1 không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('Huawei HarmonyOS + hộp cài', { ua: UA.harmony, hop: 'accepted' }, async (t) => {
    await mo(t, '/trangchu'); await t.locator('.cai-nut').click();
    k('C1 HarmonyOS trình duyệt có hộp cài → bấm Cài App là hiện hộp (prompt 1 lần), không bảng', (await t.evaluate(() => window.__prompt)) === 1 && (await dem(t, '.cai-bang')) === 0);
  });
  await ca('Samsung Internet chưa có hộp cài', { ua: UA.samsung }, async (t) => {
    await mo(t, '/trangchu'); await moBang(t, '[data-cai="android"]');
    const c = await chuBang(t);
    k('C2 Samsung: "Bạn đang dùng Samsung Internet" + "Thêm trang vào" → "Màn hình chờ" + bước 3 chung; không nút Mở bằng Chrome', /Bạn đang dùng Samsung Internet/.test(c) && /Thêm trang vào/.test(c) && /Màn hình chờ/.test(c) && (await dem(t, '[data-cai="android"] .cai-b')) === 3 && (await dem(t, '.cai-chrome')) === 0, c.slice(0, 200));
  });
  await ca('Opera: nút Mở bằng Chrome', { ua: UA.opera }, async (t, loi) => {
    await mo(t, '/trangchu'); await moBang(t, '[data-cai="android"]');
    const href = await t.locator('.cai-chrome').getAttribute('href').catch(() => '');
    const c = await chuBang(t);
    k('C3 Opera: "Bạn đang dùng Opera" + nút "Mở bằng Chrome để cài nhanh" (intent tới /cai-app) + bước Opera', /Bạn đang dùng Opera/.test(c) && /Mở bằng Chrome để cài nhanh/.test(c) && /^intent:\/\/kh\.test\/cai-app#Intent;scheme=http;package=com\.android\.chrome;S\.browser_fallback_url=http%3A%2F%2Fkh\.test%2Fcai-app;end$/.test(href || '') && /Thêm vào…/.test(c), `href=${href}`);
    k('C3 không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('Chrome Android chưa có hộp: bước cũ, không nút Chrome', { ua: UA.chromeAndroid }, async (t) => {
    await mo(t, '/trangchu'); await moBang(t, '[data-cai="android"]');
    const c = await chuBang(t);
    k('C4 Chrome: "Bạn đang dùng Chrome" + bước cũ (Cài đặt ứng dụng / Thêm vào màn hình chính), không nút Mở bằng Chrome', /Bạn đang dùng Chrome/.test(c) && /Cài đặt ứng dụng/.test(c) && (await dem(t, '.cai-chrome')) === 0, c.slice(0, 160));
  });
  await ca('Zalo Android', { ua: UA.zaloAndroid }, async (t, loi) => {
    await mo(t, '/trangchu'); await moBang(t, '[data-cai="nho"]');
    k('C5 Zalo Android: bảng Mở bằng trình duyệt có nút "Mở bằng Chrome để cài nhanh"', (await dem(t, '[data-cai="nho"] .cai-chrome')) === 1);
    k('C5 không lỗi trang', loi.length === 0, loi.join(' | '));
  });
  await ca('Shopee (wv) Android: có dải', { ua: UA.lgWebView }, async (t) => {
    await mo(t, '/trangchu');
    k('C5 trình duyệt trong Shopee: dải Cài App hiện; bấm → bảng Mở bằng trình duyệt', (await dem(t, '.cai-dai .cai-nut')) === 1);
    await moBang(t, '[data-cai="nho"]');
    k('C5 bảng Mở bằng trình duyệt mở', (await dem(t, '[data-cai="nho"]')) === 1);
  });
  await ca('Zalo iPhone + link App Store', { ua: UA.zaloIos, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t) => {
    await mo(t, '/trangchu'); await t.locator('.cai-nut').click();
    await t.waitForURL(/apps\.apple\.com/, { timeout: 3000 }).catch(() => {});
    k('C6 iPhone trong Zalo, quán đã có link App Store: bấm Cài App → mở thẳng App Store (không bảng hướng dẫn)', /apps\.apple\.com/.test(t.url()), t.url());
  });
  await ca('Zalo trên Huawei HarmonyOS', { ua: UA.harmonyZalo }, async (t) => {
    await mo(t, '/trangchu'); await moBang(t, '[data-cai="nho"]');
    k('C5 Zalo trên HarmonyOS mới: bảng Mở bằng trình duyệt, KHÔNG nút Mở bằng Chrome (máy không chạy link intent / thường không có Chrome)', (await dem(t, '[data-cai="nho"]')) === 1 && (await dem(t, '.cai-chrome')) === 0);
  });
  await ca('Opera + tắt nút Chrome ở /admin', { ua: UA.opera, luu: tuKhoa({ 'hien.cai.moChrome': false }) }, async (t) => {
    await mo(t, '/trangchu'); await moBang(t, '[data-cai="android"]');
    k('C3 chủ quán tắt hien.cai.moChrome ở /admin → Opera không còn nút Mở bằng Chrome, vẫn đủ 3 bước', (await dem(t, '.cai-chrome')) === 0 && (await dem(t, '[data-cai="android"] .cai-b')) === 3);
  });
  await ca('Zalo iPhone chưa có link', { ua: UA.zaloIos }, async (t) => {
    await mo(t, '/trangchu'); await moBang(t, '[data-cai="nho"]');
    k('C6 iPhone trong Zalo, chưa có link: vẫn bảng Mở bằng trình duyệt; KHÔNG nút Mở bằng Chrome', (await dem(t, '[data-cai="nho"]')) === 1 && (await dem(t, '.cai-chrome')) === 0);
  });
  await ca('/tai trong Zalo Android', { ua: UA.zaloAndroid }, async (t) => {
    await mo(t, '/tai');
    k('C7 trang /tai (QR bill) mở trong Zalo Android: có nút "Cài App Tứ Quý Đường"', /Cài App Tứ Quý Đường/.test(await t.locator('.tai-nut').textContent().catch(() => '')));
    await t.locator('.tai-nut').click(); await t.locator('[data-cai="nho"]').waitFor({ timeout: 2500 }).catch(() => {});
    k('C7 bấm → bảng Mở bằng trình duyệt (có nút Mở bằng Chrome)', (await dem(t, '[data-cai="nho"] .cai-chrome')) === 1);
  });
  await ca('/tai trong Zalo iPhone + link', { ua: UA.zaloIos, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t) => {
    await mo(t, '/tai');
    k('C7 trang /tai trong Zalo iPhone (có link): nút App Store', (await dem(t, '.tai-nut')) === 1);
    await t.locator('.tai-nut').click(); await t.waitForURL(/apps\.apple\.com/, { timeout: 3000 }).catch(() => {});
    k('C7 bấm nút ở /tai (Zalo iPhone) → sang App Store', /apps\.apple\.com/.test(t.url()), t.url());
  });
  await ca('/tai?ma trong Zalo Android', { ua: UA.zaloAndroid }, async (t) => {
    await mo(t, '/tai?ma=ABCD1234');
    k('C7 /tai có mã hoá đơn trong Zalo Android: hiện khối mã (khách sao chép trước khi sang Chrome cài App, không mất điểm)', (await dem(t, '.tai-ma')) === 1 && (await dem(t, '.tai-nut')) === 1);
  });
  await ca('/cai-app Zalo iPhone + link', { ua: UA.zaloIos, luu: tuKhoa({ 'cai.appStore': LINK_AS }) }, async (t) => {
    await t.goto(GOC_URL + '/cai-app'); await t.waitForURL(/apps\.apple\.com/, { timeout: 4000 }).catch(() => {});
    k('C8 /cai-app (QR quầy) mở trong Zalo iPhone, có link → sang thẳng App Store', /apps\.apple\.com/.test(t.url()), t.url());
  });
  await ca('/cai-app Firefox Android', { ua: UA.firefoxAndroid }, async (t) => {
    await mo(t, '/cai-app'); await t.locator('.cai-t-nut').click(); await t.locator('[data-cai="android-trang"]').waitFor({ timeout: 2500 }).catch(() => {});
    const c = await t.locator('[data-cai="android-trang"]').textContent().catch(() => '');
    k('C8 trang /cai-app (Firefox): bước Firefox + chip + nút Mở bằng Chrome', /Bạn đang dùng Firefox/.test(c) && /bản mới ghi/.test(c) && /Mở bằng Chrome/.test(c), c.slice(0, 200));
  });
  await ca('Máy tính: không đổi', { ua: UA.chromeMay, rong: 1280 }, async (t) => {
    await mo(t, '/trangchu');
    k('C9 máy tính: vẫn không dải Cài App (ngoài phạm vi việc này)', (await dem(t, '.cai-dai')) === 0);
  });
  await trinh.close();
}
