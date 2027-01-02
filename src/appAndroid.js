// Đang chạy trong App Android của quán (gói com.tuquyduong.app — trang web bọc bằng Trusted Web Activity) hay không. KH-ANDROID-3.
// App dùng CHUNG kho localStorage với Chrome → không được chỉ dựa vào dấu trên máy, kẻo ẩn nhầm cả khi khách mở web trong Chrome.
//   1. Lần tải đầu trong App: document.referrer = "android-app://com.tuquyduong.app/" → nhớ theo PHIÊN (sessionStorage), ghi thêm dấu "máy này từng mở App".
//   2. Mở từ thông báo: không có referrer, phiên mới → máy từng mở App + đang chạy dạng ứng dụng (standalone) trên Android → vẫn là App.
// Dấu máy `kh_may_app_android` = "1": không số, không mã, không phải dữ liệu của khách → không nằm trong luuMay.js, sống qua Đăng xuất.
import { trangThaiMay } from './androidMay.js';

const GOI_APP = 'android-app://com.tuquyduong.app';
export const KHOA_PHIEN = 'kh_trong_app_android';
export const KHOA_MAY = 'kh_may_app_android';

/** Hàm thuần: { referrer, phien, may, dungRieng (display-mode standalone / fullscreen), ua } → true khi là App Android. */
export function laAppAndroid({ referrer = '', phien = '', may = '', dungRieng = false, ua = '' } = {}) {
  const r = String(referrer || '').toLowerCase();
  if (r === GOI_APP || r.startsWith(`${GOI_APP}/`)) return true;
  if (phien === '1') return true;
  return may === '1' && dungRieng && /android/i.test(ua || '');
}

const doc = (kho, k) => { try { return window[kho].getItem(k) || ''; } catch { return ''; } };
const ghi = (kho, k) => { try { window[kho].setItem(k, '1'); } catch { /* kho bị chặn: chỉ nhớ trong trang */ } };
let nho = null;
/** Hỏi một lần mỗi lần tải trang (main.jsx gọi trước khi dựng App, lúc referrer còn nguyên). */
export function trongAppAndroid() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (nho === null) {
    let dungRieng = false;
    try { dungRieng = ['standalone', 'fullscreen'].some((m) => window.matchMedia(`(display-mode: ${m})`).matches); } catch { /* trình duyệt cũ */ }
    nho = laAppAndroid({ referrer: document.referrer, phien: doc('sessionStorage', KHOA_PHIEN), may: doc('localStorage', KHOA_MAY), dungRieng, ua: navigator.userAgent });
    if (nho) { ghi('sessionStorage', KHOA_PHIEN); ghi('localStorage', KHOA_MAY); }
  }
  // Có cửa của phần riêng (Chrome đã xác nhận người gửi) thì CHẮC CHẮN là App, dù mọi dấu ở trên đều mất: Uống thuốc, Chu kỳ không được lọt sang máy.
  if (!nho && trangThaiMay() !== 'khong') { nho = true; ghi('sessionStorage', KHOA_PHIEN); ghi('localStorage', KHOA_MAY); }
  return nho;
}

/** Những phần không có trong App Android (Google xếp vào nhóm y tế; chủ quán 26.12.2026): hai tiện ích, và `thetrang` = trắc nghiệm thể trạng (chủ quán 02.01.2027).
 * BỎ chữ nào là phần đó hiện lại đủ — chỉ bỏ SAU KHI tờ khai sức khoẻ với Google đã sửa và được duyệt (vì vậy không có công tắc ở /admin). */
export const AN_TRONG_APP_ANDROID = ['uongthuoc', 'chuky', 'thetrang'];
/** Đang ẩn phần thể trạng không. Mọi chỗ (App, Trang món, bảng lưu tệp) hỏi hàm này; kết quả khách đã lưu vẫn nằm yên trên máy. */
export const anTheTrang = (trongApp = trongAppAndroid(), ds = AN_TRONG_APP_ANDROID) => trongApp && ds.includes('thetrang');
/** Bản Kế hoạch để HIỆN và NHẮC: trong App Android bỏ thuốc + chu kỳ. Chỉ để tính, không bao giờ lưu bản này. */
export const bangDeHien = (bang, an = trongAppAndroid()) => (an ? { ...bang, thuoc: [], chuKy: { ...bang.chuKy, bat: false } } : bang);
