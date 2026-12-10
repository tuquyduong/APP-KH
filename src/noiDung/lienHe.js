// Liên hệ hỗ trợ — MỘT chỗ gộp hai nguồn (KH-HD-43): thông tin quán của POS (`GET /quan`, hẹn hợp đồng v43 ANH-APP-1 — không token) THẮNG mục /admin
// (ht.dienThoai, ht.zalo, ht.email, ht.diaChi — src/noiDung/nd/taiKhoan.js); POS chưa có / null / cửa lỗi → mục /admin như cũ. /admin ĐỂ TRỐNG tới khi chủ quán điền số thật —
// trống thì hàng đó ẩn. Không dùng số / email mẫu của demo. `LIEN_HE` đọc mỗi lần (POS / nội dung đổi thì đổi theo).
// Bản /quan gần nhất lưu nhẹ trên máy (`kh_quan` — thông tin CÔNG KHAI của quán như `kh_menu`, không phải dữ liệu khách nên không thuộc luuMay.js) để mở App mất mạng vẫn có.
import { nd } from './nd.js';
import { layQuan, ngam } from '../api.js';
import { taoKho, dungKho } from '../kho.js';

const KHOA_QUAN = 'kh_quan';
const TRUONG = { dienThoai: 'dien_thoai', diaChi: 'dia_chi', zalo: 'zalo', email: 'email', banDo: 'ban_do', // tên App → tên trường POS (thư POS 07.12 18:30; ban_do v45)
  // KH-PHAP-LY-1 (thư POS 10.12, QUAN-TT-2 — hợp đồng tăng bản khi gộp): thông tin hộ kinh doanh cho chân trang / trang Về Tứ Quý Đường. POS chưa trả → "" → dòng ẩn.
  tenHoKd: 'ten_ho_kd', soDkhkd: 'so_dkhkd', noiCapDkhkd: 'noi_cap_dkhkd', ngayCapDkhkd: 'ngay_cap_dkhkd', maSoThue: 'ma_so_thue', nguoiDaiDien: 'nguoi_dai_dien' };
const kho = () => localStorage;
const chu = (x) => (typeof x === 'string' ? x.trim() : '');

// v45 `ban_do`: chỉ nhận https:// tới Google Maps (hợp đồng "Ghi chú v45": maps.app.goo.gl · maps.google.com · goo.gl/maps… · (www.)google.com/maps…), ≤ 500 ký tự; khác → "" (không hiện nút).
export function linkChiDuong(x) {
  const s = chu(x);
  if (!s || s.length > 500) return '';
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:') return '';
    const h = u.hostname.toLowerCase(), p = u.pathname;
    return h === 'maps.app.goo.gl' || h === 'maps.google.com' || ((h === 'goo.gl' || h === 'google.com' || h === 'www.google.com') && p.startsWith('/maps')) ? u.href : '';
  } catch { return ''; }
}

/** Trả lời GET /quan → { dienThoai, diaChi, zalo, email, banDo } (chữ đã cắt; null / thiếu / không phải chữ → ""; banDo không hợp lệ → ""); không phải đối tượng → null. */
export function docQuan(dl) {
  if (!dl || typeof dl !== 'object' || Array.isArray(dl)) return null;
  const q = Object.fromEntries(Object.entries(TRUONG).map(([k, t]) => [k, chu(dl[t])]));
  q.banDo = linkChiDuong(q.banDo);
  return q;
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

// v45 (QUAN-TT-1): POS có ô sửa cả 6 trường + tích "Hiện trên web" → khi POS đã trả lời /quan, POS là NGUỒN DUY NHẤT: trường "" (trống / bỏ tích) = KHÔNG hiện,
// không lấy mục /admin thay. POS chưa từng trả lời (cũ / lỗi, chưa có bản lưu) → mục /admin như trước.
const coQuan = () => !!khoQuan.lay();
const lay = (x) => (coQuan() ? tuPos(x) : nd(`ht.${x}`).trim());

/** Mục /admin của một cách liên hệ (ht.dienThoai…) đã bị POS thay (POS đã trả lời /quan) → true: ở "Chữ của màn này" hiện 🔒 như ht.pos, không cho sửa vô ích. */
const MUC_LIEN_HE = { 'ht.dienThoai': 'dienThoai', 'ht.zalo': 'zalo', 'ht.email': 'email', 'ht.diaChi': 'diaChi' };
export const posThayMuc = (khoa) => !!MUC_LIEN_HE[khoa] && coQuan();

export const LIEN_HE = {
  get dienThoai() { return lay('dienThoai'); },
  get zalo() { return lay('zalo'); },
  get email() { return lay('email'); },
  get diaChi() { return lay('diaChi'); }, // KH-IOS-WEB-2 A5 — KHÔNG tính vào coLienHe (mục Hỗ trợ ở Tài khoản vẫn ẩn tới khi quán khai số / Zalo / email)
  get banDo() { return tuPos('banDo'); }, // v45 — chỉ POS có (không mục /admin)
};

/** Biểu tượng "Đã thông báo Bộ Công Thương" (Luật TMĐT, cổng online.gov.vn): chỉ nhận địa chỉ của online.gov.vn (link xác nhận + ảnh do cổng cấp) → bản https; khác → "" (ẩn). */
export function linkBct(x) {
  const s = chu(x);
  if (!s || s.length > 300) return '';
  try {
    const u = new URL(s);
    if ((u.protocol !== 'https:' && u.protocol !== 'http:') || !/^(www\.)?online\.gov\.vn$/i.test(u.hostname)) return '';
    u.protocol = 'https:';
    return u.href;
  } catch { return ''; }
}

/** Thông tin hộ kinh doanh — CHỈ POS có (không mục /admin). Ngày cấp `YYYY-MM-DD` → `DD/MM/YYYY`; dạng khác hiện nguyên. */
export const ngayVn = (x) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(chu(x)); return m ? `${m[3]}/${m[2]}/${m[1]}` : chu(x); };
export const HKD = {
  get ten() { return tuPos('tenHoKd'); },
  get soDk() { return tuPos('soDkhkd'); },
  get noiCap() { return tuPos('noiCapDkhkd'); },
  get ngayCap() { return ngayVn(tuPos('ngayCapDkhkd')); },
  get mst() { return tuPos('maSoThue'); },
  get daiDien() { return tuPos('nguoiDaiDien'); },
};

/** Có ít nhất một cách liên hệ thì mới hiện mục Hỗ trợ. */
export const coLienHe = (lh) => !!(lh && (lh.dienThoai || lh.zalo || lh.email));
