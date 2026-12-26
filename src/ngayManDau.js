// Màn mở hiện lại sau N ngày (chủ quán 26.12.2026: ngày thường 10, dịp lễ 1 — sửa ở /admin `splash.soNgay`, `splash.soNgayDip`): nhớ NGÀY đã xem ở localStorage. Kho tiêm vào để thử.
import { gioVn } from './menuLuu.js';

const KHOA_NGAY_MAN_DAU = 'kh_ngay_man_dau';
const kho = () => localStorage;
const lay = (k) => (typeof k === 'function' ? k() : k);

// NGOẠI LỆ có chủ đích với CLAUDE.md §6: ngày theo ĐỒNG HỒ MÁY (giờ VN) — chỉ quyết hiện / không hiện hiệu ứng màn mở, KHÔNG dùng cho tiền, giờ mở cửa hay số liệu.
export const homNayMay = (bay = new Date()) => gioVn(bay).slice(0, 10);
/** Số ngày từ `a` tới `b` (YYYY-MM-DD); không đọc được → NaN. */
export const cachNgay = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
/** Tới lượt hiện chưa: chưa xem bao giờ / mốc hỏng / đồng hồ máy bị lùi → hiện; còn lại đủ `cach` ngày mới hiện. */
export function canHienManDau(ngayDaXem, homNay, cach = 1) {
  const d = cachNgay(ngayDaXem, homNay);
  return !(d >= 0 && d < cach);
}
/** Mở thẳng App (biểu tượng, địa chỉ gốc, Trang chủ) mới có màn mở; mở từ thông báo (`?mo=`), QR hoá đơn (`?ma=`), link món / đơn → vào thẳng. */
export const moTuCua = (duong, truyVan) => /^\/(trangchu\/?)?$/.test(duong || '/') && !['mo', 'ma', 'tin'].some((k) => new URLSearchParams(truyVan || '').has(k));

/** Ngày đã xem gần nhất; chưa có / kho chặn → null (→ hiện màn mở). */
export function docNgayDaXem(k = kho) {
  try { return lay(k).getItem(KHOA_NGAY_MAN_DAU); } catch { return null; }
}
export function ghiNgayDaXem(ngay, k = kho) {
  try { lay(k).setItem(KHOA_NGAY_MAN_DAU, ngay); return true; } catch { return false; }
}

// App iPhone báo "mở từ thông báo / liên kết / nhắc việc" SAU lần vẽ đầu (cầu nối) → App.jsx gọi tatManDau() cho màn mở nhường chỗ ngay; không tính là đã xem.
let khiTat = null;
export const ngheTatManDau = (f) => { khiTat = f; return () => { if (khiTat === f) khiTat = null; }; };
export const tatManDau = () => { if (khiTat) khiTat(); };
