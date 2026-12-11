// Menu kiểu Highlands (KH-MENU-HL, chủ quán 09.12 17:08 + 10.12): hàm thuần xếp nhóm trong nút chọn — bài thử cong_cu/thu_KHMENUHL.js nạp thẳng.
// Mã nhóm đặc biệt = đường dẫn = tên mặc định bỏ dấu → dòng thứ tự khớp theo MÃ nên chủ quán đổi tên nhóm ở /admin vẫn khớp.
// Nhóm đặc biệt App tự ghép (không phải nhóm POS): Bán chạy · Món mới · Hot · Đặc biệt theo `ma` nhãn món POS (monNoiBat, v52 — POS chưa có nhãn: nhóm ẩn),
// Nhiều ưu đãi nhất (dungUuDai — cùng Trang chủ; chỉ món có `uu_dai` v54, % của khách lớn trước — chủ quán 22:10 11.12). Thứ tự + bật / tắt: mục /admin `menu.hl.thuTu` (dòng "*" = các nhóm POS còn lại; mặc định nhóm đặc biệt SAU nhóm POS — chủ quán 11.12).
import { boDau } from './menuLoc.js';

export const MA_BAN_CHAY = 'ban-chay', MA_UU_DAI = 'nhieu-uu-dai-nhat', MA_MOI = 'mon-moi', MA_HOT = 'hot', MA_DAC_BIET = 'dac-biet', MA_TAT_CA_HL = 'tat-ca';
const sl = (s) => boDau(String(s || '')).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/**
 * Thứ tự nhóm của nút chọn. `thuTu` = [{ nhom }] (mục /admin) · `dacBiet` = [{ id, ten, mon }] · `nhomPos` = [{ id, ten, … }] theo thứ tự POS.
 * Mỗi dòng khớp tên (bỏ dấu, không phân biệt hoa thường) với nhóm đặc biệt hoặc nhóm POS (tên hoặc mã); "*" = mọi nhóm POS chưa có. Nhóm trùng chỉ lấy lần đầu;
 * dòng lạ bỏ; nhóm đặc biệt không có món bỏ (không hiện nhóm rỗng). Danh sách hỏng / không phải mảng → như mặc định "*" (chỉ nhóm POS).
 */
export function xepNhomHL(thuTu, dacBiet, nhomPos) {
  const dong = Array.isArray(thuTu) ? thuTu : [{ nhom: '*' }];
  const khop = (t, o) => { const s = sl(t); return !!s && (s === sl(o.ten) || s === sl(o.id)); };
  const ra = [], da = new Set();
  const them = (o) => { if (o && !da.has(o.id)) { da.add(o.id); ra.push(o); } };
  for (const r of dong) {
    const t = r && typeof r.nhom === 'string' ? r.nhom.trim() : '';
    if (!t) continue;
    if (t === '*') { nhomPos.forEach(them); continue; }
    them(dacBiet.find((d) => khop(t, d)) || nhomPos.find((n) => khop(t, n)));
  }
  return ra.filter((o) => !Array.isArray(o.mon) || o.mon.length > 0);
}

/** Nhóm đang xem ở kiểu Highlands: đường dẫn trống → nhóm ĐẦU của thứ tự (không có thì Tất cả); "tat-ca" → Tất cả (''). */
export const nhomDangXemHL = (nhomSlug, dsXep) => (nhomSlug === MA_TAT_CA_HL ? '' : nhomSlug || (dsXep[0] ? sl(dsXep[0].id) : ''));
