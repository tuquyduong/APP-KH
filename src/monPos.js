// Thông tin ngắn của món — đọc từ POS (`GET /menu`, hợp đồng v4 KH-SP-1: nhu_cau[], the_chat[], mo_ta, cong_dung, thanh_phan; ảnh v21 ở menuLoc.duongAnhMon).
// Nhóm A (CLAUDE.md §11): App chỉ đọc; thiếu / null / [] → ẩn mục (không chữ mẫu); mã lạ → bỏ qua (POS thêm mã mới thì App chưa biết, không báo lỗi).
// Giới thiệu dài (`gioi_thieu`) + link YouTube (`youtube`) cũng từ POS /menu (v42, KH-HD-42). Hàm thuần, bài thử cong_cu/thu_KHND2.js nạp thẳng.
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { taoKho } from './kho.js';
import { layNhuCauDs, boDau } from './menuLoc.js';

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

/** Nhãn "Mới" (hợp đồng v37 `moi`): chỉ khi đúng `true`. */
export const laMonMoi = (mon) => !!mon && mon.moi === true;

// Danh sách nhu cầu của menu đang giữ — Trang chủ / Menu ghi vào, thẻ món (MonO) và Trang món đọc (không phải truyền qua từng màn).
const khoNhuCauDs = taoKho(null);

/** Gọi ở màn có menu (Trang chủ, Menu): đọc `nhu_cau_ds` của menu, ghi vào kho cho thẻ món; trả danh sách. */
export function dungNhuCauTuMenu(dl) {
  const ds = useMemo(() => layNhuCauDs(dl), [dl]);
  useEffect(() => { khoNhuCauDs.dat(ds); }, [ds]);
  return ds;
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

/** Món "Bán chạy nhất": theo thứ tự mã chủ quán chọn ở /admin (home.banChay), bỏ mã không có trên menu. */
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

// Nhãn món cố định của POS (NHAN-MON-1 — CHƯA có trong HOP_DONG_API_KH; theo phiếu POS `nhan[] { ten, mau }` ≤ 2 / món, App nhờ thêm `ma` — thư 11.12b):
// khớp `ma` nếu POS gửi, không thì tên bỏ dấu. Khi POS chốt hợp đồng: chép vào HOP_DONG_API_KH + bài kiểm hợp đồng (việc KH-NHAN-MON).
export const NHAN_CO_DINH = ['ban_chay', 'moi', 'hot', 'dac_biet'];
const maNhan = (n) => (n && typeof n.ma === 'string' && n.ma ? n.ma : boDau(String((n && n.ten) || '')).trim().replace(/\s+/g, '_'));
/** POS đã gửi nhãn món (có trường `nhan` ở ít nhất một món) — từ đó Bán chạy / Món mới lấy theo nhãn POS (quyết định NHAN-MON-1 thay danh sách /admin 30.10). */
export const coNhanPos = (menu) => mang(menu).some((m) => m && Array.isArray(m.nhan));
/** Món mang nhãn `ma` (một trong NHAN_CO_DINH), giữ thứ tự menu POS. */
export const monTheoNhan = (menu, ma) => mang(menu).filter((m) => m && mang(m.nhan).some((n) => maNhan(n) === ma));

/**
 * Bốn nhóm món nổi bật theo nhãn (Trang chủ + Menu Highlands, chủ quán 11.12): { ban, moi, hot, dacBiet }. POS chưa gửi nhãn → Bán chạy = danh sách /admin
 * (`banChayAdmin` = [{ ma }]), Món mới = `moi` của /menu, Hot / Đặc biệt trống (ẩn).
 */
export function monNoiBat(menu, banChayAdmin) {
  if (coNhanPos(menu)) return { ban: monTheoNhan(menu, 'ban_chay'), moi: monTheoNhan(menu, 'moi'), hot: monTheoNhan(menu, 'hot'), dacBiet: monTheoNhan(menu, 'dac_biet') };
  return { ban: dsBanChay(banChayAdmin, menu), moi: mang(menu).filter(laMonMoi), hot: [], dacBiet: [] };
}

/**
 * Các phần gợi ý chung cho khách chưa được gợi ý theo thể (KH-TN-3): [{ ma, khoa, mon }] theo thứ tự Quán giới thiệu → Bán chạy nhất → Ưu đãi nhiều nhất.
 * `quan` / `banChay` = danh sách { ma } chủ quán chọn ở /admin (Bán chạy đi qua monNoiBat: POS có nhãn thì theo nhãn); `uuDai` = kết quả uuDaiNhieuNhat. Mã lạ bỏ; phần nào trống thì bỏ phần đó (cả ba trống → []).
 */
export function phanGoiYChung(menu, { quan, banChay, uuDai }) {
  return [
    ['quan', 'goiY.seg.quan', dsBanChay(quan, menu)],
    ['ban', 'home.seg.ban', monNoiBat(menu, banChay).ban], // cùng nguồn với tab Bán chạy ở Trang chủ (nhãn POS khi có — KH-MENU-HL-2)
    ['uu', 'home.seg.uu', mang(uuDai).map((x) => x.mon)],
  ].filter((p) => p[2].length).map(([ma, khoa, mon]) => ({ ma, khoa, mon }));
}
