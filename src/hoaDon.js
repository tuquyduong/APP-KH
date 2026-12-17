// Đọc tờ hoá đơn giao khách do POS dựng sẵn (`don.hoa_don[]`, hợp đồng v7). Hàm thuần: KHÔNG tính tiền, KHÔNG sắp lại, KHÔNG bỏ dòng (trừ `ghi_no`: App không bao giờ hiện nợ).
const NHOM = {
  dau: ['ten_quan', 'dia_chi', 'so_bill', 'nhan', 'gio', 'khach'],
  canh_bao: ['canh_bao'],
  mon: ['mon', 'the'], // the (v13): dòng thẻ hội viên — cùng trai / phai như dòng món
  tien: ['gia_goc', 'uu_dai_dot', 'giam_hang', 'giam_flash', 'giam_ma', 'voucher', 'phi_giao', 'ma_ahamove', 'giam_ship', 'tong', 'lam_tron', 'phai_tra'], // ma_ahamove (GIAO-MA-1): mã của quán giảm phí giao — POS dựng tên + số âm; uu_dai_dot (v54): đợt giảm giá; voucher, giam_ship (v15)
  tieu_de: ['tieu_de'],
  tra: ['tu_tk', 'tu_tk_me', 'ck', 'tm', 'ma_gd', 'ghi_no', 'dua_tra', 'tien_le_vi', 'so_du_vi', 'tien_thua'], // v59 (LAM-TRON-1a): lam_tron / phai_tra ở nhóm tiền; tiền lẻ vào ví / số dư / tiền thừa ở nhóm trả
  diem: ['diem_truoc', 'diem_doi', 'diem_cong', 'diem_co'],
  chan: ['chan'],
};

const chu = (v) => (typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '');

/** Nhóm hiển thị của một `loai` — chỉ để chọn kiểu vẽ; loại lạ → 'la'. */
export function nhomHoaDon(loai) {
  return Object.keys(NHOM).find((n) => NHOM[n].includes(loai)) || 'la';
}

/** Dòng GIẢM của tờ hoá đơn (vẽ màu giảm): `giam_*` (hạng, Giờ vàng, mã, ship…), `voucher` (v15), `ma_ahamove`, `uu_dai_dot` (v54 — "Ưu đãi <đợt>"). Chữ / số vẫn NGUYÊN POS. */
export const laDongGiam = (loai) => typeof loai === 'string' && (loai.startsWith('giam_') || loai === 'ma_ahamove' || loai === 'uu_dai_dot' || loai === 'voucher');

/** Số đơn HIỆN cho khách (v11): `so_hd` của POS (`APP0016`, `HD0016`, `012`); chưa có → mã App `#<ma>` như trước. `ma` vẫn là mã để gọi API. */
export function soDon(soHd, ma) {
  const so = chu(soHd).trim();
  return so || `#${chu(ma)}`;
}

/** Câu tiền về muộn (v11): POS đã cộng tiền vào ví và gửi câu — App hiện NGUYÊN câu, không tự ghép; thiếu một trong hai → ''. */
export function cauTienVe(don) {
  const tien = don && don.tien_ve_da_cong_vi;
  return typeof tien === 'number' && tien > 0 ? chu(don.thong_bao_tien_ve).trim() : '';
}

/** Số tiền POS đã hoàn vào ví khi QUÁN huỷ đơn (v14, `hoan_vao_tai_khoan`): số nguyên ≥ 0 → giữ; thiếu / null / sai kiểu / âm / lẻ → null. App KHÔNG tự tính số này. */
export const soHoan = (don) => { const v = don && don.hoan_vao_tai_khoan; return Number.isInteger(v) && v >= 0 ? v : null; };

const CACH_HOAN = ['tien_mat', 'chuyen_khoan'];
/**
 * Khoản quán hoàn NGOÀI tài khoản (HOAN-TIEN-2, KH-HOAN-NGOAI — tên trường POS chốt 17.12): `don.hoan_ngoai` = mảng `{ so_tien, cach, luc }` ở cấp đơn (GET /don, GET /don/:ma).
 * Chỉ giữ khoản hợp lệ: `so_tien` số nguyên > 0, `cach` tien_mat | chuyen_khoan; thiếu mảng / sai kiểu → [] (POS chưa có trường → App không hiện gì). Khoản hoàn VÀO tài khoản: dòng ví `hoan_don`, không ở đây.
 */
export function hoanNgoai(don) {
  const ds = don && Array.isArray(don.hoan_ngoai) ? don.hoan_ngoai : [];
  return ds.filter((k) => k && Number.isInteger(k.so_tien) && k.so_tien > 0 && CACH_HOAN.includes(k.cach)).map((k) => ({ soTien: k.so_tien, cach: k.cach, luc: chu(k.luc) }));
}

/** Nhãn lý do quán huỷ (v14, `ly_do_huy`): chuỗi đã cắt khoảng trắng; rỗng / thiếu / không phải chuỗi → null. Hiện NGUYÊN chữ POS, App không suy ra. */
export const lyDoHuy = (don) => { const v = don && typeof don.ly_do_huy === 'string' ? don.ly_do_huy.trim() : ''; return v || null; };

/** `don` (trả về của GET /don/:ma) → các dòng `{ loai, trai, phai, dam, gach, ghiChu }` theo đúng thứ tự POS; không có tờ → []. App KHÔNG BAO GIỜ hiện `ghi_no` → bỏ ở đây (hết dòng = coi như không có tờ). */
export function docHoaDon(don) {
  const ds = don && Array.isArray(don.hoa_don) ? don.hoa_don : [];
  return ds
    .filter((d) => d && typeof d === 'object' && !Array.isArray(d) && d.loai !== 'ghi_no')
    .map((d) => ({ loai: chu(d.loai), trai: chu(d.trai), phai: chu(d.phai), dam: d.dam === true, gach: chu(d.gach), ghiChu: chu(d.ghi_chu) }));
}
