import { dauVet } from './luuMay.js';
import { KHOA_TRAC_NGHIEM } from './tracNghiemLuu.js';
import { KHOA_KE_HOACH } from './kehoach.js';
import { KHOA_DIA_CHI_GIAO } from './giaoHang.js';

// Chuyển dữ liệu trên máy bằng TỆP (KH-IOS-WEB-3, CLAUDE.md §8): khách TỰ lưu ra một tệp JSON trên máy mình và nhập lại (Safari → App iPhone, đổi máy).
// Không mạng, không mã hoá. Chỉ dữ liệu khách TỰ nhập; không token / phiên, số điện thoại, giỏ, đơn đang gửi, bản chép từ POS. Tệp mang dấu vết số (không số thô).
// `k` = kho (localStorage hoặc kho giả khi thử).
export const KHOA_CHUYEN = [KHOA_KE_HOACH, KHOA_TRAC_NGHIEM, KHOA_DIA_CHI_GIAO];
export const LOAI_TEP = 'TQD-du-lieu';
export const PHIEN_BAN_TEP = 1;
export const TEP_TOI_DA = 2 * 1024 * 1024; // byte

const lay = (k) => (typeof k === 'function' ? k() : k);
const laDoiTuong = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const laChuoiJson = (x) => { if (typeof x !== 'string') return false; try { JSON.parse(x); return true; } catch { return false; } };
/** Chỉ các khoá được phép và chỉ giá trị là chuỗi JSON hợp lệ. */
const loc = (du) => Object.fromEntries(KHOA_CHUYEN.filter((x) => laDoiTuong(du) && Object.prototype.hasOwnProperty.call(du, x) && laChuoiJson(du[x])).map((x) => [x, du[x]]));

/** Chưa có hàm nhận diện App iPhone ở nhánh này (chữ khung chỉ được ở src/iphone.js — K12): chat nối vào iphone.js khi gộp KH-IOS-WEB-1. */
export const trongAppIphone = () => false;

/** Tên tệp theo giờ POS "YYYY-MM-DD…". */
export const tenTep = (gio) => `TQD-du-lieu-${String(gio || '').slice(0, 10)}.json`;

/** Máy → chuỗi JSON của tệp. `bayGio` = giờ VN của POS (bayGio.js), giữ nguyên không đổi múi giờ. Kho chặn → tệp không có dữ liệu. */
export function taoTepDuLieu(k, sdt, bayGio) {
  const du = {};
  KHOA_CHUYEN.forEach((x) => { try { const v = lay(k).getItem(x); if (v !== null) du[x] = v; } catch { /* kho chặn */ } });
  return JSON.stringify({ loai: LOAI_TEP, phien_ban: PHIEN_BAN_TEP, ngay: String(bayGio || '').replace(' ', 'T'), dau_vet: dauVet(sdt), du_lieu: loc(du) });
}

/** Chuỗi tệp + số điện thoại khách đang đăng nhập → { ok: true, du_lieu, ngay } hoặc { loi: 'TEP_LON' | 'TEP_LA' | 'TEP_MOI_HON' | 'KHAC_KHACH' }. */
export function docTepDuLieu(chuoi, sdtDangNhap) {
  if (new TextEncoder().encode(String(chuoi)).length > TEP_TOI_DA) return { loi: 'TEP_LON' };
  let o;
  try { o = JSON.parse(chuoi); } catch { return { loi: 'TEP_LA' }; }
  if (!laDoiTuong(o) || o.loai !== LOAI_TEP || !Number.isInteger(o.phien_ban) || o.phien_ban < 1) return { loi: 'TEP_LA' };
  if (o.phien_ban > PHIEN_BAN_TEP) return { loi: 'TEP_MOI_HON' };
  const dv = dauVet(sdtDangNhap);
  if (!dv || o.dau_vet !== dv) return { loi: 'KHAC_KHACH' };
  return { ok: true, du_lieu: loc(o.du_lieu), ngay: typeof o.ngay === 'string' ? o.ngay : '' };
}

/** Ghi đè đúng các khoá nhận được; trả số khoá đã ghi. Một khoá ghi hỏng (kho chặn / đầy) → trả lại các khoá đã ghi như cũ, trả 0. */
export function ghiDuLieu(k, du) {
  const cu = {}, moi = loc(du);
  try {
    Object.entries(moi).forEach(([x, v]) => { cu[x] = lay(k).getItem(x); lay(k).setItem(x, v); });
  } catch {
    Object.entries(cu).forEach(([x, v]) => { try { if (v === null) lay(k).removeItem(x); else lay(k).setItem(x, v); } catch { /* kho chặn */ } });
    return 0;
  }
  return Object.keys(moi).length;
}
