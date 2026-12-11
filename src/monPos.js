// Thông tin ngắn của món — đọc từ POS (`GET /menu`, hợp đồng v4 KH-SP-1: nhu_cau[], the_chat[], mo_ta, cong_dung, thanh_phan; ảnh v21 ở menuLoc.duongAnhMon).
// Nhóm A (CLAUDE.md §11): App chỉ đọc; thiếu / null / [] → ẩn mục (không chữ mẫu); mã lạ → bỏ qua (POS thêm mã mới thì App chưa biết, không báo lỗi).
// Giới thiệu dài (`gioi_thieu`) + link YouTube (`youtube`) cũng từ POS /menu (v42, KH-HD-42). Hàm thuần, bài thử cong_cu/thu_KHND2.js nạp thẳng.
import { useMemo, useSyncExternalStore } from 'react';
import { taoKho } from './kho.js';
import { layNhuCauDs } from './menuLoc.js';

const coKhoa = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const mang = (x) => (Array.isArray(x) ? x : []);

/** Mã thể chất CHUNG của POS (hợp đồng v4) → khoá nhóm của App (tracNghiem.json bh…db) — MỘT chỗ đổi mã. */
export const THE_CHAT_POS = {
  binh_hoa: 'bh', khi_hu: 'kh', duong_hu: 'dh', am_hu: 'ah', dam_thap: 'dt', thap_nhiet: 'tn', huyet_u: 'hu', khi_uat: 'ku', dac_bam: 'db',
};

/** Chữ POS của món (`mo_ta`, `cong_dung`, `thanh_phan`) đã cắt; thiếu / không phải chữ → "". */
export function chuMon(mon, truong) {
  const v = mon && mon[truong];
  return typeof v === 'string' ? v.trim() : '';
}

/** Mã trong mảng POS → giá trị theo bảng; mã lạ bỏ, trùng bỏ, giữ thứ tự POS. */
const doiMa = (ds, bang) => [...new Set(mang(ds).filter((m) => typeof m === 'string' && coKhoa(bang, m)).map((m) => bang[m]))];

/** Nhu cầu của món theo danh sách của quán (`layNhuCauDs`): mã POS có trong danh sách → mục nhu cầu; mã lạ bỏ, trùng bỏ, giữ thứ tự `nhu_cau[]` của món. */
export function nhuCauMon(mon, dsNhuCau) {
  const theoMa = new Map(mang(dsNhuCau).map((n) => [n.ma, n]));
  return [...new Set(mang(mon && mon.nhu_cau))].map((m) => theoMa.get(m)).filter(Boolean);
}

// Kho dùng chung của thẻ món (MonO) / Trang món, lấy từ menu đang giữ (không phải truyền qua từng màn):
// - danh sách nhu cầu của quán (`nhu_cau_ds`) — chip nhu cầu trên thẻ / Trang món;
// - cờ "menu có món mang nhãn POS" (v52) — thẻ chừa đúng MỘT dòng chip cho MỌI thẻ (thẻ không nhãn vẫn chừa → tên, giá thẳng hàng trong một hàng lưới).
// Ghi ở MỘT chỗ: dungMenu.js (menu của cả App) gọi ghiKhoTuMenu ngay khi có dữ liệu (bản lưu lúc mở App, mỗi lần /menu về), TRƯỚC khi màn vẽ — không phụ thuộc
// Trang chủ / Menu đã vẽ chưa (mở thẳng /tracnghiem — KH-SUA-NHO-4), không nhảy một nhịp ở lần vẽ đầu.
const khoNhuCauDs = taoKho(null);
const khoCoNhan = taoKho(false);

/** Ở màn có menu (Trang chủ, Menu): danh sách nhu cầu của menu để vẽ / lọc (chỉ đọc — kho do ghiKhoTuMenu ghi). */
export function dungNhuCauTuMenu(dl) {
  return useMemo(() => layNhuCauDs(dl), [dl]);
}

/** Ghi kho thẻ món từ dữ liệu /menu (`dl` — { data[], nhu_cau_ds? } | null). Không đổi thì không báo (thẻ không vẽ lại). */
export function ghiKhoTuMenu(dl) {
  const ds = layNhuCauDs(dl);
  if (JSON.stringify(khoNhuCauDs.lay()) !== JSON.stringify(ds)) khoNhuCauDs.dat(ds);
  const co = mang(dl && dl.data).some((m) => nhanMon(m).length > 0);
  if (khoCoNhan.lay() !== co) khoCoNhan.dat(co);
}
/** Kho đang giữ (hàm thuần cho bài thử / chỗ không phải màn). */
export const layCoNhanMenu = () => khoCoNhan.lay() === true;
export const layNhuCauMenu = () => khoNhuCauDs.lay();
/** Thẻ món: menu có nhãn không (để chừa dòng chip). */
export function dungCoNhanMenu() {
  return useSyncExternalStore(khoCoNhan.dangKy, khoCoNhan.lay, khoCoNhan.lay) === true;
}

/** Danh sách nhu cầu cho thẻ món / Trang món: của chính món (`nhuCauDs`, monChoTrang) nếu có, không thì của kho. */
export function dungNhuCauDs(mon) {
  const kho = useSyncExternalStore(khoNhuCauDs.dangKy, khoNhuCauDs.lay, khoNhuCauDs.lay); // getServerSnapshot: bài dựng chuỗi (SSR) không có kho → rỗng
  return (mon && mon.nhuCauDs) || kho || [];
}

/** Khoá thể chất App (bh…db) của món từ `the_chat[]` POS. */
export const theChatMon = (mon) => doiMa(mon && mon.the_chat, THE_CHAT_POS);

/** Link YouTube của món — MỘT chỗ đọc (Trang món, nút ▶ trên thẻ món). Từ v42 (THONG-TIN-MON-1) POS trả `youtube` trong /menu (trước: dòng /admin mon.chiTiet). */
export function linkVideoMon(mon) {
  return chuMon(mon, 'youtube');
}

/** Món theo danh sách mã chủ quán chọn ở /admin (vd "Món quán giới thiệu" goiY.mon), đúng thứ tự, bỏ mã không có trên menu. */
export function dsBanChay(dsMa, menu) {
  return mang(dsMa).map((x) => mang(menu).find((m) => x && m.ma === x.ma)).filter(Boolean);
}

export const UU_DAI_TOI_DA = 5; // demo dealList().slice(0, 5)
const UU_DAI_TRAN = 20;
/** Số món của "Ưu đãi nhiều nhất" (chủ quán gõ ở /admin, mục home.uuDai.so): số nguyên 1–20; gõ sai / trống → 5. */
export function soMonUuDai(chu) {
  const t = String(chu ?? '').trim();
  const n = /^\d{1,2}$/.test(t) ? Number(t) : NaN;
  return n >= 1 && n <= UU_DAI_TRAN ? n : UU_DAI_TOI_DA;
}

/**
 * "Ưu đãi nhiều nhất": món còn bán có giá hạng (POS `gia_hang[]`, hạng có trong /hang) THẤP HƠN giá thường; sắp theo tiền tiết kiệm (giá thường − giá hạng).
 * `hangToi` = hạng của khách đang đăng nhập (chủ quán 11.12: tính theo ĐÚNG hạng đó — kể cả hạng quán đã tắt khỏi /hang mà thẻ khách còn hạn, như bacThang);
 * không có (chưa đăng nhập / chưa có hạng) → giá hạng thấp nhất như trước. App chỉ sắp — mọi số là số POS. `boMa` = mã món đang Giờ vàng (luật D5: món đang Giờ vàng không có giá hạng — hợp đồng v5) → bỏ.
 * → [{ mon, gia, giaUuDai, hang, tiet }].
 */
export function uuDaiNhieuNhat(menu, dsHang, boMa = new Set(), toiDa = UU_DAI_TOI_DA, hangToi = null) {
  const hang = new Map(mang(dsHang).filter((h) => h).map((h) => [h.id, h.ten]));
  const chiHang = hangToi && hangToi.id != null ? hangToi.id : null;
  if (chiHang !== null && !hang.has(chiHang)) hang.set(chiHang, hangToi.ten);
  return mang(menu).filter((m) => m && m.con_hang !== false && !boMa.has(m.ma) && Number.isFinite(m.gia) && m.gia > 0).map((m) => {
    const re = mang(m.gia_hang).filter((d) => d && hang.has(d.hang_id) && (chiHang === null || d.hang_id === chiHang) && typeof d.gia === 'number' && Number.isFinite(d.gia) && d.gia >= 0 && d.gia < m.gia)
      .reduce((a, d) => (!a || d.gia < a.gia ? d : a), null);
    return re && { mon: m, gia: m.gia, giaUuDai: re.gia, hang: hang.get(re.hang_id), tiet: m.gia - re.gia };
  }).filter(Boolean).sort((a, b) => b.tiet - a.tiet).slice(0, toiDa);
}

// Nhãn món của POS (hợp đồng v52 — "Ghi chú v52", NHAN-MON-1): mọi món `nhan[] { ma, ten, mau, mau_chu }`, POS đã lọc nhãn ẩn + xếp + cắt ≤ 2 → App vẽ nguyên.
// `ma` CỐ ĐỊNH của 4 nhãn gieo sẵn (App xếp tab Trang chủ / nhóm Menu Highlands theo đó); nhãn chủ quán tự thêm `ma: null` → chỉ hiện chip, không tạo tab.
// MỘT nguồn: POS (chủ quán 11.12 — bỏ danh sách "Bán chạy" ở /admin; POS chưa có nhãn → tab / nhóm ẩn). Không suy nhãn từ tên, không vẽ "Mới" từ trường `moi`.
export const NHAN_CO_DINH = ['ban_chay', 'moi', 'hot', 'dac_biet'];
const MAU = /^#[0-9a-f]{6}$/i;
/** Chip nhãn của món để vẽ: [{ ma, ten, mau, mauChu }] đúng thứ tự POS; nhãn thiếu tên bỏ; màu không đúng `#rrggbb` → '' (vẽ màu mặc định, không đoán). */
export const nhanMon = (mon) => mang(mon && mon.nhan).filter((n) => n && typeof n.ten === 'string' && n.ten.trim())
  .map((n) => ({ ma: typeof n.ma === 'string' && n.ma ? n.ma : null, ten: n.ten.trim(), mau: MAU.test(n.mau || '') ? n.mau : '', mauChu: MAU.test(n.mau_chu || '') ? n.mau_chu : '' }));
/** Món mang nhãn mã `ma` (một trong NHAN_CO_DINH), giữ thứ tự menu POS. Chỉ theo `ma` POS — nhãn `ma: null` không vào nhóm nào. */
export const monTheoNhan = (menu, ma) => mang(menu).filter((m) => m && nhanMon(m).some((n) => n.ma === ma)); // cùng lọc với chip (nhãn thiếu tên bỏ — KH-SUA-NHO-4)

/** Bốn nhóm món nổi bật theo nhãn POS (Trang chủ + Menu Highlands): { ban, moi, hot, dacBiet } — nhóm không có món là mảng rỗng (màn ẩn tab / nhóm). */
export function monNoiBat(menu) {
  return { ban: monTheoNhan(menu, 'ban_chay'), moi: monTheoNhan(menu, 'moi'), hot: monTheoNhan(menu, 'hot'), dacBiet: monTheoNhan(menu, 'dac_biet') };
}

/**
 * Các phần gợi ý chung cho khách chưa được gợi ý theo thể (KH-TN-3): [{ ma, khoa, mon }] theo thứ tự Quán giới thiệu → Bán chạy nhất → Ưu đãi nhiều nhất.
 * `quan` = danh sách { ma } chủ quán chọn ở /admin; Bán chạy = nhãn POS "ban_chay" (monNoiBat — KH-NHAN-MON); `uuDai` = kết quả uuDaiNhieuNhat. Mã lạ bỏ; phần nào trống thì bỏ phần đó (cả ba trống → []).
 */
export function phanGoiYChung(menu, { quan, uuDai }) {
  return [
    ['quan', 'goiY.seg.quan', dsBanChay(quan, menu)],
    ['ban', 'home.seg.ban', monNoiBat(menu).ban], // cùng nguồn với tab Bán chạy ở Trang chủ (nhãn POS)
    ['uu', 'home.seg.uu', mang(uuDai).map((x) => x.mon)],
  ].filter((p) => p[2].length).map(([ma, khoa, mon]) => ({ ma, khoa, mon }));
}
