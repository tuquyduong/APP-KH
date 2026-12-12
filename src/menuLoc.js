// Lọc / tìm món (hàm thuần, không đụng DOM).
import { nd } from './noiDung/nd.js';
import { NHU_CAU } from './noiDung/nhuCau.js';

/** Bỏ dấu, chữ thường: "Trà Đông Y" → "tra dong y". */
export function boDau(chuoi) {
  return String(chuoi || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

/** Tìm theo tên, không dấu cũng ra; ô trống → giữ nguyên. */
export function timMon(ds, tuKhoa) {
  const k = boDau(tuKhoa).trim();
  return k ? ds.filter((m) => boDau(m.ten).includes(k)) : ds;
}

const GOC_POS = (import.meta.env || {}).VITE_POS_API;
const BIEU_TUONG_NHU_CAU = new Set(['moon', 'blossom', 'flame', 'sun', 'swirl', 'drop', 'leaf', 'heart', 'tea']); // hợp đồng v37: 6 có sẵn + 3 App vẽ thêm (BieuTuong.jsx)
export const BIEU_TUONG_NHU_CAU_MAC_DINH = 'need-swirl'; // mã icon lạ

/**
 * Danh sách nhu cầu của quán (hợp đồng v37, cấp ngoài `nhu_cau_ds` của /menu) → [{ ma, ten, anh, bieuTuong }] giữ ĐÚNG thứ tự POS.
 * `anh` = đường ảnh riêng ghép gốc POS ("" nếu không có / sai dạng — khi đó vẽ biểu tượng). Mục hỏng (thiếu id / tên, id trùng) bỏ.
 * Chưa có menu → []; POS cũ (vắng trường) → 6 nhu cầu cũ ở nhuCau.js; [] → [] (ẩn khối).
 */
export function layNhuCauDs(dl, goc = GOC_POS) {
  if (!dl || typeof dl !== 'object') return [];
  if (!Array.isArray(dl.nhu_cau_ds)) return NHU_CAU.map((n) => ({ ma: n.ma, ten: n.ten, anh: n.anh, bieuTuong: n.bieuTuong }));
  const thay = new Set();
  const ra = [];
  for (const n of dl.nhu_cau_ds) {
    const ma = n && typeof n.id === 'string' ? n.id.trim() : '', ten = n && typeof n.ten === 'string' ? n.ten.trim() : '';
    if (!ma || !ten || thay.has(ma)) continue;
    thay.add(ma);
    ra.push({ ma, ten, anh: duongAnhMon(n, goc), bieuTuong: BIEU_TUONG_NHU_CAU.has(n.icon) ? `need-${n.icon}` : BIEU_TUONG_NHU_CAU_MAC_DINH });
  }
  return ra;
}

/** Món có nhu cầu (MÃ POS) này trong `nhu_cau[]`. */
export function locTheoNhuCau(ds, ma) {
  return ds.filter((m) => Array.isArray(m.nhu_cau) && m.nhu_cau.includes(ma));
}

/** Chỉ giữ nhu cầu có ít nhất một món (nhóm không có món → ẩn ô); giữ thứ tự POS. */
export function nhuCauCoMon(dsNhuCau, ds) {
  return dsNhuCau.filter((n) => locTheoNhuCau(ds, n.ma).length > 0);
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

/** Thứ tự nhóm POS (nhỏ đứng trước): `nhom_thu_tu` của món; thiếu → `bangThuTu` theo mã (nhom_ds[].thu_tu, v43 — anhNhomPos); không có → 9999 (cuối). */
export const thuTuNhom = (m, bangThuTu) => (m && Number.isFinite(m.nhom_thu_tu) ? m.nhom_thu_tu : (bangThuTu && bangThuTu.get(maNhom(m))) ?? 9999);

/** Khoá ổn định của nhóm (mã; món không mã → tên "Khác") — dùng cho ô chọn, đường dẫn, lọc. */
export const khoaNhom = (m) => maNhom(m) || tenNhom(m);

/** { ic, bg } của một món theo tên nhóm POS của nó. */
export const bieuTuongMon = (m) => bieuTuongNhom(tenNhom(m));

/** Nhóm món theo MÃ POS → [tên, món[], khoá]; xếp theo thứ tự nhóm POS (bằng nhau giữ thứ tự xuất hiện); món trong nhóm giữ thứ tự POS. */
export function nhomTheoTen(ds, bangThuTu) {
  const ban = new Map();
  for (const m of ds) {
    const khoa = khoaNhom(m); // mã; món không mã gom theo tên ("Khác" — cùng nhóm với POS cũ đặt tên "Khác")
    if (!ban.has(khoa)) ban.set(khoa, { ten: tenNhom(m), thuTu: thuTuNhom(m, bangThuTu), khoa, mon: [] });
    const g = ban.get(khoa);
    g.thuTu = Math.min(g.thuTu, thuTuNhom(m, bangThuTu)); // món đầu thiếu số mà món sau có → nhóm vẫn theo số của POS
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
    .map((t) => ({ ma: t.ma, ten: chuSach(t.ten), gia: t.gia, gia_hang: Array.isArray(t.gia_hang) ? t.gia_hang : [], con_hang: t.con_hang === undefined ? null : t.con_hang,
      ...(t.dot && laSoKhongAm(t.gia_dot) ? { dot: t.dot, gia_dot: t.gia_dot } : {}) })); // v54: topping có vào đợt (giá sau đợt — giaToppingChoKhach)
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

/** URL ảnh POS (món v21, nhu cầu v37, nhóm / hạng / gói / quà v43 — MỌI bản ghi có `anh`): `anh` tương đối dạng "/…" (không "//", không "\") ghép sau gốc VITE_POS_API (bỏ "/" cuối); sai dạng / null → "". */
export function duongAnhMon(mon, goc) {
  const a = mon && typeof mon.anh === 'string' ? mon.anh : '';
  if (!/^\/(?![/\\])[^\\]*$/.test(a)) return '';
  return `${typeof goc === 'string' ? goc.trim().replace(/\/+$/, '') : ''}${a}`;
}

/** Nhóm món được làm ảnh minh hoạ khối Giờ vàng (chủ quán 12.12 14:51): CHỈ trà, topping, tàu phớ — mã nhóm POS `tea` / `topping`, hoặc tên nhóm chứa "tàu hũ" / "tàu phớ"
 *  (so không dấu, không phân biệt hoa thường). Bánh mỳ, canh hầm, nước ép, cà phê, ăn vặt… không lấy. MỘT chỗ đổi luật. */
export const NHOM_MINH_HOA_GV = { ma: ['tea', 'topping'], ten: ['tau hu', 'tau pho'] };
export const laMonMinhHoaGv = (m) => NHOM_MINH_HOA_GV.ma.includes(maNhom(m).toLowerCase())
  || NHOM_MINH_HOA_GV.ten.some((t) => boDau(m && m.nhom_ten).includes(t));

/** Ảnh tự lấy cho khối Giờ vàng: món nhóm trà / topping / tàu phớ CÓ ẢNH THẬT (`anh` v21), món Giờ vàng (`maGv`) trước, giữ thứ tự menu; tối đa `so` ảnh. */
export function anhMinhHoaGv(menu, maGv, goc, so) {
  const ds = (Array.isArray(menu) ? menu : []).filter((m) => laMonMinhHoaGv(m) && duongAnhMon(m, goc));
  const gv = maGv instanceof Set ? maGv : new Set();
  return [...ds.filter((m) => gv.has(m.ma)), ...ds.filter((m) => !gv.has(m.ma))].slice(0, so).map((m) => ({ ma: m.ma, anh: duongAnhMon(m, goc) }));
}

/** Ảnh của bản ghi POS có `truong` = `gt` trong `ds` (gói nạp theo `ma`, quà theo `id` — các hàm đọc /goi-nap, /qua bỏ `anh`); không có → "". */
export function anhTheoMa(ds, truong, gt, goc = GOC_POS) {
  return duongAnhMon(Array.isArray(ds) ? ds.find((x) => x && x[truong] === gt) : null, goc);
}

/**
 * Ảnh nhóm + ô cố định của Menu (hẹn hợp đồng v43, việc POS ANH-APP-1): `nhom_ds[] { ma, anh, thu_tu }` → `nhom` (Map mã → URL), `thuTu` (Map mã → số);
 * `o_co_dinh { tat_ca, nap, the }` → `tatCa / nap / the` (URL). Thiếu / null / sai dạng → "" (vẽ biểu tượng cũ); mã trùng giữ dòng đầu. POS cũ → Map rỗng.
 */
export function anhNhomPos(dl, goc = GOC_POS) {
  const nhom = new Map(), thuTu = new Map();
  for (const n of dl && Array.isArray(dl.nhom_ds) ? dl.nhom_ds : []) {
    const ma = n && typeof n.ma === 'string' ? n.ma.trim() : '';
    if (!ma || nhom.has(ma)) continue;
    nhom.set(ma, duongAnhMon(n, goc));
    if (Number.isFinite(n.thu_tu)) thuTu.set(ma, n.thu_tu);
  }
  const o = dl && dl.o_co_dinh && typeof dl.o_co_dinh === 'object' ? dl.o_co_dinh : {};
  const co = (k) => duongAnhMon({ anh: o[k] }, goc);
  return { nhom, thuTu, tatCa: co('tat_ca'), nap: co('nap'), the: co('the') };
}

/** Món ở Trang món: thêm `tops` (topping + `anh` của món nhom "topping" cùng tên trên /menu), `toiDa` (toiDaPhan) và `nhuCauDs` (nhu cầu của quán — mở thẳng /mon/… vẫn có nhãn). */
export function monChoTrang(mon, dl) {
  if (!mon) return mon;
  const ds = dl && Array.isArray(dl.data) ? dl.data : [];
  const anhCua = (ten) => (ds.find((m) => m && m.nhom === 'topping' && m.anh && boDau(chuSach(m.ten)) === boDau(ten)) || {}).anh || null;
  return { ...mon, tops: toppingCua(mon).map((t) => ({ ...t, anh: anhCua(t.ten) })), toiDa: toiDaPhan(dl), nhuCauDs: layNhuCauDs(dl) };
}
