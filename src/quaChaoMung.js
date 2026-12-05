// Quà chào mừng trong ví (KH-VI-2, hợp đồng v32 "Ghi chú v32"): hàm thuần đọc `khach.qua_chao_mung` của GET /toi và tính "còn bao lâu".
// App CHỈ HIỆN: số tiền, số dư do POS tính — không cộng / trừ. Giờ là giờ VN của POS, đọc bằng mocTuChuoi (không new Date — CLAUDE.md §6).
// Làm tròn: con = het_han − bay_gio; ngay = floor, gio = floor phần dư (không hứa nhiều hơn) — Ví và bảng báo cùng một chữ "còn …".
// Đúng mốc het_han là đã hết. Bài thử: cong_cu/thu_KHVI2.js.
import { bayGio, coBayGio, mocTuChuoi } from './bayGio.js';
import { laNap, laThe } from './gio.js';
import { nd, ndHien } from './noiDung/nd.js';

const GIO = 3600000, NGAY = 24 * GIO;
const DANG_GIO_VN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;

/** `qua_chao_mung` của POS → { soTien, hetHan }; null / thiếu trường / số không nguyên dương / giờ sai dạng → null (không số bịa). */
export function docQua(q) {
  if (!q || typeof q !== 'object' || !Number.isInteger(q.so_tien) || q.so_tien <= 0) return null;
  if (typeof q.het_han !== 'string' || !DANG_GIO_VN.test(q.het_han) || !Number.isFinite(mocTuChuoi(q.het_han))) return null;
  return { soTien: q.so_tien, hetHan: q.het_han };
}

/** Quà còn lại tính tới `bay` (giờ VN của POS) → { soTien, ngay, gio }; hết hạn / hỏng → null. */
export function conLai(q, bay) {
  const qua = docQua(q), b = mocTuChuoi(bay);
  if (!qua || !Number.isFinite(b)) return null;
  const con = mocTuChuoi(qua.hetHan) - b;
  if (con <= 0) return null;
  return { soTien: qua.soTien, ngay: Math.floor(con / NGAY), gio: Math.floor((con % NGAY) / GIO) };
}

/** Quà của khách theo "bây giờ" của POS; chưa nhận `bay_gio` của POS → null (không đếm theo đồng hồ điện thoại). `mayMs` chỉ để thử. */
export const quaBayGio = (khach, mayMs) => (khach && coBayGio() ? conLai(khach.qua_chao_mung, bayGio(mayMs)) : null);

/** Chữ "còn …": từ 1 ngày / dưới 1 ngày / dưới 1 giờ (danh mục nội dung). */
export const chuCon = (c) => (c.ngay > 0 ? nd('vt.qua.ngay', { ngay: c.ngay, gio: c.gio }) : c.gio > 0 ? nd('vt.qua.gio', { gio: c.gio }) : nd('vt.qua.duoi'));

/** Bảng báo lần đầu: chưa báo (cờ `daBao` của luuMay) + công tắc bật + quà còn hạn → quà; còn lại null. */
export const quaCanBao = (khach, daBao, mayMs) => (!daBao && ndHien('hien.vi.quaBao') ? quaBayGio(khach, mayMs) : null);

/** Thanh toán: giỏ có thẻ hạng / nạp VÀ khách còn quà (công tắc dòng quà bật) → hiện dòng nhắc. Không đổi cách trả. */
export const canNhacQua = (gio, khach, mayMs) => ndHien('hien.vi.quaChao') && Array.isArray(gio) && gio.some((m) => laThe(m) || laNap(m)) && !!quaBayGio(khach, mayMs);

/** Số dư KHÔNG kể quà (chủ quán 05.12 — PIN bắt buộc giữ tiền khách tự bỏ ra): so_du_vi − quà POS trả; quà null / hỏng → quà = 0 (như cũ). */
export const soDuKhongQua = (khach) => khach.so_du_vi - ((docQua(khach.qua_chao_mung) || {}).soTien || 0);
