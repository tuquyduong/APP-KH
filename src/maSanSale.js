// Mã săn sale (KH-SAN-SALE; hợp đồng v53 "Ghi chú v53" — GET /ma-san-sale, KHÔNG token): mã giảm giá CHUNG quán bật "Hiện trên App", đang dùng được.
// App chỉ HIỂN THỊ và điền CHỮ mã vào ô mã giảm của giỏ — không tính tiền; POS kiểm lại khi báo giá / đặt đơn (`ma_giam`, lỗi mã như cũ).
// MỘT lần hỏi cho cả khối ở Ưu đãi (UuDai.jsx) lẫn chạm tin `mo: "ma:<MÃ>"` (App.jsx): lượt đang bay dùng chung, kết quả giữ GIU_MS.
// Thông tin CÔNG KHAI của quán (không phải dữ liệu khách) → chỉ trong bộ nhớ trang, không lưu máy, không xoá khi đăng xuất.
import { layMaSanSale } from './api.js';
import { taoKho } from './kho.js';
import { dinhDangNgay } from './dinhDang.js';

const MA = /^[A-Za-z0-9_-]{1,64}$/; // hợp đồng: IN HOA, chỉ A–Z 0–9 _ - (≤ 64 = MA_TOI_DA)
const NGAY = /^\d{4}-\d{2}-\d{2}$/; // `het_han` = ngày cuối dùng được, giờ VN — đọc chuỗi (không dựng Date)
export const MA_TOI_DA = 64; // độ dài mã tối đa (= mã trong `mo`, src/moTin.js) — ô mã giảm ở Giỏ nhận đủ mã săn sale dài nhất
export const CHO_MO_MS = 8000; // chạm tin `ma:`: lời /ma-san-sale về muộn hơn ngần này thì không kéo khách đi
export const GIU_MS = 60000; // vào lại Ưu đãi trong ngần này không hỏi lại POS (chạm tin luôn hỏi lại)

/** Trả lời POS → [{ ma, moTa, hetHan ('YYYY-MM-DD' | null), conLuot (số | null) }] đúng thứ tự POS; bỏ phần tử hỏng / mã sai dạng / mã trùng. */
export function docMaSanSale(tl) {
  const ds = tl && Array.isArray(tl.data) ? tl.data : [];
  const da = new Set();
  return ds
    .filter((x) => x && typeof x === 'object' && typeof x.ma === 'string' && MA.test(x.ma) && !da.has(x.ma.toUpperCase()) && da.add(x.ma.toUpperCase()))
    .map((x) => ({
      ma: x.ma,
      moTa: typeof x.mo_ta === 'string' ? x.mo_ta.trim() : '',
      hetHan: typeof x.het_han === 'string' && NGAY.test(x.het_han) ? x.het_han : null,
      conLuot: Number.isInteger(x.con_luot) && x.con_luot >= 0 ? x.con_luot : null,
    }));
}

/** 'YYYY-MM-DD' → 'dd/mm'; sai dạng → ''. */
export const ngayHan = (s) => dinhDangNgay(s).slice(0, 5);

/** Mã trong danh sách (không phân hoa / thường) → phần tử | null. */
export const timMa = (ds, ma) => (Array.isArray(ds) ? ds.find((x) => x.ma.toUpperCase() === String(ma || '').toUpperCase()) || null : null);

// Kho: null = chưa hỏi · { ds: [...], luc } = POS trả (rỗng / 404 POS cũ → []) · { ds: null, luc } = lỗi khác (mạng, 429, 5xx) → khối ẩn.
export const khoSanSale = taoKho(null);
let dangHoi = null;

/** Hỏi POS (dùng chung lượt đang bay; `ep` = bỏ bản giữ). Trả ds (mảng) hoặc null khi lỗi. 404 (POS cũ / quán tắt) = không có mã. */
export function taiSanSale(ep = false) {
  const c = khoSanSale.lay();
  if (!ep && c && c.ds && Date.now() - c.luc < GIU_MS) return Promise.resolve(c.ds);
  if (!dangHoi) {
    dangHoi = layMaSanSale().then(docMaSanSale, (e) => (e && e.status === 404 ? [] : null)).then((ds) => {
      dangHoi = null;
      khoSanSale.dat({ ds, luc: Date.now() });
      return ds;
    });
  }
  return dangHoi;
}
