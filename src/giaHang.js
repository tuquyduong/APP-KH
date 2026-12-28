// Giá theo hạng — App KHÔNG tự tính: chỉ TRA bảng `gia_hang[]` POS gửi kèm từng món (máy chủ tính cùng hàm với quầy).
// Hạng khách (`hangToi`) = { id, ten } lấy từ /toi; `dsHang` = /hang (POS đã xếp theo thu_bac tăng dần — App không sắp lại).
import { nd } from './noiDung/nd.js';
import { gioPhut } from './gioVang.js';

/** Giá khách phải trả theo hạng: dòng `hang_id` = hạng khách; không có dòng (không hạng / bảng rỗng) → giá gốc. */
export function giaChoKhach(mon, hangToi) {
  const dong = hangToi && Array.isArray(mon.gia_hang) ? mon.gia_hang.find((d) => d.hang_id === hangToi.id) : null;
  return dong && typeof dong.gia === 'number' && Number.isFinite(dong.gia) ? dong.gia : mon.gia;
}

const laSo = (n) => typeof n === 'number' && Number.isFinite(n);

/** Dòng `uu_dai.hang[]` của hạng khách có giá hợp lệ (`gia` ≥ 0, `pt` là số ≥ 0) hoặc null. POS gửi dòng → đó là giá CỦA KHÁCH (hợp đồng v54: `hang[]` cho từng hạng). */
function dongUuDaiHang(x, hangToi) {
  const u = x && x.uu_dai;
  const d = hangToi && u && typeof u === 'object' && Array.isArray(u.hang) ? u.hang.find((y) => y && y.hang_id === hangToi.id) : null;
  return d && laSo(d.gia) && d.gia >= 0 && laSo(d.pt) && d.pt >= 0 ? d : null;
}

/**
 * Ưu đãi đang chạy của món cho khách (v54 "Ghi chú v54" — đợt giảm giá hoặc Giờ vàng ĐANG chạy; POS đã chọn): { gia, pt } hoặc null.
 * Hạng khách có dòng hợp lệ trong `uu_dai.hang[]` → dòng đó (pt 0 = khách không được giảm so với giá gốc → null, KHÔNG rơi về giá vãng lai — KH-DON-4);
 * không dòng (vãng lai, không hạng, hạng không có dòng) → `uu_dai.gia` / `uu_dai.pt`.
 * `uu_dai` null / thiếu (POS cũ) / sai dạng / pt ≤ 0 → null (vẽ như cũ). App chỉ TRA — số tiền khách trả do báo giá / đơn quyết.
 */
export function uuDaiChoKhach(mon, hangToi) {
  const u = mon && mon.uu_dai;
  if (!u || typeof u !== 'object') return null;
  const hop = (x) => !!x && laSo(x.gia) && x.gia >= 0 && laSo(x.pt) && x.pt > 0;
  const dong = dongUuDaiHang(mon, hangToi);
  if (dong) return hop(dong) ? { gia: dong.gia, pt: dong.pt } : null;
  return hop(u) ? { gia: u.gia, pt: u.pt } : null;
}

/**
 * v62 (GIOVANG-1, KH-HD64): giá Giờ vàng BÁO TRƯỚC của món / cỡ — `uu_dai_gv_sap { gia, pt, bat_dau }` → { gia, pt, batDau: 'HH:MM' }; null / thiếu / sai dạng / gia < 0 / pt ≤ 0 → null.
 * POS chỉ gửi khi Giờ vàng đã bật mà CHƯA chạy. Chỉ để HIỆN (mờ + "Mở lúc HH:MM" — luật chủ quán GV-TRUOC-1): đặt đơn trước giờ vẫn tính giá thường, App không đưa số này vào giỏ / tổng.
 */
export function gvSap(x) {
  const u = x && x.uu_dai_gv_sap;
  if (!u || typeof u !== 'object' || !laSo(u.gia) || u.gia < 0 || !laSo(u.pt) || u.pt <= 0) return null;
  const batDau = gioPhut(u.bat_dau);
  return batDau ? { gia: u.gia, pt: u.pt, batDau, goc: String(u.bat_dau) } : null;
}
/** POS v62 có khoá `uu_dai_gv_sap` trên món (kể cả null)? POS cũ không có → false (giữ cách hiện cũ: chỉ "−X% lúc HH:MM"). */
export const coKhoaGvSap = (x) => !!x && Object.prototype.hasOwnProperty.call(x, 'uu_dai_gv_sap');
/** Giá báo trước dùng được để HIỆN: chỉ khi Giờ vàng chưa tới giờ (`tt.pha` 'truoc') và `bat_dau` của món TRÙNG `/gio-vang` cả ngày lẫn giờ (menu lưu trên máy từ hôm trước → không hiện). */
export const gvSapHien = (x, tt) => { const s = tt && tt.pha === 'truoc' ? gvSap(x) : null; return s && s.goc === tt.batDauGoc ? s : null; };
/** POS chưa chạy Giờ vàng (pha 'truoc' / 'cho') mà POS v62 báo trước `null` cho món / cỡ `x` (luật chọn của POS: đợt đã rẻ hơn) → món / cỡ đó KHÔNG dính Giờ vàng hôm nay. */
export const khongGvSap = (x, tt) => !!tt && (tt.pha === 'truoc' || tt.pha === 'cho') && coKhoaGvSap(x) && !gvSap(x);
/**
 * Luật chủ quán 20.12 (KH-GV-TRONG-TAB, chọn phương án B): giá Giờ vàng CHỈ hiện trong tab Giờ vàng (Ưu đãi › Giờ vàng, nhóm Giờ vàng ở Menu, Trang món mở từ đó).
 * Mọi chỗ khác (Menu, Trang chủ, Trang món mở từ Menu, "Ưu đãi nhiều nhất") hiện món NHƯ KHÔNG có Giờ vàng — để món không bị "rẻ rúng".
 * Nhận ra giá Giờ vàng KHÔNG cần /gio-vang (hợp đồng v54): `uu_dai` có mà không `dot` → chỉ có thể là Giờ vàng; có `dot` mà `uu_dai.gia` < `gia_dot` → Giờ vàng thắng đợt
 * (luật chọn của POS; bằng nhau = đợt). Khi đó hiện số ĐỢT của POS: vãng lai `gia_dot` + `dot.pt`; khách có hạng `gia_hang` (hạng + đợt, KHÔNG gồm Giờ vàng) — POS trước v70 không gửi %
 * của hạng ngoài Giờ vàng nên dòng hạng mang `pt: 0` (= giaMotLy hiện đúng giá hạng, KHÔNG nhãn %, không vào "Ưu đãi nhiều nhất"); App không tự tính % (không mượn `dot.pt`).
 * Cỡ khác Thường: Giờ vàng cộng chênh lệch cố định còn đợt theo % → không suy được từ cỡ Thường. Món không đợt → `co[].uu_dai` null (chỉ có thể là Giờ vàng); món có đợt
 * mà Giờ vàng ĐANG chạy cho món (thắng ở cỡ Thường, hoặc `gvDang` và mã có trong `maGv` — maGv = món có Giờ vàng HÔM NAY, kể cả chưa tới giờ / đã qua: khi đó v56
 * `co[].uu_dai` chỉ là giá đợt, giữ) → BỎ khoá `co[].uu_dai` → giaMotLy đi đường v55: khách có hạng dòng `co[].gia_hang`
 * (hạng + đợt), không dòng → không số (chỉ tên cỡ + −% đợt). Không bao giờ hiện số thấp hơn số POS tính ngoài Giờ vàng.
 * `maGv` (Set) là công tắc: null / thiếu → món nguyên (người gọi không xin bỏ Giờ vàng). `uu_dai_gv_sap` (giá báo trước) luôn bỏ.
 * Chỉ đổi cách HIỆN: giỏ / đơn vẫn do POS tính (trong giờ POS vẫn giảm Giờ vàng — giỏ ghi nhãn "Giờ vàng").
 */
export const gvThangDot = (mon) => !!mon && !!mon.dot && !!mon.uu_dai && laSo(mon.uu_dai.gia) && laSo(mon.gia_dot) && mon.uu_dai.gia < mon.gia_dot;
/** Món ĐANG được giảm Giờ vàng (POS gửi `uu_dai` Giờ vàng): Giờ vàng đang chạy cho món, và món không đợt hoặc Giờ vàng thắng đợt. Đơn có món như vậy
 *  không tích điểm (POS DON_FLASH_KHONG_DIEM, Điều kiện 8.3) → nhãn "×N điểm" của món ẩn trong lúc đó. `mon` = món POS gốc (chưa anGioVang). */
export const gvDangGiam = (mon, maGv, gvDang) => !!gvDang && !!mon && !!maGv && maGv.has(mon.ma) && (!mon.dot || gvThangDot(mon));
const coUuDaiDot = (x) => !!x && Object.prototype.hasOwnProperty.call(x, 'uu_dai_dot');
export function anGioVang(mon, maGv, gvDang = false) {
  if (!mon || !maGv) return mon;
  // v70 (KH-HD70): POS gửi sẵn giá NGOÀI Giờ vàng (`uu_dai_dot` của món + từng cỡ, đủ % theo hạng) → dùng nguyên, không suy. Phần dưới chỉ còn cho menu POS cũ / bản lưu trên máy chưa có khoá.
  if (coUuDaiDot(mon)) {
    const thay = (c) => { // cỡ thiếu khoá (POS không gửi) → bỏ `uu_dai` của cỡ, không để lọt giá Giờ vàng
      if (!c || typeof c !== 'object') return c;
      const { uu_dai: _bo, ...x } = c;
      return { ...x, uu_dai_gv_sap: null, ...(coUuDaiDot(c) ? { uu_dai: c.uu_dai_dot } : {}) };
    };
    return { ...mon, uu_dai: mon.uu_dai_dot, uu_dai_gv_sap: null, co: Array.isArray(mon.co) ? mon.co.map(thay) : mon.co };
  }
  const u = mon.uu_dai, dot = !!mon.dot, laGv = !!u && (!dot || gvThangDot(mon));
  const dsCo = Array.isArray(mon.co) ? mon.co : null;
  const boCo = !dot || laGv || (!!gvDang && maGv.has(mon.ma)); // cỡ khác Thường có thể đang mang giá Giờ vàng
  const coKhac = (c) => !!c && c.ma !== CO_THUONG && !!c.uu_dai && boCo;
  if (!laGv && !coKhoaGvSap(mon) && !(dsCo && dsCo.some((c) => coKhoaGvSap(c) || coKhac(c)))) return mon;
  const uuDot = !laGv ? u : dot && laSo(mon.gia_dot) && laSo(mon.dot.pt)
    ? { gia: mon.gia_dot, pt: mon.dot.pt, hang: (Array.isArray(mon.gia_hang) ? mon.gia_hang : []).filter((h) => h && laSo(h.gia)).map((h) => ({ hang_id: h.hang_id, gia: h.gia, pt: 0 })) }
    : null;
  const bo = (c) => {
    if (!c || typeof c !== 'object') return c;
    const x = { ...c, uu_dai_gv_sap: null };
    if (c.ma === CO_THUONG) { if (laGv) x.uu_dai = uuDot; return x; } // cỡ Thường = món (v56)
    if (!coKhac(c)) return x;
    if (!dot) { x.uu_dai = null; return x; }
    delete x.uu_dai; return x;
  };
  return { ...mon, uu_dai: uuDot, uu_dai_gv_sap: null, co: dsCo ? dsCo.map(bo) : mon.co };
}

/** Món có trong Giờ vàng hôm nay (`maGv` — v62 theo `gia_mon`) và không bị khongGvSap → `tt`; còn lại null. MỘT hàm cho thẻ món, Trang món, nhóm Giờ vàng ở Menu, tab Giờ vàng ở Ưu đãi. */
export const gvCuaMon = (tt, maGv, mon) => (tt && mon && maGv.has(mon.ma) && !khongGvSap(mon, tt) ? tt : null);

/** v64 → v65 (DIEM-HESO-3): hệ số điểm của món — 1,5 – 10 bước 0,5 → số đó (nhãn "×N điểm", lẻ viết "×1,5"); 1 / thiếu / sai dạng → null (không vẽ). Chỉ để hiện, App không tự tính điểm. */
// v65 DIEM-HESO-3: hệ số 1 – 10, bước 0,5 (có thể lẻ, vd 1.5). Ngoài khuôn → null (không vẽ — không hiện số lạ).
const laHeSo = (n) => typeof n === 'number' && Number.isFinite(n) && n > 1 && n <= 10 && Number.isInteger(n * 2);
export function heSoDiem(mon) {
  const n = mon && mon.he_so_diem;
  return laHeSo(n) ? n : null;
}
/** v65: món đang trong ĐỢT nhân điểm (POS chỉ gửi khi hệ số đợt > hệ số món) → { heSo, den: 'dd/mm' } — ngày đọc đúng chuỗi POS (giờ VN), không `new Date`. */
export function nhanDiemDot(mon) {
  const d = mon && mon.nhan_diem_dot;
  const m = d && typeof d.den === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.den);
  return d && laHeSo(d.he_so) && m ? { heSo: d.he_so, den: `${m[3]}/${m[2]}` } : null;
}
/** Hệ số viết kiểu Việt: 1.5 → "1,5"; 3 → "3". */
export const chuHeSo = (n) => String(n).replace('.', ',');

/** Giá topping cho khách (v54: topping có vào đợt): dòng `gia_hang` của hạng (đã gồm đợt) → không có thì `gia_dot` khi đang trong đợt → `gia`. */
export function giaToppingChoKhach(t, hangToi) {
  const dong = hangToi && Array.isArray(t.gia_hang) ? t.gia_hang.find((d) => d && d.hang_id === hangToi.id) : null;
  if (dong && laSo(dong.gia)) return dong.gia;
  return t.dot && laSo(t.gia_dot) ? t.gia_dot : t.gia;
}

// ---- Cỡ ly (v55 "Ghi chú v55", CO-LY-1): `co` = [{ ma, ten, ten_ngan, gia, gia_hang[], uu_dai (v56) }], cỡ Thường ĐẦU; món một cỡ `co: null`.
export const CO_THUONG = 'thuong';
/** Các cỡ bán được của món: mảng ≥ 2 phần tử hợp lệ (mã chuỗi, tên, giá là số) → mảng; còn lại (null, POS cũ, 1 cỡ) → null (không vẽ hàng cỡ). */
export function coCua(mon) {
  const ds = mon && Array.isArray(mon.co) ? mon.co.filter((c) => c && typeof c.ma === 'string' && c.ma && typeof c.ten === 'string' && c.ten.trim() && laSo(c.gia) && c.gia >= 0) : [];
  return ds.length >= 2 ? ds : null;
}
/** Cỡ `co` (mã) của món còn bán? Trống = cỡ Thường (luôn bán khi món bán). */
export const coConBan = (mon, co) => !co || (coCua(mon) || []).some((c) => c.ma === co);
/** Mục cỡ của món theo mã; trống / cỡ Thường / không có → null (dùng giá của món). */
export const timCo = (mon, co) => (co && co !== CO_THUONG ? (coCua(mon) || []).find((c) => c.ma === co) || null : null);

/** Tên dòng món theo cỡ (giỏ, Thanh toán): cỡ khác Thường → "Tên (L)" (tên ngắn POS); cỡ Thường / cỡ không còn trên menu (dòng đã có cảnh báo chọn lại cỡ — không hiện mã máy) → tên món. */
export function tenTheoCo(mon, co) {
  const ten = (mon && mon.ten) || '';
  const c = timCo(mon, co);
  return c ? nd('gio.co.ten', { ten, co: String(c.ten_ngan || '').trim() || c.ten }) : ten;
}

/** Món đang trong Giờ vàng theo POS v54: có `uu_dai` mà không đợt (`dot` null) — hoặc `/gio-vang` báo đang chạy cho món (`dangGv`, cả POS cũ chưa có `uu_dai`). */
export const laGioVangMon = (mon, dangGv = false) => !!dangGv || (!!mon && !!mon.uu_dai && !mon.dot);

/** POS có giá ưu đãi riêng cho cỡ (v56 "Ghi chú v56": mỗi `co[]` có khoá `uu_dai`, kể cả `null`)? POS v55 không có khoá → false (dùng luật cũ). */
export const coUuDaiCo = (c) => !!c && Object.prototype.hasOwnProperty.call(c, 'uu_dai');

/**
 * Giá MỘT ly cho khách (chỉ để hiện — tổng thật do POS báo); null = App KHÔNG có số đúng → ẩn số, không đoán. Luôn theo hạng khách (`uu_dai.hang[]` đã gồm luật chọn với Giờ vàng — v54).
 * - Cỡ Thường / không cỡ: ưu đãi của khách (uuDaiChoKhach); không ưu đãi: Giờ vàng đang chạy (POS cũ, `dangGv`) → giá gốc (luật D5 cũ); còn lại bảng `gia_hang`.
 * - Cỡ khác, POS v56 (`co[].uu_dai` có khoá): ưu đãi của khách tính trên giá cỡ (uuDaiChoKhach của cỡ — cùng dạng, cùng luật với món); `uu_dai` null mà món không
 *   khuyến mãi (không đợt, không uu_dai, /gio-vang không chạy) → bảng `co[].gia_hang` / `co[].gia`; lệch nhau (cỡ null mà món đang khuyến mãi, `uu_dai` sai dạng) → null.
 * - Cỡ khác, POS v55 (không khoá): Giờ vàng (dangGv / uu_dai không đợt) → null; có đợt → chỉ dòng `co[].gia_hang` của hạng khách (POS đã gồm đợt), không dòng → null;
 *   không khuyến mãi → bảng `co[].gia_hang` / `co[].gia`. Cỡ không còn → null.
 */
export function giaMotLy(mon, hangToi, co, dangGv = false) {
  if (co && co !== CO_THUONG) {
    const c = timCo(mon, co);
    if (!c) return null;
    if (coUuDaiCo(c)) {
      const u = uuDaiChoKhach(c, hangToi);
      if (u) return u.gia;
      const d = dongUuDaiHang(c, hangToi); // dòng hạng pt 0: giá của khách = số POS gửi (không giảm, không rơi về giá vãng lai)
      if (d) return d.gia;
      return c.uu_dai === null && !dangGv && !mon.dot && !mon.uu_dai ? giaChoKhach(c, hangToi) : null;
    }
    if (laGioVangMon(mon, dangGv)) return null;
    if (!mon.dot && !mon.uu_dai) return giaChoKhach(c, hangToi);
    const dong = hangToi && Array.isArray(c.gia_hang) ? c.gia_hang.find((d) => d && d.hang_id === hangToi.id) : null;
    return dong && laSo(dong.gia) ? dong.gia : null;
  }
  const u = uuDaiChoKhach(mon, hangToi);
  if (u) return u.gia;
  const d = dongUuDaiHang(mon, hangToi); // dòng hạng pt 0 (đang có đợt / Giờ vàng mà khách không được giảm): đúng số POS gửi cho hạng khách
  return d ? d.gia : giaChoKhach(mon, dangGv ? null : hangToi);
}

/**
 * Bậc thang "giá các hạng" của demo: [{ ten, gia, laToi }] — Thường (giá gốc) rồi từng hạng POS có giá cho món này.
 * Hạng POS không trả giá thì không hiện; không còn hạng nào ngoài Thường (chưa đăng nhập / bảng rỗng) → null (ẩn).
 */
export function bacThang(dsHang, mon, hangToi) {
  const bang = Array.isArray(mon.gia_hang) ? mon.gia_hang : [];
  const co = (id) => bang.find((d) => d.hang_id === id && typeof d.gia === 'number' && Number.isFinite(d.gia));
  const cot = (Array.isArray(dsHang) ? dsHang : []).filter((h) => co(h.id)).map((h) => ({ id: h.id, ten: h.ten, gia: co(h.id).gia }));
  if (hangToi && co(hangToi.id) && !cot.some((c) => c.id === hangToi.id)) cot.push({ id: hangToi.id, ten: hangToi.ten, gia: co(hangToi.id).gia }); // hạng đã tắt mà thẻ còn hạn
  if (cot.length === 0) return null;
  const toi = hangToi ? hangToi.id : null;
  return [{ ten: nd('gia.thuong'), gia: mon.gia, laToi: !cot.some((c) => c.id === toi) }, ...cot.map((c) => ({ ten: c.ten, gia: c.gia, laToi: c.id === toi }))];
}

/** Menu không còn giá hạng của khách (bản công khai): bỏ `gia_hang` khỏi mọi món, không sửa bản gốc. */
export const boGiaHang = (dl) => (dl && Array.isArray(dl.data) ? { ...dl, data: dl.data.map(({ gia_hang: _bo, ...mon }) => mon), ...(Array.isArray(dl.combo) ? { combo: dl.combo.map(({ gia_hang: _boCb, ...c }) => c) } : {}) } : dl);

/** Bảng hạng cho khách xem: chỉ hạng giảm thật (`phan_tram` là số > 0) — chủ quán chốt 01.11 ẩn hạng 0%. Không phải mảng → []. */
export const hangCoGiam = (ds) => (Array.isArray(ds) ? ds.filter((h) => typeof h.phan_tram === 'number' && h.phan_tram > 0) : []);

/** Hạng `id` trong /hang có phải hạng chỉ chủ quán cấp (`chi_cap === true`)? Thiếu / sai kiểu → false. */
export const laHangChiCap = (ds, id) => Array.isArray(ds) && ds.some((h) => h && h.id === id && h.chi_cap === true);

/** Tên dòng thẻ của đơn chưa rõ (Thanh toán): "Thẻ hội viên <hạng> · N tháng"; hạng không còn trong /hang → "Thẻ hội viên". */
export function tenDongThe(dong, ds) {
  const h = Array.isArray(ds) ? ds.find((x) => x && x.id === dong.hang_id) : null;
  return h ? nd('the.tt.dong', { hang: h.ten, so: dong.so_thang }) : nd('the.tt.chung');
}
/** Khoá danh mục của chữ tenDongThe vừa chọn (gắn data-nd đúng mục sửa được). */
export const khoaDongThe = (dong, ds) => (Array.isArray(ds) && ds.some((x) => x && x.id === dong.hang_id) ? 'the.tt.dong' : 'the.tt.chung');

// ---- Thẻ hạng bán trên App (KH-THE-1, hợp đồng v13). Chỉ HIỂN THỊ / quyết định nút — giá thật, hạng thật do POS (không gửi số nào đi).
export const NGAY_NHAC_GIA_HAN = 7; // Trang chủ nhắc gia hạn khi thẻ còn ≤ ngần này ngày

/** Gói đang bán hợp lệ của một hạng (`so_thang` nguyên > 0, `gia` > 0), giữ thứ tự POS; chỉ cấp / thiếu → []. */
export const goiBan = (h) => (h && h.chi_cap !== true && Array.isArray(h.goi) ? h.goi.filter((g) => g && Number.isInteger(g.so_thang) && g.so_thang > 0 && Number.isFinite(g.gia) && g.gia > 0) : []);
/** Gói chọn sẵn = gói dài nhất; không gói → null. */
export const goiMacDinh = (h) => goiBan(h).reduce((a, g) => (!a || g.so_thang > a.so_thang ? g : a), null);
/**
 * Hạng MỞ cho khách thấy (KH-HANG-AN, chủ quán 13.12): hạng /hang mà chỉ cấp (`chi_cap === true`) HOẶC có ≥ 1 gói đang bán (goiBan). POS không có công tắc tắt hạng —
 * "tắt" = tắt hết gói → hạng đó ẨN ở mọi chỗ khách thấy. Ngoại lệ: hạng khách đang giữ (`hangToiId` = /toi.khach.hang.id) vẫn giữ. Chỉ lọc hiển thị, không đổi giá.
 * Áp MỘT chỗ (heThong.dungNguCanhGia → `dsHang` của mọi màn). Không phải mảng (chưa về / lỗi) → giữ nguyên (null = chưa biết).
 */
export const hangMo = (ds, hangToiId = null) => (Array.isArray(ds) ? ds.filter((h) => h && (h.chi_cap === true || goiBan(h).length > 0 || (hangToiId != null && h.id === hangToiId))) : ds);
/** Hạng bán được trên App: có giảm, không chỉ cấp, có gói. */
export const hangBanDuoc = (ds) => hangCoGiam(ds).filter((h) => goiBan(h).length > 0);
/** Quyền lợi hạng chủ quán nhập ở POS (`quyen_loi[]` của /hang, v13): chỉ chuỗi có chữ; thiếu / sai kiểu → []. Dùng ở Hạng thành viên, thẻ lớn Tài khoản, bảng các loại thẻ. */
export const quyenLoiHang = (h) => (h && Array.isArray(h.quyen_loi) ? h.quyen_loi.filter((x) => typeof x === 'string' && x.trim()) : []);
/** Menu › Thẻ thành viên (KH-THE-ANH-1, chủ quán 08.12): hạng bán được trước, rồi hạng CHỈ CẤP có giảm (thẻ khách hàng đặc biệt, không bán) xếp cuối. */
export const hangMenuThe = (ds) => [...hangBanDuoc(ds), ...hangCoGiam(ds).filter((h) => h.chi_cap === true)];
/** Giá gói rẻ nhất; không gói → null. */
export const giaRe = (h) => (goiBan(h).length ? Math.min(...goiBan(h).map((g) => g.gia)) : null);
/** "Tiết kiệm" của gói `g` so với mua lẻ gói ĐẦU (ngắn nhất) cho đủ số tháng; ≤ 0 hoặc chính gói đầu → null. */
export function tietKiem(goi, g) {
  const dau = goiBan({ goi })[0];
  if (!dau || !g || g.so_thang === dau.so_thang) return null;
  const x = Math.floor((dau.gia * g.so_thang) / dau.so_thang) - g.gia; // như demo: giá gói đầu / số tháng × N − giá gói (đồng nguyên)
  return x > 0 ? x : null;
}

const thuBac = (ds, id) => { const h = (Array.isArray(ds) ? ds : []).find((x) => x && x.id === id); return h && Number.isFinite(h.thu_bac) ? h.thu_bac : null; };

// ---- So sánh nhanh (KH-THE-2 B2). App tự tính "Chi 1 triệu, tiết kiệm" CHỈ để hiện; không gửi đi.
export const MOC_TIET_KIEM = 1000000; // "Chi 1 triệu" của bản thiết kế 14.11
/** Số tiết kiệm khi chi MOC_TIET_KIEM: làm tròn XUỐNG đồng; `phan_tram` thiếu / sai kiểu → null (ẩn ô). */
export const tietKiemMotTrieu = (h) => (h && typeof h.phan_tram === 'number' && Number.isFinite(h.phan_tram) ? Math.floor((MOC_TIET_KIEM * h.phan_tram) / 100) : null);
/** Ô "Giá" của một hạng: { k: khoá chữ đơn vị, gia, so } — gói rẻ nhất "/ tháng" hoặc "/ N tháng"; chỉ cấp → quanTang; không gói → chuaBan. */
export function giaCot(h) {
  if (h && h.chi_cap === true) return { k: 'tier.cmp.quanTang', gia: null, so: null };
  const g = goiBan(h).find((x) => x.gia === giaRe(h)) || null;
  if (!g) return { k: 'tier.cmp.chuaBan', gia: null, so: null };
  return { k: g.so_thang === 1 ? 'tier.cmp.moiThang' : 'tier.cmp.moiNThang', gia: g.gia, so: g.so_thang };
}
/** Có hạng nào giảm thêm nhóm đặc biệt (> 0)? Không → ẩn cả hàng "Món nhóm đặc biệt". */
export const coDacBiet = (ds) => Array.isArray(ds) && ds.some((h) => h && typeof h.phan_tram_nhom_dac_biet === 'number' && h.phan_tram_nhom_dac_biet > 0);

/**
 * Nút chính của màn Hạng thành viên cho hạng `h`: { kieu: 'mua' | 'giaHan' | 'mo', lyDo, hang }. POS vẫn là người quyết (mã lỗi v13).
 * mo: chiCap (hạng chỉ cấp) · chuaBan (không gói) · caoHon (khách đang ở hạng `thu_bac` cao hơn — /toi.hang luôn còn hạn; `hang` = tên hạng khách).
 */
export function nutMua(ds, hangToi, h) {
  if (!h || h.chi_cap === true) return { kieu: 'mo', lyDo: 'chiCap' };
  if (!goiBan(h).length) return { kieu: 'mo', lyDo: 'chuaBan' };
  if (hangToi && hangToi.id === h.id) return { kieu: 'giaHan', lyDo: '' };
  const toi = hangToi ? thuBac(ds, hangToi.id) : null;
  if (toi !== null && Number.isFinite(h.thu_bac) && toi > h.thu_bac) return { kieu: 'mo', lyDo: 'caoHon', hang: hangToi.ten };
  return { kieu: 'mua', lyDo: '' };
}

const ngayJd = (chuoi) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(chuoi || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000 : null; };
/** Số ngày lịch (giờ VN — chỉ đọc phần ngày của chuỗi POS, không đổi múi giờ) từ `bayGio` tới `hetHan`; thiếu → null. */
export function soNgayCon(hetHan, bayGio) {
  const a = ngayJd(hetHan), b = ngayJd(bayGio);
  return a === null || b === null ? null : a - b;
}

/**
 * Tình trạng thẻ của khách (Ưu đãi E2 + dòng phụ Hạng thành viên B1) — MỘT hàm: { kieu, hang, soNgay } hoặc null (ẩn thẻ).
 * `ds` = hạng có giảm (/hang); `hangKhach` = /toi.khach.hang (POS chỉ trả hạng còn hạn; null = chưa có). kieu:
 *   chua — chưa hạng / đã quá hạn: hang = hạng bán ĐẦU TIÊN (null → không hạng nào bán được → trả null)
 *   tang — hạng chỉ cấp · sap — hạng bán còn 0…NGAY_NHAC_GIA_HAN ngày · co — còn lại (het_han null: soNgay null).
 */
export function trangThaiTheUuDai(ds, hangKhach, bayGio) {
  const soNgay = hangKhach && hangKhach.het_han ? soNgayCon(hangKhach.het_han, bayGio) : null;
  if (!hangKhach || (soNgay !== null && soNgay < 0)) { const h = hangBanDuoc(ds)[0]; return h ? { kieu: 'chua', hang: h, soNgay: null } : null; }
  if (laHangChiCap(ds, hangKhach.id)) return { kieu: 'tang', hang: hangKhach, soNgay };
  return { kieu: soNgay !== null && soNgay <= NGAY_NHAC_GIA_HAN ? 'sap' : 'co', hang: hangKhach, soNgay };
}

/**
 * KH-CHUA-HV-2 (chủ quán 18–19.12): BIẾT CHẮC khách chưa là hội viên (chưa hạng / hạng đã quá hạn) và quán có hạng bán được → thẻ ở Ưu đãi, Trang chủ, Tài khoản hiện MỜ.
 * "Biết chắc" = `toiDl` là /toi THẬT (không phải bản tóm tắt trên máy `tuMay` — khách vừa mua thẻ ở quầy / /toi lỗi thì bản cũ nói sai) + /hang đã về.
 * MỘT quy tắc cho cả ba màn (cùng trangThaiTheUuDai của thẻ lớn).
 */
export function chuaHoiVien(toiDl, dsHang, bayGio) {
  if (!toiDl || toiDl.tuMay || !toiDl.khach || !Array.isArray(dsHang)) return false;
  const tt = trangThaiTheUuDai(hangCoGiam(dsHang), toiDl.khach.hang || null, bayGio);
  return !!tt && tt.kieu === 'chua';
}

/** Nhắc gia hạn ở Trang chủ: hạng của khách bán được (có trong /hang, không chỉ cấp), còn 0…NGAY_NHAC_GIA_HAN ngày → { id, ten, soNgay }; còn lại null. */
export function nhacGiaHan(ds, hangToi, bayGio) {
  if (!hangToi || !hangToi.het_han || !(Array.isArray(ds) && ds.some((h) => h && h.id === hangToi.id)) || laHangChiCap(ds, hangToi.id)) return null;
  const n = soNgayCon(hangToi.het_han, bayGio);
  return n !== null && n >= 0 && n <= NGAY_NHAC_GIA_HAN ? { id: hangToi.id, ten: hangToi.ten, soNgay: n } : null;
}
