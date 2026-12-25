// Giao tận nơi bằng Ahamove (KH-MUA-2, hợp đồng /api/kh v23) — hàm thuần: đọc cài đặt quán, báo phí, xác nhận địa chỉ, ghép ghi chú cho tài xế,
// người nhận, 3 địa chỉ đã giao (trên máy), bước giao. App KHÔNG tính phí: phí / km / hạn / địa chỉ Ahamove lấy NGUYÊN từ POS.
// Một cách khớp địa chỉ (chủ quán 30.11): khách gõ chữ → POST /giao/bao-phi → "Ahamove hiểu là …" → khách bấm "Đúng địa chỉ này" (gắn với ĐÚNG ma_bao_phi).
import { mocTuChuoi } from './bayGio.js';
import { nd } from './noiDung/nd.js';

const so = (n) => typeof n === 'number' && Number.isFinite(n);
const chu = (s) => (typeof s === 'string' ? s.trim() : '');

/** GET /giao/cai-dat → { mo, dangNhan, gioNhan, kmToiDa, chuKhongHoan }; thiếu / sai / mo khác true → mo false (ẩn "Giao tận nơi"). `goi_y` bỏ qua. */
export function docCaiDat(r) {
  const mo = !!r && r.mo === true;
  return { mo, dangNhan: mo && r.dang_nhan === true, gioNhan: mo ? chu(r.gio_nhan) : '', kmToiDa: mo && so(r.km_toi_da) && r.km_toi_da > 0 ? r.km_toi_da : null, chuKhongHoan: mo ? chu(r.chu_khong_hoan) : '' };
}

export const GHI_CHU_TOI_DA = 300; // hợp đồng v23: ghi_chu cho tài xế ≤ 300 ký tự
/** "Chi tiết: <số nhà, hẻm, tòa, tầng>; <ghi chú>" ≤ 300 — quá thì cắt phần ghi chú trước, giữ chi tiết. Rỗng → '' (không gửi trường). */
export function ghepGhiChu(chiTiet, ghiChu) {
  const ct = chu(chiTiet), gc = chu(ghiChu);
  const dau = ct ? nd('gh.gc.chiTiet', { ct }) : '';
  if (!dau || !gc) return (dau || gc).slice(0, GHI_CHU_TOI_DA);
  const con = GHI_CHU_TOI_DA - dau.length - 2;
  return con > 0 ? `${dau}; ${gc.slice(0, con)}` : dau.slice(0, GHI_CHU_TOI_DA);
}

/** Người nhận (kiểm trước khi báo giá; POS vẫn quyết): tên 1–100 sau cắt; SĐT bỏ khoảng trắng / chấm, 0 + 8–10 số → { ten, sdt, loi: '' | 'ten' | 'sdt' }. */
export function kiemNguoiNhan(ten, sdt) {
  const t = chu(ten), s = String(sdt || '').replace(/[\s.]/g, '');
  return { ten: t, sdt: s, loi: t.length < 1 || t.length > 100 ? 'ten' : /^0\d{8,10}$/.test(s) ? '' : 'sdt' };
}

/**
 * POST /giao/bao-phi → { ma, phi, km, hetHan, diaChi, diaChiAhamove, canXacNhan, giamMaAhamove }; thiếu mã / phí không phải số → null.
 * `giamMaAhamove` (bản hẹn POS GIAO-MA-1): số đồng > 0 mã Ahamove của quán sẽ giảm — CHỈ để hiện dòng nhỏ; App không trừ vào `phi`. null / 0 / âm / sai kiểu / thiếu → KHÔNG có khoá (như `ma` ở `docGiam`).
 */
export function docBaoPhi(r) {
  if (!r || !chu(r.ma_bao_phi) || !so(r.phi)) return null;
  return {
    ma: chu(r.ma_bao_phi), phi: r.phi, km: so(r.km) ? r.km : null, hetHan: chu(r.het_han), diaChi: chu(r.dia_chi), diaChiAhamove: chu(r.dia_chi_ahamove) || null, canXacNhan: r.can_xac_nhan === true,
    ...(so(r.giam_ma_ahamove) && r.giam_ma_ahamove > 0 ? { giamMaAhamove: r.giam_ma_ahamove } : {}),
  };
}
/** Báo phí còn hạn so với "bây giờ" (`bay` = giờ VN của POS, bayGio()). het_han đọc không được → coi còn hạn (POS vẫn chặn BAO_PHI_HET_HAN). */
export function conHan(bp, bay) {
  if (!bp) return false;
  const a = mocTuChuoi(bp.hetHan), b = mocTuChuoi(bay);
  return !Number.isFinite(a) || !Number.isFinite(b) || a > b;
}
/** Được báo giá / trả: báo phí còn hạn, và (can_xac_nhan) Ahamove nhận ra địa chỉ + khách đã bấm "Đúng" cho ĐÚNG mã này (`xacNhan` = ma_bao_phi đã xác nhận). */
export const duocTra = (bp, xacNhan, bay) => !!bp && conHan(bp, bay) && (!bp.canXacNhan || (!!bp.diaChiAhamove && xacNhan === bp.ma));

/** 3,2 → "3,2" (km kiểu Việt). */
export const dinhDangKm = (km) => (so(km) ? String(Math.round(km * 10) / 10).replace('.', ',') : '');
/** "2026-10-30T21:00:00" → "21:00"; không đọc được → ''. */
export const gioPhut = (s) => { const m = /[T ](\d{2}):(\d{2})/.exec(String(s || '')); return m ? `${m[1]}:${m[2]}` : ''; };

// 3 địa chỉ đã giao THÀNH CÔNG (chủ quán 5a): chỉ chữ địa chỉ + chi tiết (+ mã đơn để không ghi lại) — KHÔNG mã báo phí, KHÔNG SĐT. Xoá theo luuMay.js.
export const KHOA_DIA_CHI_GIAO = 'kh_dia_chi_giao';
const SO_DIA_CHI = 3;
const chuan = (s) => chu(s).normalize('NFC').toLowerCase().replace(/[\s,.;]+/g, ' ').trim();
const khoMay = () => localStorage;
const layKho = (k) => (typeof k === 'function' ? k() : k);
/** Danh sách [{ dia_chi, chi_tiet, ma }] mới nhất trước; kho chặn / hỏng → []. */
export function dsDiaChiDaGiao(k = khoMay) {
  try {
    const ds = JSON.parse(layKho(k).getItem(KHOA_DIA_CHI_GIAO));
    return Array.isArray(ds) ? ds.filter((x) => x && chu(x.dia_chi)).slice(0, SO_DIA_CHI) : [];
  } catch { return []; }
}
// Ghi chú cho shipper khách lưu ở Tài khoản › Giao hàng (KH-GIAO-TK-3, chủ quán 08.12 08:10) — CHỈ trên máy tới khi POS có sổ địa chỉ (SO-DIA-CHI-1, thư 08.12c);
// điền sẵn ô "Ghi chú cho shipper" khi đặt đơn giao. Lưu dạng chuỗi JSON. Xoá theo luuMay.js.
export const KHOA_GHI_CHU_GIAO = 'kh_ghi_chu_giao';
export const GHI_CHU_DIA_CHI_TOI_DA = 200; // sổ địa chỉ POS: dia_chi_ds[].ghi_chu ≤ 200 (thư POS 08.12c) — giới hạn ngay từ giờ để khi chuyển lên POS không bị cắt
/** Ghi chú đã lưu; chưa có / kho chặn / hỏng → ''. */
export function docGhiChuGiao(k = khoMay) {
  try { const v = JSON.parse(layKho(k).getItem(KHOA_GHI_CHU_GIAO)); return typeof v === 'string' ? v : ''; } catch { return ''; }
}
/** Lưu (rỗng = xoá); cắt ở GHI_CHU_DIA_CHI_TOI_DA. Kho chặn → false. */
export function luuGhiChuGiao(s, k = khoMay) {
  const t = chu(s).slice(0, GHI_CHU_DIA_CHI_TOI_DA);
  try { if (t) layKho(k).setItem(KHOA_GHI_CHU_GIAO, JSON.stringify(t)); else layKho(k).removeItem(KHOA_GHI_CHU_GIAO); return true; } catch { return false; }
}
/** Ghi một đơn đã giao: cùng mã đơn đã có → thôi; bỏ trùng theo chữ chuẩn hoá; tối đa 3. Kho chặn → false (không báo đã lưu). */
export function ghiDiaChiDaGiao({ diaChi, chiTiet, ma }, k = khoMay) {
  if (!chu(diaChi)) return false;
  const ds = dsDiaChiDaGiao(k);
  if (ma && ds.some((x) => x.ma === ma)) return true;
  const cu = ds.find((x) => chuan(x.dia_chi) === chuan(diaChi));
  // Chi tiết rỗng (trang đã tải lại — chi tiết chỉ ở bộ nhớ trang) → giữ chi tiết đã nhớ của cùng địa chỉ, không đè bằng rỗng.
  const moi = [{ dia_chi: chu(diaChi), chi_tiet: chu(chiTiet) || (cu && chu(cu.chi_tiet)) || '', ma: String(ma || '') }, ...ds.filter((x) => x !== cu)].slice(0, SO_DIA_CHI);
  try { layKho(k).setItem(KHOA_DIA_CHI_GIAO, JSON.stringify(moi)); return true; } catch { return false; }
}

// Bước giao (`giao.trang_thai`) → chỉ số trên 5 bước vẽ (Chờ thanh toán · Đã thanh toán · Pha chế · Đang giao · Đã giao) + khoá chữ dòng lớn của thẻ giao.
const BUOC_GIAO = { cho_tra: [0, false], cho_quan_nhan: [1, true], dang_pha: [2, false], tim_tai_xe: [3, false], co_tai_xe: [3, false], dang_giao: [3, false], da_giao: [4, true], giao_loi: [3, false], da_huy: [0, false] };
/** → { ma, k, hien, xong }; mã lạ → { ma, k: '', hien: -1, xong: false } (màn hiện nguyên mã, không vỡ). */
export function buocGiao(tt) {
  const b = Object.prototype.hasOwnProperty.call(BUOC_GIAO, tt) ? BUOC_GIAO[tt] : null;
  return b ? { ma: tt, k: `gh.td.${tt}`, hien: b[0], xong: b[1] } : { ma: chu(tt), k: '', hien: -1, xong: false };
}
export const GIAO_KET_THUC = ['da_giao', 'giao_loi', 'da_huy'];
export const ketThucGiao = (tt) => GIAO_KET_THUC.includes(tt);

/** Khối `giao` của /don, /don/:ma → null (đơn nhận tại quán) hoặc { trangThai, diaChi, phi, taiXe { ten, sdt, bienSo } | null, capNhatLuc, nguoiNhan?, sdtNhan? }.
 *  nguoiNhan / sdtNhan (v70): tên + SĐT người nhận POS đã che sẵn ("096****555") — hiện nguyên; null / thiếu → không có khoá. */
export function docGiao(g) {
  if (!g || typeof g !== 'object') return null;
  const tx = g.tai_xe && chu(g.tai_xe.ten) ? { ten: chu(g.tai_xe.ten), sdt: chu(g.tai_xe.sdt).replace(/[^\d+]/g, ''), bienSo: chu(g.tai_xe.bien_so) } : null;
  return { trangThai: chu(g.trang_thai), diaChi: chu(g.dia_chi), phi: so(g.phi) ? g.phi : null, taiXe: tx, capNhatLuc: chu(g.cap_nhat_luc), ...(chu(g.nguoi_nhan) ? { nguoiNhan: chu(g.nguoi_nhan) } : {}), ...(chu(g.sdt_nhan_che) ? { sdtNhan: chu(g.sdt_nhan_che) } : {}) };
}

// Lỗi POS (thư POS mục 2) → việc App làm thêm; lời hiện cho khách là nguyên `error` của POS (riêng AHAMOVE_KHOA_SAI: câu của App, KhoiGiao.nhanLoi — chủ quán chốt ở phiếu KH-GIAO-2).
const VIEC_LOI = {
  AHAMOVE_CHUA_CAI: 'quay', CHUA_CAI_DIEM_LAY: 'quay', QUA_KHOANG_CACH: 'quay', DIA_CHI_PHAI_CHON_GOI_Y: 'quay', GOI_Y_KHONG_CO: 'quay', AHAMOVE_KHOA_SAI: 'quay', // v28: khoá Ahamove của quán sai — khách bấm lại không được
  NGOAI_GIO_GIAO: 'caiDat', DIA_CHI_TRONG: 'diaChi', AHAMOVE_PHI_0: 'tinhLai', AHAMOVE_LOI: 'tinhLai', QUA_NHIEU_LAN: 'cho',
  BAO_PHI_KHONG_HOP_LE: 'boBaoPhi', BAO_PHI_HET_HAN: 'boBaoPhi', BAO_PHI_DA_DUNG: 'boBaoPhi', GIAO_THIEU_NGUOI_NHAN: 'nguoiNhan',
};
/** 'quay' (mời nhận tại quầy) · 'caiDat' (về bước chọn cách nhận) · 'diaChi' · 'tinhLai' · 'cho' · 'boBaoPhi' · 'nguoiNhan' · '' (không phải lỗi giao). */
export const viecLoiGiao = (code) => VIEC_LOI[code] || '';
