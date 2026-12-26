// Hộp tin 🔔 (KH-THONG-BAO; hợp đồng /api/kh v49 THONG-BAO-KM-1 bước 1–2 — thiet_ke/HOP_DONG_API_KH.md "Ghi chú v49").
// MỘT chỗ cho luật hộp tin: tải (chưa đăng nhập → /thong-bao/chung không token; đã đăng nhập → /thong-bao), đọc phần tử, 30 ngày / mới trước / hết hạn, "đã đọc" trên máy,
// đếm chưa đọc, báo "đã chạm" về POS (/cham — mỗi máy một lần / tin, tin đơn `d…` không gọi). Quán tắt công tắc → 404 → `tat` (App ẩn chuông, /thongbao về Trang chủ).
// Mở theo `mo`: src/moTin.js (thuần) + App.jsx (cần menu, Giờ vàng). Màn: src/pages/HopTin.jsx; chuông: NutChuong ở Trang chủ.
import { layHopTin, layHopTinChung, chamTin, docToken, docDoiPhien, KHOA_TOKEN } from './api.js';
import { KHOA_TIN_DA_DOC, KHOA_CHU } from './luuMay.js';
import { taoKho } from './kho.js';
import { mocTuChuoi } from './bayGio.js';
import { idTin, laTinRieng } from './moTin.js';
import { nenTang } from './thongBaoDay.js';

export const NGAY_GIU = 30; // hợp đồng: hộp tin 30 ngày
export const SO_TIN_TOI_DA = 50; // hợp đồng: tối đa 50 tin
export const SO_DA_DOC_TOI_DA = 200; // số id "đã đọc" giữ trên máy (cũ nhất bỏ trước)
export const GIAY_HOI_LAI = 60; // không hỏi lại POS trong ngần này giây (trừ khi đổi phiên / `ep`: nút Thử lại, chạm tin đẩy mở hộp tin trong App iPhone)
const NGAY_MS = 86400000;
export const NHOM = ['uu_dai', 'don_hang', 'tai_khoan', 'tin_quan']; // tai_khoan: tin đăng nhập bằng mã tại quầy (v73). Lạ → tin_quan
const chuoi = (x, toiDa) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, toiDa) : '');

/** Một phần tử `data[]` của POS → { id, nhom, tieuDe, noiDung, luc, hetHan, mo } | null (thiếu id / tiêu đề / giờ gửi → bỏ). */
export function docTin(t) {
  if (!t || typeof t !== 'object') return null;
  const id = idTin(t.id), tieuDe = chuoi(t.tieu_de, 80), luc = typeof t.luc === 'string' && Number.isFinite(mocTuChuoi(t.luc)) ? t.luc : '';
  if (!id || !tieuDe || !luc) return null;
  return {
    id, tieuDe, luc,
    nhom: NHOM.includes(t.nhom) ? t.nhom : 'tin_quan',
    noiDung: chuoi(t.noi_dung, 300),
    hetHan: typeof t.het_han === 'string' && Number.isFinite(mocTuChuoi(t.het_han)) ? t.het_han : '',
    mo: typeof t.mo === 'string' ? t.mo : '',
  };
}

/** Thân trả về của POS → danh sách tin trong 30 ngày tính tới `bay` (giờ POS), mới trước, ≤ 50, không trùng id. */
export function docDanhSach(dl, bay) {
  const nay = mocTuChuoi(bay);
  const ds = (dl && Array.isArray(dl.data) ? dl.data : []).map(docTin).filter(Boolean);
  const thay = new Set();
  return ds.filter((t) => {
    if (thay.has(t.id)) return false;
    thay.add(t.id);
    return !Number.isFinite(nay) || mocTuChuoi(t.luc) >= nay - NGAY_GIU * NGAY_MS;
  }).sort((a, b) => mocTuChuoi(b.luc) - mocTuChuoi(a.luc)).slice(0, SO_TIN_TOI_DA);
}

/** Tin đã hết hạn chưa (so giờ POS `bay`). Không có hạn / chưa biết giờ → chưa. */
export const daHetHan = (tin, bay) => !!tin.hetHan && Number.isFinite(mocTuChuoi(bay)) && mocTuChuoi(tin.hetHan) <= mocTuChuoi(bay);

// ── "Đã đọc" trên máy (khoá kh_tin_da_doc — luật xoá ở luuMay.js): mảng id, mới nhất cuối. Đọc = khách chạm tin (hộp tin hoặc màn khoá). ──
export function docDaDoc() {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA_TIN_DA_DOC));
    return new Set(Array.isArray(v) ? v.map(idTin).filter(Boolean) : []);
  } catch { return new Set(); }
}
/** Ghi `id` đã đọc. Trả true nếu đây là lần ĐẦU trên máy (để báo /cham một lần). Kho chặn → vẫn true lần này (không nhớ được). */
export function ghiDaDoc(id) {
  const ma = idTin(id);
  if (!ma) return false;
  const cu = [...docDaDoc()];
  if (cu.includes(ma)) return false;
  try { localStorage.setItem(KHOA_TIN_DA_DOC, JSON.stringify([...cu, ma].slice(-SO_DA_DOC_TOI_DA))); } catch { /* kho chặn: chỉ không nhớ */ }
  khoHopTin.dat({ ...khoHopTin.lay() }); // chấm "chưa đọc", số trên chuông vẽ lại
  return true;
}

/** Số tin chưa đọc còn hạn. */
export const soChuaDoc = (ds, daDoc, bay) => ds.filter((t) => !daDoc.has(t.id) && !daHetHan(t, bay)).length;
/** Chữ trên chuông: '' (không có) · '1'…'9' · '9+'. */
export const chuSoChuong = (n) => (n > 9 ? '9+' : n > 0 ? String(n) : '');

// ── Kho dùng chung chuông ↔ màn hộp tin (CHỈ trong bộ nhớ trang): { chu, trangThai: 'chua' | 'co' | 'tat', ds, luc (ms lần lấy), loi (lần hỏi gần nhất hỏng — giữ bản đang có) }.
// `chu` = PHIÊN của danh sách: 'dn:<đời phiên>' (đã đăng nhập — docDoiPhien() của api.js: TĂNG khi xoá phiên (Đăng xuất, "Để sau", 401) hoặc đặt phiên tạm (xác minh mã),
// KHÔNG tăng khi luuToken đổi token của CÙNG khách: tự gia hạn, đổi mật khẩu) hoặc '' (khách vãng lai). Hộp tin của khách có tin đơn (mã đơn) → danh sách CHỈ được hiện khi
// `chu` = phiên đang có (laCuaPhien) — khách B đăng nhập ngay sau khách A trên cùng máy không bao giờ thấy tin của A (soát vòng 1); gia hạn không làm mất chuông (soát vòng 2).
// App.jsx gọi quenHopTin ở MỌI đường thoát phiên (donPhien: Đăng xuất, "Để sau", hết phiên 401).
const DAU = { chu: '', trangThai: 'chua', ds: [], luc: 0, loi: false };
export const khoHopTin = taoKho(DAU);
let dangHoi = null, hoiCho = null, doiKho = 0; // doiKho tăng mỗi lần quên: lời hỏi gửi TRƯỚC lần quên về muộn → bỏ (kể cả khi `chu` trùng chuỗi cũ)
/** Phiên hiện tại của hộp tin: 'dn:<đời phiên>' khi đã đăng nhập (có token), '' khi chưa / đã đăng nhập mà mất token. */
export const phienHopTin = (dangNhap) => (dangNhap ? (docToken() ? `dn:${docDoiPhien()}` : '') : '');
/** Kho `k` có phải của phiên đang có không (chuông, màn hộp tin chỉ vẽ khi true). Đã đăng nhập mà không đọc được token → false. */
export const laCuaPhien = (k, dangNhap) => !!k && k.chu === phienHopTin(dangNhap) && (!dangNhap || !!k.chu);

/**
 * Hỏi POS (ngầm). `dangNhap` chọn cửa; `bay` = giờ POS; `ep` = bỏ mốc GIAY_HOI_LAI. Đổi phiên (chu khác) → bỏ danh sách của phiên trước NGAY, hỏi lại.
 * Lời hỏi của phiên cũ về muộn → bỏ. 404 → 'tat' (quán tắt công tắc; không hỏi lại trong lần mở này với cùng phiên). Lỗi khác (mạng, 429, 5xx) → giữ bản đang có.
 */
export function taiHopTin(dangNhap, bay, ep = false, nay = Date.now()) {
  const chu = phienHopTin(dangNhap);
  if (dangNhap && !chu) return Promise.resolve(khoHopTin.lay());
  const k = khoHopTin.lay();
  if (k.chu !== chu) { dangHoi = null; khoHopTin.dat({ ...DAU, chu }); }
  else if (k.trangThai === 'tat' || (!ep && k.luc && nay - k.luc < GIAY_HOI_LAI * 1000)) return Promise.resolve(k);
  if (dangHoi && hoiCho === chu) return dangHoi;
  hoiCho = chu;
  const doi = doiKho;
  const p = (dangNhap ? layHopTin() : layHopTinChung()).then(
    (dl) => ({ trangThai: 'co', ds: docDanhSach(dl, bay), luc: nay, loi: false }),
    (e) => (e && e.status === 404 ? { trangThai: 'tat', ds: [], luc: nay, loi: false } : { loi: true }),
  ).then((moi) => {
    if (dangHoi === p) dangHoi = null;
    if (moi && doi === doiKho && khoHopTin.lay().chu === chu) khoHopTin.dat({ ...khoHopTin.lay(), ...moi });
    return khoHopTin.lay();
  });
  dangHoi = p;
  return p;
}
/** Thoát phiên (App.jsx donPhien — Đăng xuất, "Để sau", hết phiên 401): quên danh sách + lời hỏi đang chờ. */
export const quenHopTin = () => { dangHoi = null; hoiCho = null; doiKho++; khoHopTin.dat({ ...DAU }); };

/**
 * Tab / cửa sổ KHÁC cùng trình duyệt đổi kho (sự kiện `storage` — chỉ đến từ tab khác; KH-SUA-NHO-4): đọc tin (`kh_tin_da_doc`) → vẽ lại số trên chuông;
 * đổi khách / đăng xuất (`kh_chu` đổi hoặc mất, `kh_token` mất, kho bị xoá hết) → quên danh sách NGAY (tab này không còn hiện tin của khách trước; lần hỏi sau theo phiên đang có).
 * Token đổi mà `kh_chu` giữ nguyên (gia hạn, đổi mật khẩu của CÙNG khách) → giữ.
 */
export function ngheTabKhac(e) {
  const khoa = e ? e.key : null;
  if (khoa === KHOA_TIN_DA_DOC) khoHopTin.dat({ ...khoHopTin.lay() });
  else if (khoa === null || khoa === KHOA_CHU || (khoa === KHOA_TOKEN && !e.newValue)) quenHopTin();
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('storage', ngheTabKhac);

/**
 * Khách chạm một tin (`tu`: 'hop' hộp tin | 'day' tin đẩy ở màn khoá): ghi "đã đọc"; lần ĐẦU trên máy và không phải tin riêng của khách (`d…` đơn, `q…` đăng nhập tại quầy) → POST /cham { nen_tang, tu }
 * (không token, không danh tính). Lỗi (404 tin cũ, 429, mạng) → bỏ qua, không thử lại, không báo khách.
 */
export function chamMotTin(id, tu) {
  const ma = idTin(id);
  if (!ma || !ghiDaDoc(ma) || laTinRieng(ma) || (tu !== 'hop' && tu !== 'day')) return false;
  chamTin(ma, { nen_tang: nenTang(), tu }).catch(() => {});
  return true;
}
