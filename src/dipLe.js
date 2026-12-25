// Áo dịp lễ (KH-TET-1, chủ quán 24–25.12): chỉ KHOÁC lớp ngoài (màu, hình góc, lời chúc) — không đổi bố cục, giá, chữ chính. Hàm thuần.
// Tết Nguyên đán tự bật từ 23 tháng Chạp đến hết mùng 10 tháng Giêng (âm lịch — LUNAR của lich.js). Ngày lấy theo giờ POS (bayGio), không đồng hồ máy.
import { LUNAR } from './lich.js';

/** Các chỗ khoác áo Tết — mỗi chỗ một công tắc `hien.dip.tet.<chỗ>` ở /admin (chủ quán 24.12: giữ cả 9 chỗ). */
export const CHO_TET = ['manMo', 'goc', 'chao', 'banner', 'the', 'nen', 'roi', 'tab', 'nut'];

const ngayCua = (chuoi) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(chuoi || '')); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; };

/** Ngày dương `YYYY-MM-DD…` → { d, m, y, leap } âm lịch; sai → null. */
export function amLich(chuoi) {
  const n = ngayCua(chuoi);
  if (!n) return null;
  const a = LUNAR.solar2lunar(n.d, n.m, n.y);
  return a && Number.isInteger(a.d) ? a : null;
}

/** Ngày có nằm trong khoảng Tết (23 tháng Chạp → mùng 10 tháng Giêng, không tính tháng nhuận) không. */
export function trongTet(chuoi) {
  const a = amLich(chuoi);
  if (!a || a.leap) return false;
  return (a.m === 12 && a.d >= 23) || (a.m === 1 && a.d <= 10);
}

/** Tên năm âm của cái Tết đang ăn / sắp tới: từ tháng 6 âm trở đi → Tết năm sau ("Đinh Mùi"); tháng 1–5 → Tết năm nay vừa qua; sai → ''. */
export function namTet(chuoi) {
  const a = amLich(chuoi);
  if (!a) return '';
  return LUNAR.yearName(a.m >= 6 ? a.y + 1 : a.y) || '';
}

/**
 * Dịp đang khoác: 'tet' hoặc null. `theoLich` = công tắc "tự bật theo lịch" (hien.dip.tet), `batNgay` = "bật ngay" (dip.tet.batNgay — xem trước / ngoài lịch).
 * Bật ngay thắng; tắt theo lịch thì chỉ bật ngay mới hiện.
 */
export function dipDangBat(chuoi, { theoLich = true, batNgay = false } = {}) {
  if (batNgay) return 'tet';
  return theoLich && trongTet(chuoi) ? 'tet' : null;
}
