// "Mở tới" của một tin (KH-THONG-BAO; hợp đồng v49 THONG-BAO-KM-1 bước 1–2 — `mo` trong hộp tin, Web Push và APNs, cùng một danh sách).
// Hàm THUẦN, không phụ thuộc gì (iphone.js, hopTin.js, App.jsx cùng dùng; bài thử nạp thẳng). sw.js không nạp được module → chỉ chuyển nguyên chuỗi `mo` cho App.
//   trang_chu · menu · vi · uu_dai · gio_vang · mon:<mã món> · ct:<mã chương trình> · don:<mã đơn> · ma:<MÃ> (mã săn sale — v53, KH-SAN-SALE)
// `mo` lạ, mã sai dạng → Trang chủ (không báo lỗi — POS thêm loại tin mới thì App cũ không vỡ).
export const MA_TOI_DA = 64; // = MA_MO_TOI_DA của POS (nhánh viec/THONG-BAO-KM-1 server/thong_bao/hangSo.js — soát vòng 1)
const MA = new RegExp(`^[A-Za-z0-9_-]{1,${MA_TOI_DA}}$`); // mã / id trong `mo` và id tin: chữ, số, "_", "-" (không "/", không ".." — không đi ra ngoài đường dẫn)
const DON_GIAN = { trang_chu: 'trangchu', menu: 'menu', vi: 'vi', uu_dai: 'uudai' };
const CO_MA = ['mon', 'ct', 'don', 'ma'];
export const MO_TOI_DA = MA_TOI_DA + 4; // độ dài tối đa của chuỗi `mo` ("mon:" + mã) — dài hơn → lạ

/** Chuỗi `mo` → đích: { trang } | { gioVang: true } | { mon } | { ct } | { don } | { ma }. Lạ → { trang: 'trangchu', la: true }. */
export function dichCuaMo(mo) {
  const s = typeof mo === 'string' && mo.length <= MO_TOI_DA ? mo : '';
  if (Object.prototype.hasOwnProperty.call(DON_GIAN, s)) return { trang: DON_GIAN[s] }; // chỉ khoá RIÊNG: "constructor", "__proto__" không phải chỗ mở (không Object.hasOwn — trình duyệt cũ / Zalo)
  if (s === 'gio_vang') return { gioVang: true };
  const i = s.indexOf(':');
  const loai = i > 0 ? s.slice(0, i) : '', ma = i > 0 ? s.slice(i + 1) : '';
  if (CO_MA.includes(loai) && MA.test(ma)) return { [loai]: ma };
  return { trang: 'trangchu', la: true };
}

/** `mo` có phải một chỗ mở App hiểu được không (khác Trang chủ do lạ). */
export const laMoHopLe = (mo) => !dichCuaMo(mo).la;

/** Id tin hợp lệ (số hoặc chuỗi mã) → chuỗi; sai → ''. */
export function idTin(id) {
  const s = Number.isInteger(id) && id > 0 ? String(id) : typeof id === 'string' ? id : '';
  return MA.test(s) ? s : '';
}

/** Tin đơn hàng do POS ghép từ đơn (id bắt đầu "d") — KHÔNG gọi /cham (hợp đồng v49). */
export const laTinDon = (id) => /^d/.test(idTin(id));
/** Tin riêng của khách, không đếm lượt chạm: tin đơn "d<số>", tin đăng nhập bằng mã tại quầy "q<số>" (v73). */
export const laTinRieng = (id) => laTinDon(id) || /^q\d+$/.test(idTin(id));
/** Tin đẩy báo tài khoản vừa đăng nhập bằng mã tại quầy (v73, không `mo`) → mở hộp tin, nơi có nút Đổi mật khẩu. sw.js chép lại giá trị này. */
export const LOAI_DANG_NHAP_QUAY = 'dang_nhap_quay';

/** Đường dẫn nội bộ mang tin đẩy vừa chạm (Web Push mở cửa sổ / App iPhone hàm 10) → App.jsx đọc rồi xoá khỏi thanh địa chỉ. `mo` lạ → ''. */
export function duongTinDay(mo, id) {
  if (!laMoHopLe(mo)) return '';
  const q = new URLSearchParams({ mo });
  const ma = idTin(id);
  if (ma) q.set('tin', ma);
  return `/trangchu?${q}`;
}

/**
 * Đọc `?mo=&tin=` của một chuỗi truy vấn → { mo, tin } | null (không có `mo`). `mo` lạ → 'trang_chu' (vẫn xoá khỏi thanh địa chỉ + báo /cham — cùng luật với
 * sw.js và App iPhone, soát vòng 1).
 */
export function docTinDay(timKiem) {
  const q = new URLSearchParams(String(timKiem || ''));
  const mo = q.get('mo');
  if (mo === null) return null;
  return { mo: laMoHopLe(mo) ? mo : 'trang_chu', tin: idTin(q.get('tin') || '') };
}

/** Bỏ `mo`, `tin` khỏi chuỗi truy vấn (giữ tham số khác) → '' hoặc '?…'. */
export function boTinKhoiTruyVan(timKiem) {
  const q = new URLSearchParams(String(timKiem || ''));
  q.delete('mo'); q.delete('tin');
  const s = q.toString();
  return s ? `?${s}` : '';
}
