// Quà chào mừng trong ví (KH-VI-2, hợp đồng v32 "Ghi chú v32"): hàm thuần đọc `khach.qua_chao_mung` của GET /toi và tính "còn bao lâu".
// App CHỈ HIỆN: số tiền, số dư do POS tính — không cộng / trừ. Giờ là giờ VN của POS, đọc bằng mocTuChuoi (không new Date — CLAUDE.md §6).
// Làm tròn: con = het_han − bay_gio; ngay = floor, gio = floor phần dư (không hứa nhiều hơn); ngayTron = ceil (bảng báo "dùng trong N ngày").
// Đúng mốc het_han là đã hết. Bài thử: cong_cu/thu_KHVI2.js.
import { bayGio, coBayGio, mocTuChuoi } from './bayGio.js';

const GIO = 3600000, NGAY = 24 * GIO;
const DANG_GIO_VN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;

/** `qua_chao_mung` của POS → { soTien, hetHan }; null / thiếu trường / số không nguyên dương / giờ sai dạng → null (không số bịa). */
export function docQua(q) {
  if (!q || typeof q !== 'object' || !Number.isInteger(q.so_tien) || q.so_tien <= 0) return null;
  if (typeof q.het_han !== 'string' || !DANG_GIO_VN.test(q.het_han) || !Number.isFinite(mocTuChuoi(q.het_han))) return null;
  return { soTien: q.so_tien, hetHan: q.het_han };
}

/** Quà còn lại tính tới `bay` (giờ VN của POS) → { soTien, ngay, gio, ngayTron }; hết hạn / hỏng → null. */
export function conLai(q, bay) {
  const qua = docQua(q), b = mocTuChuoi(bay);
  if (!qua || !Number.isFinite(b)) return null;
  const con = mocTuChuoi(qua.hetHan) - b;
  if (con <= 0) return null;
  return { soTien: qua.soTien, ngay: Math.floor(con / NGAY), gio: Math.floor((con % NGAY) / GIO), ngayTron: Math.ceil(con / NGAY) };
}

/** Quà của khách theo "bây giờ" của POS; chưa nhận `bay_gio` của POS → null (không đếm theo đồng hồ điện thoại). `mayMs` chỉ để thử. */
export const quaBayGio = (khach, mayMs) => (khach && coBayGio() ? conLai(khach.qua_chao_mung, bayGio(mayMs)) : null);
