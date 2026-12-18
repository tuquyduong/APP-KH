// Mã nhận điểm / mã bill (hàm thuần, không đụng DOM — bài thử nạp thẳng). Hợp đồng: chỉ [A-Z0-9], tối đa 32.

const DANG_MA = /^[A-Z0-9]{1,32}$/;

/** Cắt khoảng trắng đầu / cuối, đổi CHỮ HOA; sai dạng → '' (bỏ qua). */
export function chuanHoaMa(chuoi) {
  const ma = String(chuoi ?? '').trim().toUpperCase();
  return DANG_MA.test(ma) ? ma : '';
}

/** Đọc mã từ phần `?…` của địa chỉ (vd "?ma=ab12cd&utm=x"). Không có / sai dạng → ''. */
export function docMaTuDiaChi(search) {
  return chuanHoaMa(new URLSearchParams(String(search || '')).get('ma'));
}

/** Phần `?…` sau khi bỏ tham số `ma` (giữ tham số khác) — để xoá mã khỏi thanh địa chỉ. */
export function boMaKhoiDiaChi(search) {
  const p = new URLSearchParams(String(search || ''));
  p.delete('ma');
  const s = p.toString();
  return s ? `?${s}` : '';
}

/** Ô nhập mã hoá đơn (KH-NHAP-MA): bỏ mọi ký tự không phải chữ / số (khoảng trắng, gạch, dấu khi dán), CHỮ HOA, tối đa 32 ký tự. */
export function maTho(chuoi) {
  return String(chuoi ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 32);
}

/** Hiện mã chia nhóm 4 ký tự như in trên hoá đơn: "48217730" → "4821 7730". */
export function nhomMa(chuoi) {
  return (maTho(chuoi).match(/.{1,4}/g) || []).join(' ');
}

/** Trả lời POST /nhap-ma-bill → { diem, heSo, lyDo, tienThua, soDu, tong, daNhan } — số sai kiểu / thiếu → null (0 với tiền thừa); App không tự tính. */
export const soNguyen = (v, toiThieu = 0) => (Number.isInteger(v) && v >= toiThieu ? v : null);
export function docKetQua(r) {
  const d = r && typeof r === 'object' ? r : {};
  const lyDo = d.ly_do_diem && typeof d.ly_do_diem.error === 'string' ? d.ly_do_diem.error.trim() : '';
  return { diem: soNguyen(d.diem, 1), heSo: Number.isFinite(d.he_so) && d.he_so > 1 ? d.he_so : null, lyDo: lyDo || null, tienThua: soNguyen(d.tien_thua, 1) || 0, soDu: soNguyen(d.so_du_vi), tong: soNguyen(d.tong_diem), daNhan: d.da_nhan_truoc === true };
}
