// Mời đánh giá App trên App Store (KH-TB-IOS, hàm 15 — App Review 5.6.1; sổ quyết định 08.12): CHỈ trong App iPhone khung bản 9, khi chủ quán đã BẬT ở /admin
// (`hien.ip.danhGia`, mặc định TẮT — bật sau khi App lên Store), lúc khách vừa vui (từ đơn THỨ 2 hoàn thành, thấy ở Theo dõi đơn), ≤ 1 lần / 120 ngày.
// Bản lưu nằm trong danh sách xoá của luuMay.js (Đăng xuất / khách khác → đếm lại từ đầu: mời THƯA hơn, không dày hơn — Apple còn tự giới hạn 3 lần / năm).
// Không thưởng, không hộp tự vẽ: iPhone tự quyết có hiện hộp không. Hai hàm thuần nhận `kho` để bài thử tiêm kho giả.
import { khungV2, xinDanhGiaApp, moNgoai } from './iphone.js';
import { KHOA_DANH_GIA_APP } from './luuMay.js';
import { ndHien } from './noiDung/nd.js';

export const NGAY_CACH_MOI = 120;
export const DON_TOI_THIEU = 2; // sổ quyết định 08.12: mời sau đơn THỨ 2 hoàn thành
export const APP_ID = '6842761817'; // App Apple ID (chat iPhone 08.12)
export const LINK_VIET_DANH_GIA = `https://apps.apple.com/app/id${APP_ID}?action=write-review`;
const NGAY_MS = 86400000;

/** Bản lưu { don: số đơn đã thấy hoàn thành, luc: mốc lần mời gần nhất (ms) | 0 }; hỏng / kho chặn → { 0, 0 }. */
export function docDanhGia(kho) {
  let v = null;
  try { v = JSON.parse(kho.getItem(KHOA_DANH_GIA_APP)); } catch { /* hỏng / kho chặn */ }
  const o = v && typeof v === 'object' ? v : {};
  return { don: Number.isInteger(o.don) && o.don > 0 ? o.don : 0, luc: Number.isFinite(o.luc) && o.luc > 0 ? o.luc : 0 };
}
/** Đơn thứ `don` vừa xong lúc `bay`: tới lượt mời chưa (≥ đơn thứ 2 và đã qua 120 ngày từ lần mời trước)? */
export const denLuotMoi = ({ don, luc }, bay) => don >= DON_TOI_THIEU && (!luc || bay - luc >= NGAY_CACH_MOI * NGAY_MS);

/**
 * Một đơn vừa CHUYỂN sang hoàn thành: đếm đơn; tới lượt thì nhờ iPhone hỏi đánh giá. Thứ tự: khung v2 trước → ghi bản lưu → gọi khung,
 * để khung cũ / lỗi khung không làm mất lượt 120 ngày, và ghi được thì mới mời (kho chặn → không nhớ được → KHÔNG mời, tránh mời dày).
 */
export async function moiKhiVui(bay, kho = globalThis.localStorage) {
  if (!ndHien('hien.ip.danhGia') || !Number.isFinite(bay) || daBamVietDanhGia(kho) || !(await khungV2())) return false;
  const truoc = docDanhGia(kho);
  const don = truoc.don + 1;
  const toi = denLuotMoi({ don, luc: truoc.luc }, bay);
  try { kho.setItem(KHOA_DANH_GIA_APP, JSON.stringify({ don, luc: toi ? bay : truoc.luc })); } catch { return false; }
  if (!toi) return false;
  const r = await xinDanhGiaApp();
  return r.ok === true;
}

/** Khách đã bấm dòng "Đánh giá App" (App Store không báo App khách đã viết xong — bấm vào là coi như đã đánh giá, chủ quán 10.12). */
export const daBamVietDanhGia = (kho = globalThis.localStorage) => { try { return JSON.parse(kho.getItem(KHOA_DANH_GIA_APP) || '{}').daViet === true; } catch { return false; } };
/** Dòng "Đánh giá App trên App Store" ở Tài khoản: mở trang viết đánh giá trong App Store, nhớ đã bấm để ẩn dòng (chủ quán 10.12: "đánh giá xong thì ẩn đi"). */
export function moVietDanhGia(kho = globalThis.localStorage) {
  try { kho.setItem(KHOA_DANH_GIA_APP, JSON.stringify({ ...docDanhGia(kho), daViet: true })); } catch { /* kho chặn: dòng còn hiện, không sao */ }
  return moNgoai(LINK_VIET_DANH_GIA);
}
