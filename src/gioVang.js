// Giờ vàng — hàm thuần. Dữ liệu từ `/gio-vang` của POS (dang_chay, bat_dau, ket_thuc, phan_tram, mon[]); "bây giờ" truyền vào (bayGio.js).
// App KHÔNG tự quyết Giờ vàng có đang giảm hay không: đúng cờ `dang_chay` của POS mới là "đang giảm". Đồng hồ chỉ dùng để đếm ngược / đổi sang "đã kết thúc".
// POS không đếm suất → không có chữ nào về suất. Khung giờ nhận cả dạng giờ đầy đủ (YYYY-MM-DDTHH:mm:ss) lẫn "HH:mm" (hợp đồng chưa ghi dạng).
// v62 (GIOVANG-1, KH-HD64): mức RIÊNG từng món `gia_mon[] { ma, pt, gia }`; `phan_tram` = % CAO NHẤT. Món thật sự giảm = `gia_mon` (mon[] có thể gồm món tích mà không giảm được).
// POS cũ (không có mảng `gia_mon`) → mọi món theo `phan_tram` chung như trước.
import { mocTuChuoi } from './bayGio.js';
import { nd } from './noiDung/nd.js';

const NGAY_GIAY = 86400;

const docGio = (chuoi, homNay) => {
  const ngan = /^(\d{1,2}):(\d{2})$/.exec(String(chuoi || ''));
  return ngan ? homNay + +ngan[1] * 3600 + +ngan[2] * 60 : mocTuChuoi(chuoi) / 1000;
};

/** "2026-10-30T20:00:00" / "20:00" → "20:00"; không đọc được → "". */
export const gioPhut = (chuoi) => { const m = /(\d{1,2}):(\d{2})(?::\d{2})?\s*$/.exec(String(chuoi || '')); return m ? `${m[1].padStart(2, '0')}:${m[2]}` : ''; };

/** [bắt đầu, kết thúc] tính bằng giây (giờ VN đọc như UTC). Khung qua nửa đêm đã tính. */
function khungGio(gv, bayGiay) {
  const homNay = Math.floor(bayGiay / NGAY_GIAY) * NGAY_GIAY;
  let a = docGio(gv.bat_dau, homNay), b = docGio(gv.ket_thuc, homNay);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  if (b <= a) { if (bayGiay < b) a -= NGAY_GIAY; else b += NGAY_GIAY; }
  return [a, b];
}

/** v62: `gia_mon[]` → Map(mã → % giảm nguyên > 0); POS cũ (không có mảng) → null. Dòng hỏng / % ≤ 0 bỏ qua (luật an toàn của POS: không giảm thì không có dòng). */
export function mucMon(gv) {
  if (!gv || !Array.isArray(gv.gia_mon)) return null;
  const m = new Map();
  for (const x of gv.gia_mon) if (x && typeof x.ma === 'string' && x.ma && Number(x.pt) > 0) m.set(x.ma, Math.round(x.pt));
  return m;
}

/** % Giờ vàng của MỘT món: mức riêng (v62) → còn lại % chung (POS cũ, hoặc món không có trong gia_mon). */
export const ptMon = (tt, ma) => (tt && tt.muc && tt.muc.has(ma) ? tt.muc.get(ma) : tt ? tt.phanTram : 0);

/**
 * { pha, conLai (giây), phanTram, batDau, ketThuc, den, muc } hoặc null (tắt / không % / không món / hỏng → ẨN mọi chỗ Giờ vàng).
 * pha: 'dang' (POS báo đang chạy, còn trong khung) · 'truoc' (chưa tới giờ) · 'sau' (đã hết khung) · 'cho' (tới giờ nhưng POS chưa báo — sắp hỏi lại).
 * v62: `batDauGoc` = chuỗi `bat_dau` nguyên của POS (so với `uu_dai_gv_sap.bat_dau` — cả ngày lẫn giờ); `muc` = mucMon (Map | null); `den` = các món giảm KHÁC % nhau → chữ chung ghi "giảm đến X%" (X = % cao nhất); cùng % / POS cũ → "giảm X%".
 */
export function trangThaiGioVang(gv, bay) {
  if (!gv || !gv.bat_dau || !gv.ket_thuc || !(gv.phan_tram > 0) || !Array.isArray(gv.mon) || gv.mon.length === 0) return null;
  const bayGiay = mocTuChuoi(bay) / 1000;
  const khung = Number.isFinite(bayGiay) ? khungGio(gv, bayGiay) : null;
  if (!khung) return null;
  const [a, b] = khung;
  const muc = mucMon(gv);
  const chung = { phanTram: Math.round(gv.phan_tram), batDau: gioPhut(gv.bat_dau), ketThuc: gioPhut(gv.ket_thuc), batDauGoc: String(gv.bat_dau), muc, den: !!muc && new Set(muc.values()).size > 1 };
  if (gv.dang_chay === true && bayGiay < b) return { pha: 'dang', conLai: b - bayGiay, ...chung };
  if (bayGiay < a) return { pha: 'truoc', conLai: a - bayGiay, ...chung };
  return { pha: bayGiay < b ? 'cho' : 'sau', conLai: 0, ...chung };
}

/** v62: khi khoá này ĐỔI (Giờ vàng vừa có, đổi ngày / giờ bắt đầu, vừa chạy) App lấy lại /menu ngay — `uu_dai_gv_sap` / `uu_dai` của menu phải theo /gio-vang. Không Giờ vàng / đã hết khung → '' (không lấy lại). */
export const khoaLamMoiMenuGv = (tt) => (tt && tt.pha !== 'sau' ? `${tt.batDauGoc}|${tt.pha === 'dang' ? 'dang' : 'chua'}` : '');

/** 5400 → "1:30:00". */
export function chuDemNguoc(giay) {
  const t = Math.max(0, Math.floor(giay)), p2 = (n) => String(n).padStart(2, '0');
  return `${Math.floor(t / 3600)}:${p2(Math.floor(t % 3600 / 60))}:${p2(t % 60)}`;
}

/** Chữ trạng thái (demo gvText): kieu 'tile' (ô nhóm Menu) · 'short' (ô Trang chủ, ghi chú món) · 'long' (đầu khối Giờ vàng). */
export function chuGioVang(tt, kieu) {
  if (tt.pha === 'dang') return nd('gv.dem.con', { gio: kieu === 'tile' ? chuDemNguoc(tt.conLai).replace(/:\d\d$/, '') : chuDemNguoc(tt.conLai) });
  if (tt.pha === 'truoc') return kieu === 'tile' ? tt.batDau : kieu === 'long' ? nd('gv.dem.moSau', { batDau: tt.batDau, gio: chuDemNguoc(tt.conLai) }) : nd('gv.dem.mo', { batDau: tt.batDau });
  if (tt.pha === 'cho') return nd('gv.dem.sap');
  return nd('gv.dem.xong');
}

/** Nhãn trên ô món (demo gvTag, bỏ "còn N suất"): đang → "Giờ vàng −50%"; chưa tới → "… từ 20:00"; tới giờ chờ POS → "… sắp bắt đầu"; hết khung → "Giờ vàng đã kết thúc".
 *  `pt` = % của CHÍNH món (ptMon — v62 mức riêng); không truyền → % chung. */
export function chuNhanMon(tt, pt = tt.phanTram) {
  if (tt.pha === 'dang') return nd('gv.nhan.dang', { phanTram: pt });
  if (tt.pha === 'sau') return nd('gv.nhan.sau');
  return tt.pha === 'cho' ? nd('gv.nhan.cho', { phanTram: pt }) : nd('gv.nhan.truoc', { phanTram: pt, batDau: tt.batDau });
}

/** Khoá chữ "giảm X%" chung của Giờ vàng: các món khác % (v62) → khoá "đến" (`khoaDen`), còn lại khoá thường. */
export const khoaGiam = (tt, khoa, khoaDen) => (tt && tt.den ? khoaDen : khoa);

/** Mã món Giờ vàng CÓ trong menu (E4: mã không có trong menu → bỏ qua, không lỗi). v62: món thật sự giảm = mã trong `gia_mon` (không phải mọi mã `mon[]`). */
export function maGioVang(gv, ds) {
  const muc = mucMon(gv);
  const mon = muc ? new Set(muc.keys()) : gv && Array.isArray(gv.mon) ? new Set(gv.mon) : new Set();
  return new Set((Array.isArray(ds) ? ds : []).map((m) => m.ma).filter((ma) => mon.has(ma)));
}
