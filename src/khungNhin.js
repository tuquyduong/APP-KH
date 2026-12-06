// Khung nhìn của App (KH-IOS-WEB-5): App iPhone mở lại sau khi xuống nền đôi khi còn phóng (~1,2 lần) / lệch ngang.
// Khi trang hiện lại (visibilitychange / pageshow) mà khung nhìn lệch → cuộn ngang về 0, bỏ phóng. Bình thường: không làm gì.
// Khung App iPhone chưa có hàm "quay lại App" trong web; khung phát `pageshow` thì hàm này chạy.
import { trongAppIphone } from './iphone.js';

/** true khi trang lệch ngang (≥ 1px) hoặc đang phóng / thu (scale lệch 1 quá 1 %). Số hỏng / thiếu → false. */
export function khungNhinLech({ scrollX, scale } = {}) {
  const ngang = Number.isFinite(scrollX) && Math.abs(scrollX) >= 1;
  const phong = Number.isFinite(scale) && Math.abs(scale - 1) > 0.01;
  return ngang || phong;
}

/** true trên iPhone / iPad / iPod — cả iPadOS (báo "Macintosh" mà có cảm ứng nhiều điểm). */
export function laMayIOS(nav) {
  const ua = String((nav && nav.userAgent) || '');
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1);
}
const mayIOS = (win) => laMayIOS(win && win.navigator) || trongAppIphone();
const boGioiHan = (c) => c.replace(/,\s*(maximum|minimum)-scale=[^,]*/g, ''); // bỏ giới hạn tỉ lệ App tự thêm (bản gốc index.html không có)

/** KH-NHAP-PHONG-2: máy iOS → thẻ meta LUÔN có maximum-scale=1: iOS không tự phóng khi chạm ô nhập. Safari vẫn cho chụm phóng (bỏ qua maximum-scale
 *  với thao tác người dùng); WKWebView (khung App iPhone, Zalo, Chrome iOS…) có thể không — xem Câu hỏi của viec/KH-NHAP-PHONG-2/trang_thai.md.
 *  Máy khác không đổi (Android tôn trọng maximum-scale → khoá chụm phóng). */
export function khoaTuPhongIOS(win, doc) {
  const the = mayIOS(win) && doc.querySelector('meta[name="viewport"]');
  if (the) the.setAttribute('content', `${boGioiHan(the.getAttribute('content') || '')}, maximum-scale=1`);
}

// Vùng cuộn của App (demo_1.css): .phone overflow:hidden (lệnh / iOS tự cuộn tới ô nhập vẫn đặt được scrollLeft) và .screens overflow-y:auto.
const VUNG_CUON = ['.phone', '.screens'];

/** Chuẩn lại khung nhìn nếu lệch. Đang phóng: máy khác tạm thêm maximum-scale=1 vào thẻ meta rồi trả lại nội dung không có maximum-scale (vẫn chụm phóng được).
 *  Máy iOS: không bao giờ gỡ maximum-scale=1 (bản cố định của khoaTuPhongIOS). */
export function chuanLaiKhungNhin(win, doc) {
  if (doc.visibilityState === 'hidden') return false;
  const scale = win.visualViewport ? win.visualViewport.scale : undefined;
  const lechTrong = VUNG_CUON.map((s) => doc.querySelector(s)).filter((e) => e && khungNhinLech({ scrollX: e.scrollLeft }));
  if (!khungNhinLech({ scrollX: win.scrollX, scale }) && !lechTrong.length) return false;
  win.scrollTo(0, win.scrollY || 0);
  for (const e of lechTrong) e.scrollLeft = 0;
  const the = khungNhinLech({ scale }) && doc.querySelector('meta[name="viewport"]');
  if (the) {
    // gốc = nội dung đã LỌC maximum-/minimum-scale: hai lần gọi nối nhau (visibilitychange + pageshow) không lấy bản đang tạm làm gốc
    const goc = boGioiHan(the.getAttribute('content') || ''), tam = `${goc}, maximum-scale=1`, ios = mayIOS(win);
    // iOS đã có sẵn `tam` (bản cố định): phải ghi chuỗi KHÁC thì mới chuẩn lại được → tạm thêm minimum-scale=1, rồi trả về bản cố định
    the.setAttribute('content', ios ? `${tam}, minimum-scale=1` : tam);
    win.setTimeout(() => the.setAttribute('content', ios ? tam : goc), 100);
  }
  return true;
}

// Ô nhập (KH-NHAP-PHONG-1, chủ quán 06.12): iPhone tự phóng khi chạm ô có chữ < 16px (App giữ cỡ chữ demo) và KHÔNG tự thu lại khi nhập xong
// → rời ô nhập mà không sang ô nhập khác thì chuẩn lại khung nhìn. Cùng một chỗ cho Safari, App trên màn hình chính, App iPhone, Android.
const KIEU_KHONG_GO = /^(checkbox|radio|button|submit|reset|range|color|file|hidden|image)$/i;
export const CHO_ROI_O = 300; // ms — đủ để sang ô kế (focusout rồi focusin) và bàn phím bắt đầu đóng

/** true khi `el` là chỗ gõ chữ làm iPhone tự phóng: input gõ chữ, textarea, select, vùng contenteditable. */
export function laONhap(el) {
  if (!el || typeof el.tagName !== 'string') return false;
  const ten = el.tagName.toUpperCase();
  if (ten === 'TEXTAREA' || ten === 'SELECT') return true;
  if (ten === 'INPUT') return !KIEU_KHONG_GO.test(el.type || 'text');
  return el.isContentEditable === true;
}

/** Sau khi rời một ô nhập: chờ CHO_ROI_O; đang ở ô nhập khác thì để yên (đang nhập tiếp), không thì chuẩn lại khung nhìn. */
export function sauKhiRoiO(win, doc) {
  win.setTimeout(() => { if (!laONhap(doc.activeElement)) chuanLaiKhungNhin(win, doc); }, CHO_ROI_O);
}

/** Gọi một lần lúc mở App (main.jsx). */
export function theoDoiKhungNhin() {
  khoaTuPhongIOS(window, document);
  const chay = () => chuanLaiKhungNhin(window, document);
  document.addEventListener('visibilitychange', chay);
  window.addEventListener('pageshow', chay);
  document.addEventListener('focusout', (e) => { if (laONhap(e.target)) sauKhiRoiO(window, document); }, true);
}
