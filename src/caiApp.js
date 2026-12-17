// Cài App ra màn hình chính (KH-CAI-1). Mô-đun thuần, không JSX: giữ sự kiện cài của Android, nhận ra loại máy, nhớ mốc khách bấm × (ẩn 30 ngày).
// Sự kiện `beforeinstallprompt` có thể tới TRƯỚC khi màn vẽ → main.jsx gọi batDauNghe() trước khi dựng React. KHÔNG bao giờ tự bật hộp cài: chỉ khi khách bấm.
// Mốc ẩn là của MÁY (không phải dữ liệu khách, không nằm trong luuMay.js nên "Đăng xuất" không xoá) — cùng tiền lệ ngayManDau.js; đo bằng đồng hồ máy,
// chỉ quyết hiện / ẩn một dải mời (NGOẠI LỆ có chủ đích với CLAUDE.md §6: không dùng cho tiền, giờ mở cửa).

export const SO_NGAY_AN = 30;
export const KHOA_AN = 'tqd_cai_an';
const NGAY_MS = 24 * 3600 * 1000;
const DAU_LINK_APPSTORE = 'https://apps.apple.com/';
const TRINH_DUYET_NHO = /Zalo|FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|TikTok|musical_ly/;
const WEBVIEW_ANDROID = /Android[^)]*; wv\)/; // trình duyệt trong app khác trên Android (Shopee, Gmail, ngân hàng…) — không cài được, phải mở bằng trình duyệt (KH-CAI-2)
const MAY_IPHONE = /iPhone|iPad|iPod/;
// Huawei đời HarmonyOS mới: UA không còn chữ "Android" (KH-CAI-2, soát vòng 1). Chỉ TRÌNH DUYỆT HUAWEI coi như Android (cài được);
// ArkWeb / HarmonyOS không tên = trình duyệt trong app khác → trình duyệt nhỏ; máy tính "(PC;" → không mời.
const laHarmony = (u) => /OpenHarmony|HarmonyOS/.test(u) && !/Android/.test(u) && !/\(PC;/.test(u);
const laAndroidThat = (u) => /Android/.test(u);
// Thứ tự quan trọng: Messenger cũng mang FBAN → xét trước Facebook.
const TEN_TRINH_DUYET_NHO = [['Messenger', /Messenger/], ['Facebook', /FBAN|FBAV|FB_IAB/], ['Zalo', /Zalo/], ['Instagram', /Instagram/], ['TikTok', /TikTok|musical_ly/], ['Line', /Line\//]];

/**
 * Loại máy → 'trinh-duyet-nho' | 'da-cai' | 'ios-khac' | 'ios-safari' | 'android-hop' | 'android-khac' | 'khong'.
 * `trinh-duyet-nho` xét ĐẦU TIÊN (Zalo Android cũng có "Android" + "Safari/"). `chamDuoc`: máy cảm ứng — iPadOS giả UA Mac.
 * 'khong' gồm máy tính, UA không rõ, khung App iPhone (WKWebView không có "Safari/").
 * KH-CAI-2: WebView Android của app khác (`; wv)`) → 'trinh-duyet-nho' (hướng dẫn mở bằng trình duyệt); Huawei HarmonyOS mới (không có "Android") → nhánh Android.
 */
export function loaiMay({ ua, coHop, daCai, chamDuoc }) {
  const u = typeof ua === 'string' ? ua : '';
  if (TRINH_DUYET_NHO.test(u) || WEBVIEW_ANDROID.test(u) || (laHarmony(u) && !/HuaweiBrowser/.test(u))) return 'trinh-duyet-nho';
  if (daCai) return 'da-cai';
  if (laIphoneUa(u, chamDuoc)) {
    if (/CriOS|FxiOS|EdgiOS/.test(u)) return 'ios-khac';
    return /Safari\//.test(u) ? 'ios-safari' : 'khong';
  }
  if (laAndroidThat(u) || laHarmony(u)) return coHop ? 'android-hop' : 'android-khac';
  return 'khong';
}

/** UA của iPhone / iPad (kể cả iPadOS giả Mac khi cảm ứng) — dùng khi đang ở trình duyệt nhỏ (Zalo iPhone…) để mở thẳng App Store (KH-CAI-2). */
export function laIphoneUa(ua, chamDuoc = false) {
  const u = typeof ua === 'string' ? ua : '';
  return MAY_IPHONE.test(u) || (/Macintosh/.test(u) && chamDuoc === true);
}
/** UA điện thoại / máy tính bảng Android hoặc Huawei HarmonyOS (kể cả trình duyệt trong app) — dùng để biết "là điện thoại" ở trang /tai. */
export const laAndroidUa = (ua) => { const u = typeof ua === 'string' ? ua : ''; return laAndroidThat(u) || laHarmony(u); };

// Trình duyệt Android → mã bước hướng dẫn (KH-CAI-2). Thứ tự quan trọng: Samsung / Edge / Opera / Cốc Cốc / Xiaomi đều mang "Chrome/" → xét trước.
const TRINH_DUYET_ANDROID = [
  ['samsung', /SamsungBrowser\//], ['huawei', /HuaweiBrowser/], ['xiaomi', /MiuiBrowser|XiaoMi\//], ['opera', /OPR\/|OPT\/|Opera/],
  ['firefox', /Firefox\//], ['uc', /UCBrowser/], ['coccoc', /coc_coc|CocCoc/i], ['edge', /EdgA\//], ['chrome', /Chrome\//],
];
/** Mã trình duyệt Android đang dùng: samsung | huawei | xiaomi | opera | firefox | uc | coccoc | edge | chrome | chung (không đoán được). */
export function maTrinhDuyet(ua) {
  const u = typeof ua === 'string' ? ua : '';
  const t = TRINH_DUYET_ANDROID.find(([, re]) => re.test(u));
  return t ? t[0] : 'chung';
}
/** Trình duyệt nên mời "Mở bằng Chrome": không cài 1 chạm được và máy thường có Chrome (Huawei đời mới thường không có Chrome → không mời). */
export const nenMoChrome = (ma) => ['xiaomi', 'opera', 'firefox', 'uc', 'chung'].includes(ma);
/**
 * MỘT chỗ quyết có hiện nút "Mở bằng Chrome" không (mọi màn gọi hàm này — soát vòng 1 KH-CAI-2). Chỉ Android thật (có chữ "Android"; HarmonyOS mới không chạy link intent):
 * trình duyệt trong app CÓ TÊN (Zalo, Facebook… — WebView không tên có thể báo trang lỗi với link intent → không mời), hoặc trình duyệt Android không cài 1 chạm (nenMoChrome).
 */
export function moiMoChrome({ ua, loai }) {
  const u = typeof ua === 'string' ? ua : '';
  if (!laAndroidThat(u) || laIphoneUa(u)) return false;
  if (loai === 'trinh-duyet-nho') return TRINH_DUYET_NHO.test(u);
  return loai === 'android-khac' && nenMoChrome(maTrinhDuyet(u));
}
/** Link intent Android mở trang /cai-app trong Chrome; không có Chrome → Android mở đường lui (cùng trang) bằng trình duyệt mặc định. */
export function duongMoChrome(goc) {
  const g = typeof goc === 'string' ? goc.replace(/\/+$/, '') : '';
  const m = /^(https?):\/\/([^/?#\s]+)$/.exec(g);
  if (!m) return '';
  return `intent://${m[2]}/cai-app#Intent;scheme=${m[1]};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(`${g}/cai-app`)};end`;
}

/** Máy đang chạy khung App iPhone: UA iPhone / iPad / iPod mà `loaiMay` = 'khong' (WKWebView không có "Safari/"). Khi KH-IOS-WEB-1 vào (src/iphone.js): thay thân bằng `trongAppIphone()`. */
export const laKhungIphone = (ua, loai, chamDuoc = false) => loai === 'khong' && laIphoneUa(ua, chamDuoc); // iPadOS giả UA Mac: chỉ khi cảm ứng (như loaiMay)

/**
 * Nhánh của trang /tai (KH-TAI-1) → 'trong-app' | 'android' | 'ios-appstore' | 'ios-web' | 'nho' | 'khac'.
 * trong-app = khung App iPhone / PWA / App đã cài (bỏ lời mời tải); ios-appstore = iPhone + link App Store hợp lệ (kể cả iPhone đang ở Zalo… — KH-CAI-2);
 * ios-web = iPhone chưa có link; nho = điện thoại đang ở trình duyệt nhỏ (nút Cài App mở bảng "Mở bằng trình duyệt" — KH-CAI-2); khac = máy tính, UA lạ.
 */
export function nhanhTai({ loai, ua, chamDuoc, linkAppStore }) {
  if (loai === 'da-cai' || laKhungIphone(ua, loai, chamDuoc)) return 'trong-app';
  if (loai === 'trinh-duyet-nho') {
    if (laIphoneUa(ua, chamDuoc) && duongAppStore(linkAppStore)) return 'ios-appstore';
    return laIphoneUa(ua, chamDuoc) || laAndroidUa(ua) ? 'nho' : 'khac';
  }
  if (loai === 'android-hop' || loai === 'android-khac') return 'android';
  if (loai === 'ios-safari' || loai === 'ios-khac') return duongAppStore(linkAppStore) ? 'ios-appstore' : 'ios-web';
  return 'khac';
}

/** Tên ứng dụng chứa trình duyệt nhỏ ('Zalo', 'Facebook'…); không đoán được → ''. */
export function tenTrinhDuyetNho(ua) {
  const u = typeof ua === 'string' ? ua : '';
  const t = TEN_TRINH_DUYET_NHO.find(([, re]) => re.test(u));
  return t ? t[0] : '';
}

/** Đường link App Store hợp lệ (chỉ https://apps.apple.com/…, không khoảng trắng) hoặc ''. */
export function duongAppStore(s) {
  const x = typeof s === 'string' ? s.trim() : '';
  return x.startsWith(DAU_LINK_APPSTORE) && !/\s/.test(x) ? x : '';
}

// ----- sự kiện cài -----
let hop = null; // sự kiện beforeinstallprompt đang giữ (dùng MỘT lần)
let daCaiRoi = false; // đã nhận appinstalled trong phiên này
const nguoiNghe = new Set();
const daNghe = new WeakSet();
const bao = () => nguoiNghe.forEach((f) => f());

/** Bắt sự kiện cài. Gọi SỚM, trước khi dựng React; gọi lại cùng `muc` thì không nghe đôi. */
export function batDauNghe(muc = typeof window === 'undefined' ? null : window) {
  if (!muc || daNghe.has(muc)) return;
  daNghe.add(muc);
  muc.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); hop = e; bao(); });
  muc.addEventListener('appinstalled', () => { hop = null; daCaiRoi = true; bao(); });
}
export const coHopCai = () => hop !== null;
export const daCaiXong = () => daCaiRoi;
/** Nghe thay đổi (useSyncExternalStore); trả hàm bỏ nghe. */
export const ngheCaiApp = (f) => { nguoiNghe.add(f); return () => nguoiNghe.delete(f); };

/** Hiện hộp "Cài đặt" của Android: 'dong-y' | 'huy' | 'khong-co' (chưa có sự kiện / đã dùng / prompt lỗi). Mỗi sự kiện chỉ dùng một lần. */
export async function moHopCai() {
  const e = hop;
  if (!e) return 'khong-co';
  hop = null;
  bao();
  try {
    await e.prompt();
    const kq = await e.userChoice;
    return kq && kq.outcome === 'accepted' ? 'dong-y' : 'huy';
  } catch { return 'khong-co'; }
}

const laStandalone = () => {
  try { return (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch { return false; }
};
/** Loại máy NGAY BÂY GIỜ (đọc trình duyệt thật). Trả chuỗi → so sánh ổn định cho useSyncExternalStore. */
export function docLoaiMay() {
  if (typeof navigator === 'undefined') return 'khong';
  return loaiMay({ ua: navigator.userAgent, coHop: hop !== null, daCai: daCaiRoi || laStandalone(), chamDuoc: (navigator.maxTouchPoints || 0) > 1 });
}

// ----- mốc ẩn 30 ngày (kho tiêm vào để thử) -----
const kho = () => localStorage;
const lay = (k) => (typeof k === 'function' ? k() : k);
/** Còn trong 30 ngày kể từ lúc bấm × không. Mốc hỏng / ở tương lai (đồng hồ chỉnh lùi) → false (hiện). */
export const conAn = (moc, bay) => typeof moc === 'number' && Number.isFinite(moc) && moc > 0 && bay >= moc && bay - moc < SO_NGAY_AN * NGAY_MS;
/** Đang ẩn không. Kho chặn / lỗi → false (hiện). */
export function docAn(k = kho, bay = Date.now()) {
  try { return conAn(Number(lay(k).getItem(KHOA_AN)), bay); } catch { return false; }
}
/** Ghi mốc × (chỉ mốc giờ). Kho chặn → false. */
export function ghiAn(bay = Date.now(), k = kho) {
  try { lay(k).setItem(KHOA_AN, String(bay)); return true; } catch { return false; }
}
