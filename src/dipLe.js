// Áo dịp lễ (KH-TET-1, chủ quán 24–25.12): chỉ KHOÁC lớp ngoài (màu, hình góc, lời chúc) — không đổi bố cục, giá, chữ chính. Hàm thuần.
// Tết Nguyên đán tự bật từ 23 tháng Chạp đến hết mùng 10 tháng Giêng (âm lịch — LUNAR của lich.js). Ngày lấy theo giờ POS (bayGio), không đồng hồ máy.
import { LUNAR } from './lich.js';

/** Các chỗ khoác áo Tết — mỗi chỗ một công tắc `hien.dip.tet.<chỗ>` ở /admin (chủ quán 24.12: giữ cả 9 chỗ). */
export const CHO_TET = ['manMo', 'goc', 'chao', 'banner', 'the', 'nen', 'roi', 'tab', 'nut'];

const ngayCua = (chuoi) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(chuoi || '')); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; };

/** Ngày dương `YYYY-MM-DD…` → { d, m, y, leap } âm lịch; sai → null. */
export function amLich(chuoi) {
  const n = ngayCua(chuoi);
  if (!n) return null;
  const a = LUNAR.solar2lunar(n.d, n.m, n.y);
  return a && Number.isInteger(a.d) ? a : null;
}

/** Ngày có nằm trong khoảng Tết (23 tháng Chạp → mùng 10 tháng Giêng, không tính tháng nhuận) không. */
export function trongTet(chuoi) {
  const a = amLich(chuoi);
  if (!a || a.leap) return false;
  return (a.m === 12 && a.d >= 23) || (a.m === 1 && a.d <= 10);
}

/** Tên năm âm của cái Tết đang ăn / sắp tới: từ tháng 6 âm trở đi → Tết năm sau ("Đinh Mùi"); tháng 1–5 → Tết năm nay vừa qua; sai → ''. */
export function namTet(chuoi) {
  const a = amLich(chuoi);
  if (!a) return '';
  return LUNAR.yearName(a.m >= 6 ? a.y + 1 : a.y) || '';
}

/**
 * Dịp đang khoác: 'tet' hoặc null. `theoLich` = công tắc "tự bật theo lịch" (hien.dip.tet), `batNgay` = "bật ngay" (dip.tet.batNgay — xem trước / ngoài lịch).
 * Bật ngay thắng; tắt theo lịch thì chỉ bật ngay mới hiện.
 */
export function dipDangBat(chuoi, { theoLich = true, batNgay = false } = {}) {
  if (batNgay) return 'tet';
  return theoLich && trongTet(chuoi) ? 'tet' : null;
}

// ---------- Dịp lễ tự thêm (KH-DIP-LE, chủ quán 25.12.2026) — danh sách `dip.ds` trong kho nội dung ----------
/** Bảng màu áo (màu thật ở giaoDien/dip_tet.css, html[data-dip-mau]). */
export const MAU_DIP = ['do', 'hong', 'xanh', 'lam', 'cam'];
export const LAP_DIP = ['1', 'd', 'a']; // chỉ một lần · hằng năm theo dương · hằng năm theo âm
export const CHE_DIP = ['lich', 'bat', 'tat'];
const MA_TET = 'tet';
const laNgay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !!ngayCua(s);
const jd = (chuoi) => { const n = ngayCua(chuoi); return n ? LUNAR.jdFromDate(n.d, n.m, n.y) : NaN; };
const trongVong = (x, a, b) => (a <= b ? x >= a && x <= b : x >= a || x <= b); // khoảng vắt qua cuối năm

/** Lặp hằng năm theo âm: bắt đầu đúng ngày – tháng âm của `tu` (tháng thường, không phải tháng nhuận), dài đúng số ngày đã đặt. Ngày 30 mà tháng thiếu → ngày cuối tháng. */
function trongAm(d, hom) {
  if (hom >= d.tu && hom <= d.den) return true; // chính năm đã đặt (kể cả đặt trong tháng nhuận)
  const goc = amLich(d.tu), j = jd(hom), dai = jd(d.den) - jd(d.tu);
  const amJd = (x) => { const n = LUNAR.jdToDate(x); return LUNAR.solar2lunar(n.d, n.m, n.y); };
  for (let x = j; x >= j - dai;) { // lùi từng tháng âm, tìm ngày bắt đầu gần nhất
    const a = amJd(x), dau = x - a.d + 1;
    if (!a.leap && a.m === goc.m) {
      const bd = dau + goc.d - 1, that = goc.d === 30 && amJd(bd).d !== 30 ? bd - 1 : bd;
      if (that <= j && j <= that + dai) return true;
    }
    x = dau - 1;
  }
  return false;
}

/** Ngày `chuoi` có nằm trong khoảng của dịp `d` không (chưa xét chế độ). Khoảng sai → false. */
export function trongDip(d, chuoi) {
  if (d.ma === MA_TET) return trongTet(chuoi);
  const hom = String(chuoi || '').slice(0, 10);
  if (!laNgay(hom) || !laNgay(d.tu) || !laNgay(d.den) || d.den < d.tu) return false;
  if (d.lap === 'd') return trongVong(hom.slice(5), d.tu.slice(5), d.den.slice(5));
  if (d.lap === 'a') return trongAm(d, hom);
  return hom >= d.tu && hom <= d.den;
}
const soNgay = (d) => (d.ma === MA_TET ? 17 : jd(d.den) - jd(d.tu) + 1);

/**
 * Dịp khoác hôm nay trong `ds` (mỗi ngày MỘT áo): "Bật ngay" thắng; rồi tới dịp theo lịch. Trùng ngày → dịp ngắn ngày hơn;
 * có dịp chọn xen kẽ (`xen: 'xen'`) → các dịp trùng thay nhau từng ngày. Không có → null.
 */
export function chonDip(ds, chuoi) {
  const bat = ds.find((d) => d.che === 'bat');
  if (bat) return bat;
  const co = ds.filter((d) => d.che === 'lich' && trongDip(d, chuoi)).sort((a, b) => soNgay(a) - soNgay(b));
  if (co.length > 1 && co.some((d) => d.xen === 'xen')) return co[jd(chuoi) % co.length];
  return co[0] || null;
}

/** Các dịp khác trùng ngày với `d` trong một năm kể từ `tuNgay` (để /admin báo). */
export function dipTrung(d, ds, tuNgay) {
  const j0 = jd(tuNgay);
  if (!Number.isFinite(j0)) return [];
  const ngay = Array.from({ length: 366 }, (_, i) => { const n = LUNAR.jdToDate(j0 + i); return `${n.y}-${String(n.m).padStart(2, '0')}-${String(n.d).padStart(2, '0')}`; }).filter((x) => trongDip(d, x));
  return ds.filter((x) => x !== d && x.che !== 'tat' && ngay.some((n) => trongDip(x, n)));
}

/** Mã chỗ còn thiếu của một dịp trước khi lưu: 'ten' | 'ngay' | 'nguoc' | 'anh' | ''. */
export function thieuDip(d) {
  if (!String(d.ten || '').trim()) return 'ten';
  if (!laNgay(d.tu) || !laNgay(d.den)) return 'ngay';
  if (d.den < d.tu) return 'nguoc';
  return d.anhMo ? '' : 'anh';
}
