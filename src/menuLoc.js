// Lọc / tìm món (hàm thuần, không đụng DOM).
import { nd } from './noiDung/nd.js';
import { nhuCauMon } from './monPos.js';

/** Bỏ dấu, chữ thường: "Trà Đông Y" → "tra dong y". */
export function boDau(chuoi) {
  return String(chuoi || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

/** Tìm theo tên, không dấu cũng ra; ô trống → giữ nguyên. */
export function timMon(ds, tuKhoa) {
  const k = boDau(tuKhoa).trim();
  return k ? ds.filter((m) => boDau(m.ten).includes(k)) : ds;
}

/** Món có nhu cầu (tên nhóm App) này trong `nhu_cau[]` POS. */
export function locTheoNhuCau(ds, nhuCau) {
  return ds.filter((m) => nhuCauMon(m).includes(nhuCau));
}

/** Chỉ giữ nhu cầu có ít nhất một món (nhóm không có món → ẩn ô). */
export function nhuCauCoMon(dsNhuCau, ds) {
  return dsNhuCau.filter((n) => locTheoNhuCau(ds, n.ten).length > 0);
}

// Biểu tượng + màu nền ô món theo nhóm (demo CATS: gaiwan / drop / phin / jar / fruit). Khớp theo TÊN nhóm POS; nhóm lạ → mặc định (không bịa).
const NHOM_DEMO = [
  { khop: /\btra\b/, ic: 'gaiwan', bg: '#FCD7E5' },
  { khop: /\bep\b|rau cu qua/, ic: 'drop', bg: '#CDEFE0' },
  { khop: /ca phe|\bcf\b/, ic: 'phin', bg: '#FCE0C8' },
  { khop: /duong sinh|duong the/, ic: 'jar', bg: '#E5D9FA' },
  { khop: /hoa qua|trai cay/, ic: 'fruit', bg: '#FFE3C4' },
];
export const NHOM_MAC_DINH = { ic: 'cabinet', bg: '#FBE7EC' };

/** { ic, bg } của một nhóm món POS; thiếu / lạ → NHOM_MAC_DINH. */
export function bieuTuongNhom(nhom) {
  const ten = boDau(nhom);
  return NHOM_DEMO.find((n) => n.khop.test(ten)) || NHOM_MAC_DINH;
}

/** MÃ nhóm POS (v19: `nhom` = mã ổn định; POS cũ: `nhom` là tên). Thiếu → "". */
export const maNhom = (m) => (m && typeof m.nhom === 'string' ? m.nhom.trim() : '');

/** Tên hiển thị của nhóm: `nhom_ten` (đã cắt) → `nhom` (POS cũ) → chữ "Khác" của danh mục. */
export function tenNhom(m) {
  const ten = m && typeof m.nhom_ten === 'string' ? m.nhom_ten.trim() : '';
  return ten || maNhom(m) || nd('menu.nhomKhac');
}

/**
 * Bỏ món của nhóm KHÔNG còn món đang bán (mọi món `con_hang === false`) → ô nhóm + khối nhóm đó ẩn; nhóm còn ≥ 1 món bán giữ nguyên cả món hết hàng.
 * Cả menu hết hàng (không nhóm nào còn bán) → giữ nguyên hết (khách thấy món "Hết hàng", không phải "Chưa có món nào"). Không phải mảng → [].
 */
export function boNhomHetHang(ds) {
  const mang = Array.isArray(ds) ? ds : [];
  const conBan = new Set(mang.filter((m) => m.con_hang !== false).map(khoaNhom));
  return conBan.size ? mang.filter((m) => conBan.has(khoaNhom(m))) : mang;
}

/** Thứ tự nhóm POS (nhỏ đứng trước); không phải số hữu hạn → 9999 (cuối). */
export const thuTuNhom = (m) => (m && Number.isFinite(m.nhom_thu_tu) ? m.nhom_thu_tu : 9999);

/** Khoá ổn định của nhóm (mã; món không mã → tên "Khác") — dùng cho ô chọn, đường dẫn, lọc. */
export const khoaNhom = (m) => maNhom(m) || tenNhom(m);

/** { ic, bg } của một món theo tên nhóm POS của nó. */
export const bieuTuongMon = (m) => bieuTuongNhom(tenNhom(m));

/** Nhóm món theo MÃ POS → [tên, món[], khoá]; xếp theo thứ tự nhóm POS (bằng nhau giữ thứ tự xuất hiện); món trong nhóm giữ thứ tự POS. */
export function nhomTheoTen(ds) {
  const ban = new Map();
  for (const m of ds) {
    const khoa = khoaNhom(m); // mã; món không mã gom theo tên ("Khác" — cùng nhóm với POS cũ đặt tên "Khác")
    if (!ban.has(khoa)) ban.set(khoa, { ten: tenNhom(m), thuTu: thuTuNhom(m), khoa, mon: [] });
    const g = ban.get(khoa);
    g.thuTu = Math.min(g.thuTu, thuTuNhom(m)); // món đầu thiếu số mà món sau có → nhóm vẫn theo số của POS
    g.mon.push(m);
  }
  return [...ban.values()].sort((a, b) => a.thuTu - b.thuTu).map((g) => [g.ten, g.mon, g.khoa]);
}

// ── Topping + ghi chú nhanh (hợp đồng v20) và ảnh món (v21) — MỘT chỗ đọc dữ liệu POS ──
const laSoKhongAm = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const chuSach = (s) => (typeof s === 'string' ? s.trim() : '');
export const TOI_DA_PHAN_TRAN = 99; // POS báo không giới hạn → App vẫn chặn ở đây để khỏi tràn

/** Topping quán cài cho món: [{ ma, ten, gia, gia_hang, con_hang }] hợp lệ (bỏ thiếu ma / ten, gia không phải số ≥ 0); không mảng → []. */
export function toppingCua(mon) {
  const ds = mon && Array.isArray(mon.topping) ? mon.topping : [];
  return ds.filter((t) => t && chuSach(t.ma) && chuSach(t.ten) && laSoKhongAm(t.gia))
    .map((t) => ({ ma: t.ma, ten: chuSach(t.ten), gia: t.gia, gia_hang: Array.isArray(t.gia_hang) ? t.gia_hang : [], con_hang: t.con_hang === undefined ? null : t.con_hang }));
}

/** Nút ghi chú nhanh của món: chữ đã cắt, khác rỗng, bỏ trùng, giữ thứ tự POS. */
export function ghiChuNhanh(mon) {
  const ds = mon && Array.isArray(mon.ghi_chu_nhanh) ? mon.ghi_chu_nhanh : [];
  return [...new Set(ds.map(chuSach).filter(Boolean))];
}

/** Số phần tối đa mỗi topping một ly (`topping_toi_da_phan` cấp ngoài của /menu): số nguyên ≥ 1 (chặn ở 99); còn lại → null = không giới hạn. */
export function toiDaPhan(dl) {
  const n = dl && dl.topping_toi_da_phan;
  return Number.isInteger(n) && n >= 1 ? Math.min(n, TOI_DA_PHAN_TRAN) : null;
}

/** URL ảnh món POS: `anh` tương đối dạng "/…" (không "//", không "\") ghép sau gốc VITE_POS_API (bỏ "/" cuối); sai dạng / null → "". */
export function duongAnhMon(mon, goc) {
  const a = mon && typeof mon.anh === 'string' ? mon.anh : '';
  if (!/^\/(?![/\\])[^\\]*$/.test(a)) return '';
  return `${typeof goc === 'string' ? goc.trim().replace(/\/+$/, '') : ''}${a}`;
}

/** Món ở Trang món: thêm `tops` (topping + `anh` của món nhom "topping" cùng tên trên /menu) và `toiDa` (toiDaPhan). */
export function monChoTrang(mon, dl) {
  if (!mon) return mon;
  const ds = dl && Array.isArray(dl.data) ? dl.data : [];
  const anhCua = (ten) => (ds.find((m) => m && m.nhom === 'topping' && m.anh && boDau(chuSach(m.ten)) === boDau(ten)) || {}).anh || null;
  return { ...mon, tops: toppingCua(mon).map((t) => ({ ...t, anh: anhCua(t.ten) })), toiDa: toiDaPhan(dl) };
}
