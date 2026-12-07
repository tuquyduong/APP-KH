// Thông tin ngắn của món — đọc từ POS (`GET /menu`, hợp đồng v4 KH-SP-1: nhu_cau[], the_chat[], mo_ta, cong_dung, thanh_phan; ảnh v21 ở menuLoc.duongAnhMon).
// Nhóm A (CLAUDE.md §11): App chỉ đọc; thiếu / null / [] → ẩn mục (không chữ mẫu); mã lạ → bỏ qua (POS thêm mã mới thì App chưa biết, không báo lỗi).
// Phần chi tiết thêm (giới thiệu, link YouTube) nhập ở /admin (mục mon.chiTiet) — chiTietMon. Hàm thuần, bài thử cong_cu/thu_KHND2.js nạp thẳng.
import { useEffect, useMemo, useSyncExternalStore } from 'react';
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

/** Dòng chi tiết (mục danh sách mon.chiTiet ở /admin) của món theo MÃ POS — dòng đầu thắng; không có → null. */
export function chiTietMon(ds, ma) {
  return mang(ds).find((d) => d && typeof d.ma_mon === 'string' && d.ma_mon.trim() === ma) || null;
}
/** Link YouTube của món — MỘT chỗ đọc (Trang món, nút ▶ trên thẻ món). Hiện: dòng /admin mon.chiTiet; khi POS v42 (THONG-TIN-MON-1) gộp → đổi sang `mon.youtube` tại đây. */
export function linkVideoMon(mon, dsChiTiet) {
  const ct = mon ? chiTietMon(dsChiTiet, mon.ma) : null;
  return ct && typeof ct.youtube === 'string' ? ct.youtube.trim() : '';
}

/** Món "Bán chạy nhất": theo thứ tự mã chủ quán chọn ở /admin (home.banChay), bỏ mã không có trên menu. */
export function dsBanChay(dsMa, menu) {
  return mang(dsMa).map((x) => mang(menu).find((m) => x && m.ma === x.ma)).filter(Boolean);
}

export const UU_DAI_TOI_DA = 5; // demo dealList().slice(0, 5)

/**
 * "Ưu đãi nhiều nhất": món còn bán có giá hạng (POS `gia_hang[]`, hạng có trong /hang) THẤP HƠN giá thường; sắp theo tiền tiết kiệm (giá thường − giá hạng thấp nhất).
 * App chỉ sắp — mọi số là số POS. `boMa` = mã món đang Giờ vàng (luật D5: món đang Giờ vàng không có giá hạng — hợp đồng v5) → bỏ. → [{ mon, gia, giaUuDai, hang, tiet }].
 */
export function uuDaiNhieuNhat(menu, dsHang, boMa = new Set(), toiDa = UU_DAI_TOI_DA) {
  const hang = new Map(mang(dsHang).filter((h) => h).map((h) => [h.id, h.ten]));
  return mang(menu).filter((m) => m && m.con_hang !== false && !boMa.has(m.ma) && Number.isFinite(m.gia) && m.gia > 0).map((m) => {
    const re = mang(m.gia_hang).filter((d) => d && hang.has(d.hang_id) && typeof d.gia === 'number' && Number.isFinite(d.gia) && d.gia >= 0 && d.gia < m.gia)
      .reduce((a, d) => (!a || d.gia < a.gia ? d : a), null);
    return re && { mon: m, gia: m.gia, giaUuDai: re.gia, hang: hang.get(re.hang_id), tiet: m.gia - re.gia };
  }).filter(Boolean).sort((a, b) => b.tiet - a.tiet).slice(0, toiDa);
}

/**
 * Các phần gợi ý chung cho khách chưa được gợi ý theo thể (KH-TN-3): [{ ma, khoa, mon }] theo thứ tự Quán giới thiệu → Bán chạy nhất → Ưu đãi nhiều nhất.
 * `quan` / `banChay` = danh sách { ma } chủ quán chọn ở /admin; `uuDai` = kết quả uuDaiNhieuNhat. Mã lạ bỏ; phần nào trống thì bỏ phần đó (cả ba trống → []).
 */
export function phanGoiYChung(menu, { quan, banChay, uuDai }) {
  return [
    ['quan', 'goiY.seg.quan', dsBanChay(quan, menu)],
    ['ban', 'home.seg.ban', dsBanChay(banChay, menu)],
    ['uu', 'home.seg.uu', mang(uuDai).map((x) => x.mon)],
  ].filter((p) => p[2].length).map(([ma, khoa, mon]) => ({ ma, khoa, mon }));
}
