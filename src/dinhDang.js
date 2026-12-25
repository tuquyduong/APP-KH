// Hàm thuần của App KH (không đụng DOM / mạng) — bài thử cong_cu/thu_KHUNG.js nạp thẳng file này.
import { nd } from './noiDung/nd.js';
import { MA_LOI_QUAY } from './noiDung/nd/loiQuay.js';
import { BAT_DIEU_KIEN } from './chinhSach.js';

/** 25000 → "25.000đ". Không phải số → "" (không bịa số, CLAUDE.md §5.8). Đơn vị tiền: danh mục `gia.donVi`. */
export function dinhDangGia(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '';
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + nd('gia.donVi');
}

/** 25000 → "25.000" — số tiền KHÔNG kèm đơn vị (cột giá theo hạng); đổi đơn vị `gia.donVi` ở /admin không ảnh hưởng. Không phải số → "". */
export const dinhDangSoTien = (n) => dinhDangSo(n);

/** 1250 → "1.250" (điểm). Không phải số → "" (không bịa số). */
export function dinhDangSo(n) {
  return typeof n === 'number' && Number.isFinite(n) ? String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
}

/** Mô tả mức giảm của mã: percent → "giảm 10%", loại khác → "giảm 20.000đ". */
export function moTaGiam(loai, giaTri) {
  return nd('gia.giam', { giaTri: loai === 'percent' ? `${giaTri}%` : dinhDangGia(Number(giaTri)) });
}

/** "2026-10-22T14:05:00" (giờ VN từ máy chủ) → "14:05 22/10/2026". Không đọc được → "". */
export function dinhDangNgay(chuoi) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(String(chuoi || ''));
  if (!m) return '';
  const ngay = `${m[3]}/${m[2]}/${m[1]}`;
  return m[4] ? `${m[4]}:${m[5]} ${ngay}` : ngay;
}

// Lời dự phòng khi máy chủ không trả `code` (mất mạng, 5xx chỉ có { error }…): chữ ở danh mục nội dung `loi.<code>` (src/noiDung/nd/khungChung.js).
const LOI_DU_PHONG = ['MANG_LOI', 'KH_CHUA_CAU_HINH', 'KH_TOKEN_SAI', 'LOI_MAY_CHU', 'XUNG_HO_SAI', 'DIA_CHI_QUA_DAI', 'TEN_KHONG_HOP_LE', 'YEU_CAU_KHONG_HOP_LE', 'TOPPING_KHONG_CHO_MON', 'TOPPING_SO_PHAN', 'TOPPING_KHONG_BAN_RIENG',
  'MAT_KHAU_SAI', 'MAT_KHAU_YEU', 'MAT_KHAU_TRUNG_SDT', 'CAN_MAT_KHAU_CU', 'CAN_PIN_CU', // KH-MK-1 (v22)
  // KH-MUA-2 (v23) giao tận nơi + DA_TRA_GOI_QUAN; CHUA_GIAO (v5, không còn trả từ v23) giữ câu cho App cũ
  'BAO_PHI_KHONG_HOP_LE', 'BAO_PHI_DA_DUNG', 'BAO_PHI_HET_HAN', 'GIAO_THIEU_NGUOI_NHAN', 'AHAMOVE_CHUA_CAI', 'NGOAI_GIO_GIAO', 'CHUA_CAI_DIEM_LAY', 'DIA_CHI_PHAI_CHON_GOI_Y',
  'GOI_Y_KHONG_CO', 'DIA_CHI_TRONG', 'QUA_KHOANG_CACH', 'AHAMOVE_PHI_0', 'AHAMOVE_LOI', 'DA_TRA_GOI_QUAN', 'CHUA_GIAO',
  'XAC_NHAN_SAI', 'CON_DON_DANG_LAM', 'TK_GIA_DINH', 'CHUA_DONG_Y', 'TK_BI_KHOA']; // KH-IOS-WEB-2: xoá tài khoản (XOA-TK-1) + đồng ý chính sách (DONG-Y-1)

/**
 * Chọn lời hiện cho khách, theo thứ tự (KH-CHU-MA-1): (1) KHÔNG có `code` (vd 500 chỉ { error }, lời máy) → lời chung LOI_MAY_CHU; (2) ô `loiQuay.<code>` chủ quán đã gõ chữ (sau trim) → chữ đó;
 * (3) `error` của POS có chữ → nguyên `error`; (4) mã trong LOI_DU_PHONG → `loi.<code>`; (5) `loi.chung`. Mã không có ô (mã lạ, mã App tự xử lý) bỏ qua (2).
 */
export function loiTheoCode(code, error) {
  const khoa = khoaLoiTheoCode(code, error);
  if (!khoa) return error;
  return khoa.startsWith('loiQuay.') ? nd(khoa).trim() : nd(khoa);
}
/** Khoá danh mục của câu `loiTheoCode` chọn (cùng thứ tự) — để màn gắn `data-nd` đúng mục sửa được; `null` = câu là lời của POS (`error`) nguyên văn. */
export function khoaLoiTheoCode(code, error) {
  if (!code) return 'loi.LOI_MAY_CHU';
  if (MA_LOI_QUAY.has(code) && nd(`loiQuay.${code}`).trim()) return `loiQuay.${code}`;
  if (typeof error === 'string' && error.trim()) return null;
  if (!LOI_DU_PHONG.includes(code)) return 'loi.chung';
  return BAT_DIEU_KIEN && LOI_KHI_BAT_DK[code] ? LOI_KHI_BAT_DK[code] : `loi.${code}`;
}
/** Khi bật Điều kiện giao dịch chung (KH-DKGD, cách A — đồng ý chung số phiên bản): lời dự phòng nói cả hai văn bản. */
const LOI_KHI_BAT_DK = { CHUA_DONG_Y: 'loi.CHUA_DONG_Y_DK' };

/** Ghép địa chỉ POS: bỏ `/` thừa cuối của gốc; gốc không đặt → '' (cùng gốc, dùng proxy dev). */
export function ghepDiaChi(goc, duong) {
  const g = typeof goc === 'string' ? goc.trim().replace(/\/+$/, '') : '';
  return `${g}/api/kh${duong}`;
}

/** "0901234567" → "090 xxx 4567" (che giữa). Không đủ 9 số → "" (không bịa). */
export function cheSdt(sdt) {
  const so = String(sdt || '').replace(/\D/g, '');
  if (so.length < 9) return '';
  return `${so.slice(0, 3)} xxx ${so.slice(-4)}`;
}

/**
 * Ngày lịch `YYYY-MM-DD` (ngày sinh của POS, không giờ / múi giờ) → { nam, thang, ngay } (số); sai dạng hoặc sai lịch (30/02…) → null.
 * Tách chuỗi, không đọc bằng đối tượng Date (CLAUDE.md §6).
 */
export function tachNgaySinh(chuoi) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(chuoi || ''));
  if (!m) return null;
  const nam = +m[1], thang = +m[2], ngay = +m[3];
  const nhuan = (nam % 4 === 0 && nam % 100 !== 0) || nam % 400 === 0;
  const toiDa = thang === 2 ? (nhuan ? 29 : 28) : [4, 6, 9, 11].includes(thang) ? 30 : 31;
  return thang >= 1 && thang <= 12 && ngay >= 1 && ngay <= toiDa ? { nam, thang, ngay } : null;
}

/** "1990-03-12" → "12/03/1990"; không đọc được → "". */
export function hienNgaySinh(chuoi) {
  const t = tachNgaySinh(chuoi);
  return t ? `${chuoi.slice(8, 10)}/${chuoi.slice(5, 7)}/${t.nam}` : '';
}

/**
 * Lời chào chia phần: { dau: "Chào buổi sáng" | "Chào", xung: "chị" | "" (chữ thường, đứng giữa câu), ten: "Linh P" | "bạn" | "" }.
 * Có xưng hô → gọi xưng hô + CHỮ CUỐI của tên ("anh" + "Anh Linh" → "anh Linh"; chủ quán 11.11); không xưng hô → tên ĐỦ (cắt hai đầu, gộp khoảng trắng thừa, giữ hoa / thường — chốt 03.11).
 * `gio` = giờ VN của POS ("YYYY-MM-DD HH:mm:ss" hoặc "…THH:mm:ss"); không đọc được → không có buổi. Mốc: 5–11 sáng · 11–13 trưa · 13–18 chiều · còn lại tối.
 */
export function chiaLoiChao(gio, xungHo, ten) {
  const m = /[T ](\d{2}):\d{2}/.exec(String(gio || ''));
  const h = m ? +m[1] : -1;
  const buoi = h < 0 ? '' : h >= 5 && h < 11 ? 'sang' : h >= 11 && h < 13 ? 'trua' : h >= 13 && h < 18 ? 'chieu' : 'toi';
  const xung = String(xungHo || '').trim().toLowerCase();
  const dau = buoi ? `${nd('chao.dau')} ${nd('chao.' + buoi)}` : nd('chao.dau');
  const day = String(ten || '').trim().replace(/\s+/g, ' ');
  return { dau, coBuoi: !!buoi, xung, ten: xung ? day.split(' ').pop() : day || nd('chao.ban') };
}

/** "Chào buổi sáng, chị Linh!" — thiếu phần nào bỏ phần đó (chưa có giờ: "Chào chị Linh!"; chưa có gì: "Chào bạn!"). */
export function loiChao(gio, xungHo, ten) {
  const { dau, coBuoi, xung, ten: t } = chiaLoiChao(gio, xungHo, ten);
  return `${dau}${coBuoi ? ', ' : ' '}${[xung, t].filter(Boolean).join(' ')}!`;
}

/** Link + chữ hiện của hàng Zalo: dạng `https://zalo.me/…` (Zalo OA của quán) dùng NGUYÊN, chữ hiện bỏ `https://`; còn lại coi là số → zalo.me/<chữ số>. Không dùng được → null. */
export function linkZalo(zalo) {
  const z = String(zalo || '').trim();
  if (/^https:\/\/zalo\.me\/\S+$/i.test(z)) return { href: z, chu: z.replace(/^https:\/\//i, '') };
  const so = z.replace(/\D/g, '');
  return so ? { href: `https://zalo.me/${so}`, chu: z } : null;
}

/** Link mở địa chỉ trong Google Maps (dạng tìm theo chữ, không khoá API). */
export const linkBanDo = (diaChi) => `https://www.google.com/maps?q=${encodeURIComponent(String(diaChi || '').trim())}`;
