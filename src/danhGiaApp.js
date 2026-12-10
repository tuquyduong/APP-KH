// Mời đánh giá App trên App Store (KH-TB-IOS, hàm 15 — App Review 5.6.1; sổ quyết định 08.12): CHỈ trong App iPhone khung bản 9, khi chủ quán đã BẬT ở /admin
// (`hien.ip.danhGia`, mặc định TẮT — bật sau khi App lên Store), lúc khách vừa vui (đơn hoàn thành ở Theo dõi đơn), ≤ 1 lần / 120 ngày / máy.
// Không thưởng, không hộp tự vẽ: iPhone tự quyết có hiện hộp không. Hai hàm thuần nhận `kho` để bài thử tiêm kho giả.
import { trongAppIphone, khungV2, xinDanhGiaApp, moNgoai } from './iphone.js';
import { KHOA_DANH_GIA_APP } from './luuMay.js';
import { ndHien } from './noiDung/nd.js';

export const NGAY_CACH_MOI = 120;
export const APP_ID = '6842761817'; // App Apple ID (chat iPhone 08.12)
export const LINK_VIET_DANH_GIA = `https://apps.apple.com/app/id${APP_ID}?action=write-review`;
const NGAY_MS = 86400000;

/** Đã đủ 120 ngày từ lần mời trước (hoặc chưa mời lần nào)? `bay` = giờ POS (ms). */
export function denLuotMoi(kho, bay) {
  let luc = NaN;
  try { luc = Number(kho.getItem(KHOA_DANH_GIA_APP)); } catch { /* kho chặn */ }
  return !(Number.isFinite(luc) && luc > 0) || bay - luc >= NGAY_CACH_MOI * NGAY_MS;
}

/** Đơn vừa hoàn thành: đủ điều kiện thì nhờ iPhone hỏi đánh giá, ghi mốc khi khung đã gọi. Kho chặn → KHÔNG mời (không nhớ được thì có thể mời quá dày). */
export async function moiKhiVui(bay, kho = globalThis.localStorage) {
  if (!trongAppIphone() || !ndHien('hien.ip.danhGia') || !Number.isFinite(bay) || !denLuotMoi(kho, bay)) return false;
  try { kho.setItem(KHOA_DANH_GIA_APP, String(bay)); } catch { return false; }
  if (!(await khungV2())) return false;
  const r = await xinDanhGiaApp();
  return r.ok === true;
}

/** Dòng "Đánh giá App trên App Store" ở Tài khoản: mở trang viết đánh giá trong App Store. */
export const moVietDanhGia = () => moNgoai(LINK_VIET_DANH_GIA);
