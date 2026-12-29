import { KHOA_TRAC_NGHIEM } from './tracNghiemLuu.js';
import { KHOA_GIO } from './gio.js';
import { KHOA_GIA_HAN } from './giaHan.js';
import { KHOA_TOM_TAT } from './tomTatLuu.js';
import { KHOA_DON_GUI, quenBoNho } from './datDon.js';
import { KHOA_KE_HOACH } from './kehoach.js';
import { KHOA_DIA_CHI_GIAO, KHOA_GHI_CHU_GIAO } from './giaoHang.js';
import { xoaKhoTieng } from './tiengNhac.js';
import { KHOA_CHUONG } from './chuongCuaBan.js';

// Dữ liệu của khách lưu TRÊN MÁY (localStorage) — quy tắc giữ / xoá ở MỘT chỗ (KH-LUU-1, chủ quán chốt 30.10):
//   hết phiên (401) → GIỮ; bấm "Đăng xuất" → XOÁ hết; người đăng nhập sau KHÁC người trước → XOÁ.
// "Cùng khách hay khác khách" so bằng dấu vết của số điện thoại ở khoá `kh_chu` (số thô không lưu). Dấu vết không phải bí mật:
// số điện thoại có ít số nên đoán ngược được — chỉ dùng để so, không dùng để chứng thực. Kho tiêm vào để thử (như tracNghiemLuu.js).
export const KHOA_CHU = 'kh_chu'; // export: App.jsx nghe đổi chủ máy từ tab khác (KH-PHIEN-TAB); hopTin.js nghe tab khác đổi khách (KH-SUA-NHO-4)
/** Mọi khoá dữ liệu khách. Tính năng mới lưu trên máy (kế hoạch và nhắc việc `kh_kehoach`…) thêm khoá của mình vào đây. */
export const KHOA_DUNG_VI = 'kh_dung_vi'; // công tắc "Trừ từ số dư ví" lần trước: '1' / '0' (KH-BAO-1 C1) — không nhớ PIN, không nhớ số tiền
export const KHOA_QUA_BAO = 'kh_qua_bao'; // đã hiện bảng báo Quà chào mừng lần đầu: '1' (KH-VI-2) — xoá khi Đăng xuất / khách khác như mọi khoá ở đây
// Thông báo đơn sẵn sàng (KH-TB-WEB, thongBaoDay.js): { id máy POS trả, bat, lan / luc "Để sau" } — gắn với MÁY này (không đưa vào tệp chuyển dữ liệu); không endpoint / keys.
export const KHOA_THONG_BAO = 'kh_thong_bao';
// Mời đánh giá App trên App Store (KH-TB-IOS, danhGiaApp.js): { don, luc } — số đơn đã xong + mốc lần mời gần nhất; không đưa vào tệp chuyển dữ liệu.
export const KHOA_DANH_GIA_APP = 'kh_danh_gia_app';
// Hộp tin 🔔 (KH-THONG-BAO, hopTin.js): mảng id tin khách đã chạm ("đã đọc" + đã báo /cham một lần) — không nội dung tin, không dữ liệu khách; không vào tệp chuyển dữ liệu.
// Khách chưa đăng nhập cũng đọc tin chung → khoá này KHÔNG tính là "dữ liệu chưa biết của ai" (KHOA_VANG_LAI).
export const KHOA_TIN_DA_DOC = 'kh_tin_da_doc';
export const KHOA_DU_LIEU = [KHOA_TRAC_NGHIEM, KHOA_GIO, KHOA_GIA_HAN, KHOA_TOM_TAT, KHOA_DON_GUI, KHOA_DUNG_VI, KHOA_KE_HOACH, KHOA_DIA_CHI_GIAO, KHOA_QUA_BAO, KHOA_THONG_BAO, KHOA_GHI_CHU_GIAO, KHOA_DANH_GIA_APP, KHOA_TIN_DA_DOC, KHOA_CHUONG]; // export: chuyenDuLieu / bài thử đọc (KH-IOS-WEB-3) — tệp chuyển dữ liệu chỉ lấy KHOA_CHUYEN, không gồm kh_thong_bao (gắn với máy)
/** Khoá không tính là "dữ liệu chưa biết của ai": giỏ của khách vãng lai phải còn khi khách đăng nhập lần đầu (KH-MUA-1 A4); ngày gia hạn không phải dữ liệu của khách (KH-UI-3b D3). */
const KHOA_VANG_LAI = [KHOA_GIO, KHOA_GIA_HAN, KHOA_TIN_DA_DOC];
const kho = () => localStorage;
const lay = (k) => (typeof k === 'function' ? k() : k);

/** Số điện thoại → dấu vết ngắn (cyrb53, 14 chữ số hex) để so sánh; "090…", "+8490…", "090 123 4567" cho cùng kết quả. Không có số → "". */
export function dauVet(sdt) {
  let so = String(sdt == null ? '' : sdt).replace(/\D/g, '');
  if (so.startsWith('84')) so = '0' + so.slice(2);
  if (!so) return '';
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < so.length; i++) {
    const c = so.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

/** Dấu vết của khách đang giữ dữ liệu trên máy; chưa có / kho chặn → null. */
export function docChu(k = kho) {
  try { return lay(k).getItem(KHOA_CHU) || null; } catch { return null; }
}
function xoaDuLieu(k) {
  xoaKhoTieng(); // tiếng nhắc tự ghi âm (KH-NHAC-2) ở IndexedDB, không nằm trong localStorage: cùng đường xoá với các khoá bên dưới
  KHOA_DU_LIEU.forEach((x) => { try { lay(k).removeItem(x); } catch { /* kho chặn: không có gì để xoá */ } });
}
function coDuLieu(k) {
  try { return KHOA_DU_LIEU.some((x) => !KHOA_VANG_LAI.includes(x) && lay(k).getItem(x) !== null); } catch { return false; }
}

/** Ghi chủ sở hữu; kho bị chặn → false. */
export function ghiChu(sdt, k = kho) {
  try { lay(k).setItem(KHOA_CHU, dauVet(sdt)); return true; } catch { return false; }
}

/** true = cùng khách, false = khác khách, 'chuaBiet' = chưa có `kh_chu`. */
export function cungKhach(sdt, k = kho) {
  const chu = docChu(k);
  return chu === null ? 'chuaBiet' : chu === dauVet(sdt);
}

/**
 * Gọi MỖI LẦN app biết số điện thoại của khách đang đăng nhập (GET /toi). Khác chủ cũ, hoặc có dữ liệu mà chưa biết của ai
 * (bản lưu từ trước việc này) → xoá dữ liệu cũ. Rồi ghi chủ mới. Trả true nếu đã xoá.
 */
export function doiKhach(sdt, k = kho) {
  if (!dauVet(sdt)) return false;
  const cung = cungKhach(sdt, k);
  const xoa = cung === false || (cung === 'chuaBiet' && coDuLieu(k));
  if (xoa) xoaDuLieu(k);
  if (cung !== true) { ghiChu(sdt, k); quenBoNho(); } // bản ghi đặt đơn trong bộ nhớ trang (kho chặn) không biết của ai → quên
  return xoa;
}

/** Chỉ khi khách BẤM "Đăng xuất": xoá dữ liệu khách và cả `kh_chu`. */
export function xoaTatCa(k = kho) {
  xoaDuLieu(k);
  try { lay(k).removeItem(KHOA_CHU); } catch { /* kho chặn */ }
}

/** Công tắc ví lần trước: true chỉ khi đã nhớ '1'; chưa nhớ / kho chặn → false. */
export function docDungVi(k = kho) {
  try { return lay(k).getItem(KHOA_DUNG_VI) === '1'; } catch { return false; }
}
/** Nhớ công tắc ví (khách vừa bấm). Kho chặn → không nhớ, không vỡ. */
export function ghiDungVi(bat, k = kho) {
  try { lay(k).setItem(KHOA_DUNG_VI, bat ? '1' : '0'); } catch { /* kho chặn: chỉ không nhớ */ }
}

/** Bảng báo Quà chào mừng đã hiện với khách đang giữ máy chưa; chưa / kho chặn → false. */
export function docQuaBao(k = kho) {
  try { return lay(k).getItem(KHOA_QUA_BAO) === '1'; } catch { return false; }
}
/** Nhớ đã báo (bảng vừa hiện). Kho chặn → không nhớ, không vỡ. */
export function ghiQuaBao(k = kho) {
  try { lay(k).setItem(KHOA_QUA_BAO, '1'); } catch { /* kho chặn: chỉ không nhớ */ }
}
