// Liên hệ hỗ trợ — MỘT chỗ gộp hai nguồn (KH-HD-43): thông tin quán của POS (`GET /quan`, hẹn hợp đồng v43 ANH-APP-1 — không token) THẮNG mục /admin
// (ht.dienThoai, ht.zalo, ht.email, ht.diaChi — src/noiDung/nd/taiKhoan.js); POS chưa có / null / cửa lỗi → mục /admin như cũ. /admin ĐỂ TRỐNG tới khi chủ quán điền số thật —
// trống thì hàng đó ẩn. Không dùng số / email mẫu của demo. `LIEN_HE` đọc mỗi lần (POS / nội dung đổi thì đổi theo).
// Bản /quan gần nhất lưu nhẹ trên máy (`kh_quan` — thông tin CÔNG KHAI của quán như `kh_menu`, không phải dữ liệu khách nên không thuộc luuMay.js) để mở App mất mạng vẫn có.
import { nd } from './nd.js';
import { layQuan, ngam } from '../api.js';
import { taoKho, dungKho } from '../kho.js';

const KHOA_QUAN = 'kh_quan';
const TRUONG = { dienThoai: 'dien_thoai', diaChi: 'dia_chi', zalo: 'zalo', email: 'email' }; // tên App → tên trường POS (thư POS 07.12 18:30)
const kho = () => localStorage;
const chu = (x) => (typeof x === 'string' ? x.trim() : '');

/** Trả lời GET /quan → { dienThoai, diaChi, zalo, email } (chữ đã cắt; null / thiếu / không phải chữ → ""); không phải đối tượng → null. */
export function docQuan(dl) {
  if (!dl || typeof dl !== 'object' || Array.isArray(dl)) return null;
  return Object.fromEntries(Object.entries(TRUONG).map(([k, t]) => [k, chu(dl[t])]));
}

/** Bản /quan đã lưu trên máy (hỏng / không có / kho bị chặn → null). */
export function docQuanLuu(k = kho) {
  try { return docQuan(JSON.parse(k().getItem(KHOA_QUAN))); } catch { return null; }
}

/** Thông tin quán từ POS đang dùng (null = chưa có — dùng /admin). */
export const khoQuan = taoKho(docQuanLuu());

/** Gọi khi mở App: hỏi /quan NGẦM (không vòng chờ); về được → kho + lưu máy; lỗi (mạng, 404 khi POS chưa có cửa, 5xx) → giữ bản đang có, không báo khách. */
export function napQuan(goi = layQuan, k = kho) {
  return ngam(goi).then((dl) => {
    const q = docQuan(dl);
    if (!q) return;
    khoQuan.dat(q);
    try { k().setItem(KHOA_QUAN, JSON.stringify(Object.fromEntries(Object.entries(TRUONG).map(([a, t]) => [t, q[a] || null])))); } catch { /* kho chặn: chỉ không lưu */ }
  }, () => {});
}

/** Màn có liên hệ gọi để vẽ lại khi /quan về. */
export const dungQuan = () => dungKho(khoQuan);

/** Giá trị POS (/quan) của một cách liên hệ ('dienThoai' | 'diaChi' | 'zalo' | 'email'); POS chưa có → "". Khác rỗng = hàng đó lấy của POS (🔒 ht.pos). */
export const tuPos = (x) => (khoQuan.lay() || {})[x] || '';

/** Mục /admin của một cách liên hệ (ht.dienThoai…) đang bị POS thay (POS đã có giá trị) → true: ở "Chữ của màn này" hiện 🔒 như ht.pos, không cho sửa vô ích. */
const MUC_LIEN_HE = { 'ht.dienThoai': 'dienThoai', 'ht.zalo': 'zalo', 'ht.email': 'email', 'ht.diaChi': 'diaChi' };
export const posThayMuc = (khoa) => !!MUC_LIEN_HE[khoa] && !!tuPos(MUC_LIEN_HE[khoa]);

export const LIEN_HE = {
  get dienThoai() { return tuPos('dienThoai') || nd('ht.dienThoai').trim(); },
  get zalo() { return tuPos('zalo') || nd('ht.zalo').trim(); },
  get email() { return tuPos('email') || nd('ht.email').trim(); },
  get diaChi() { return tuPos('diaChi') || nd('ht.diaChi').trim(); }, // KH-IOS-WEB-2 A5 — KHÔNG tính vào coLienHe (mục Hỗ trợ ở Tài khoản vẫn ẩn tới khi quán khai số / Zalo / email)
};

/** Có ít nhất một cách liên hệ thì mới hiện mục Hỗ trợ. */
export const coLienHe = (lh) => !!(lh && (lh.dienThoai || lh.zalo || lh.email));
