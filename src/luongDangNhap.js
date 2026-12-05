// Luồng đăng nhập (hàm thuần, không đụng DOM / mạng — bài thử cong_cu/thu_KHXEM1.js nạp thẳng).

// Chỗ khách chưa đăng nhập bấm vào thì phải đăng nhập: Tài khoản (và trang con), mã thành viên (QR), trắc nghiệm, thanh toán — bảng ở duongDan.js.
// Trang chủ, Menu, Trang món, Ưu đãi: ai cũng xem. Riêng Ưu đãi khi còn mã hoá đơn (link QR) thì phải đăng nhập để nhận điểm, không để mất mã (KH-UI-3d B3).
import { tiepHopLe, trangCanDangNhap } from './duongDan.js';
import { PHIEN_BAN_CHINH_SACH } from './chinhSach.js';

/** Vào trang `trang` (mã trang trong bảng đường dẫn) có phải mở màn Đăng nhập trước không? Đã đăng nhập thì không bao giờ chặn. `maCho` = mã hoá đơn đang giữ. */
export const canDangNhap = (trang, daDangNhap, maCho = '') => !daDangNhap && (trangCanDangNhap(trang) || (trang === 'uudai' && !!maCho));

/** Đăng nhập xong đi đâu (đường dẫn): còn mã hoá đơn (link QR) → Ưu đãi để nhận; không thì trang `tiep` đã bấm; tiep lạ / thiếu → Trang chủ. */
export const dichSauDangNhap = (tiep, maCho) => (maCho ? '/uudai' : tiepHopLe(tiep) || '/trangchu');

/** Xin mã xong → sang bước "Mã"; nhớ POS bảo lấy mã ở quầy hay gửi Zalo. */
export const buocSauXinMa = (r) => ({ buoc: 'ma', taiQuay: !!(r && r.lay_ma_tai_quay) });

/** Xác minh báo lỗi: CAN_TEN (khách mới) → màn "Thông tin của bạn"; MA_HET_HAN → ở nguyên bước (giữ chữ đã nhập), bật cờ hết hạn; lỗi khác → ở nguyên. */
export function buocSauLoiXacMinh(loi, buocHienTai) {
  const code = loi && loi.code;
  if (code === 'CAN_TEN') return { buoc: 'thongtin', hetHan: false };
  return { buoc: buocHienTai, hetHan: code === 'MA_HET_HAN' };
}

/** Bước 3 đủ điều kiện "Hoàn tất": Tên và Cách xưng hô bắt buộc; Địa chỉ không; phải ĐÃ đánh ô đồng ý Chính sách riêng tư (KH-IOS-WEB-2 C1 — không đánh sẵn).
 *  `dongY` mặc định true để chỗ gọi cũ (hai đối số) giữ nghĩa; màn Đăng nhập luôn truyền giá trị thật của ô. */
export const duDieuKienHoanTat = ({ ten, xungHo, dongY = true }) => !!String(ten || '').trim() && !!xungHo && dongY === true;

/** Trường gửi thêm ở xac-minh (hợp đồng v3): xung_ho = mã không dấu; dia_chi chỉ gửi khi có chữ. Trước v3 POS bỏ qua, không báo lỗi.
 *  `dongY` true (đã đánh ô) → thêm `dong_y_chinh_sach` = SỐ phiên bản (kiểu number — POS 03.12: gửi null / chuỗi = 400); không đồng ý → BỎ HẲN trường. */
export function truongThem(xungHo, diaChi, dongY = false) {
  const t = { xung_ho: xungHo };
  const dc = String(diaChi || '').trim();
  if (dc) t.dia_chi = dc;
  if (dongY === true) t.dong_y_chinh_sach = PHIEN_BAN_CHINH_SACH;
  return t;
}

// ── KH-MK-1: đăng nhập bằng mật khẩu (hợp đồng v22) ──
// Máy nhớ số (khoá riêng `kh_sdt_may`, CHỈ số — không mật khẩu): ghi sau mỗi lần đăng nhập xong; "Đăng xuất" GIỮ (không thuộc luuMay.js); "Không phải bạn?" xoá.
const KHOA_SDT_MAY = 'kh_sdt_may';
const khoMay = () => localStorage;
/** Số máy đang nhớ; chưa có / kho chặn → ''. `kho` tiêm vào để thử. */
export function sdtMay(kho = khoMay()) {
  try { return String(kho.getItem(KHOA_SDT_MAY) || ''); } catch { return ''; }
}
export function ghiSdtMay(sdt, kho = khoMay()) {
  const so = typeof sdt === 'string' ? sdt.trim() : '';
  if (!/^\+?\d{8,15}$/.test(so)) return;
  try { kho.setItem(KHOA_SDT_MAY, so); } catch { /* kho chặn: chỉ không nhớ */ }
}
export function xoaSdtMay(kho = khoMay()) {
  try { kho.removeItem(KHOA_SDT_MAY); } catch { /* kho chặn */ }
}

/** Các dạng của một SĐT mà mật khẩu không được trùng (như POS): 0…, bỏ 0, 84…, +84…. */
function dangSdt(sdt) {
  let so = String(sdt || '').replace(/\D/g, '');
  if (so.startsWith('84')) so = '0' + so.slice(2);
  if (!so) return [];
  const goc = so.replace(/^0/, '');
  return [so, goc, '84' + goc, '+84' + goc];
}
/** Kiểm mật khẩu ở App TRƯỚC khi gửi (khỏi tốn lượt; POS vẫn là nơi quyết): '' = được, hoặc mã lỗi POS tương ứng. */
export function kiemMatKhau(mk, sdt) {
  const s = typeof mk === 'string' ? mk : '';
  if (s.length < 6 || new TextEncoder().encode(s).length > 72 || /^(.)\1*$/su.test(s)) return 'MAT_KHAU_YEU';
  return dangSdt(sdt).includes(s) ? 'MAT_KHAU_TRUNG_SDT' : '';
}

/** Ô "Nhập lại mật khẩu" so với ô mật khẩu: 'trong' (ô 2 rỗng, hoặc đang gõ dở — chưa báo gì) · 'khop' (bằng nhau, ô 1 khác rỗng) · 'sai' (khác nhau VÀ ô 2 đã dài ≥ ô 1, hoặc đã rời ô).
 *  `roiO` = ô 2 đã mất tiêu điểm. Hàm thuần — chỉ để hiện dòng báo và mở nút Lưu; mật khẩu thật chỉ gửi MỘT lần (ô 1). */
export function soMatKhau(mk, lai, roiO = false) {
  const a = typeof mk === 'string' ? mk : '', b = typeof lai === 'string' ? lai : '';
  if (!b) return 'trong';
  if (a && a === b) return 'khop';
  return b.length >= a.length || roiO ? 'sai' : 'trong';
}

/** Sau khi xác minh mã: 'tao' (chưa có mật khẩu — kể cả chưa biết) · 'datmoi' (đã có — quên mật khẩu) · 'xong' (quên PIN mà đã có mật khẩu — ngoại lệ 1a). */
export const buocSauMa = (coMatKhau, quenPin) => (coMatKhau === true ? (quenPin ? 'xong' : 'datmoi') : 'tao');

/** `co_pin` của GET /toi: true / false; thiếu hoặc lạ → null (POS chưa trả trường — chưa biết). */
export const docCoPin = (khach) => (khach && typeof khach.co_pin === 'boolean' ? khach.co_pin : null);
