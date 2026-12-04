// Đổi điểm lấy quà (hợp đồng v31 DOI-DIEM-1, KH-DOI-2): hàm thuần đọc GET /qua, trả lời POST /qua/:id/doi, GET /qua-da-doi.
// Không đụng DOM / mạng (bài thử cong_cu/thu_KHDOI2.js nạp thẳng). App KHÔNG tính điểm: đủ điểm = `du_diem` POS, điểm còn lại = `diem_con` POS.
// Thứ tự = thứ tự POS trả (kho: rẻ trước; quà đã đổi: mới trước) — không xếp lại. Trường lạ bỏ qua; thiếu trường bắt buộc → bỏ cả dòng (không số bịa).

const soNguyen = (n) => Number.isInteger(n);
const chuoi = (s) => (typeof s === 'string' ? s.trim() : '');
const maSo = (id) => (soNguyen(id) && id > 0) || (typeof id === 'string' && id.trim() !== ''); // `id` POS: số hoặc chuỗi (hợp đồng chưa ghi kiểu)
const LOAI = ['voucher', 'hien_vat'];
const TRANG_THAI = ['cho_nhan', 'da_nhan', 'chua_dung', 'da_dung', 'hoan_diem'];

/**
 * GET /qua → { diem (điểm POS | null), ds: [{ id, ten, loai, diem, moTa, con, nut }] }.
 * nut: 'thieu' (du_diem không phải true — POS nói chưa đủ, hoặc không nói; App KHÔNG tự so điểm) › 'quay' (quà hiện vật / doi_o "quay" — chỉ đổi ở quầy) › 'doi'.
 */
export function docKhoQua(dl) {
  const ds = dl && Array.isArray(dl.data) ? dl.data : [];
  return {
    diem: dl && soNguyen(dl.diem) ? dl.diem : null,
    ds: ds.filter((q) => q && maSo(q.id) && chuoi(q.ten) && LOAI.includes(q.loai) && soNguyen(q.diem) && q.diem > 0).map((q) => ({
      id: q.id, ten: chuoi(q.ten), loai: q.loai, diem: q.diem, moTa: typeof q.mo_ta === 'string' ? q.mo_ta : '', con: soNguyen(q.con) ? q.con : null,
      nut: q.du_diem !== true ? 'thieu' : q.loai === 'hien_vat' || q.doi_o === 'quay' ? 'quay' : 'doi',
    })),
  };
}

/** Trả lời POST /qua/:id/doi → { ma, ten, hetHan, diemDaTru, diemCon }; thiếu / sai → null (guiDonAnToan coi là "chưa rõ" → gửi lại CÙNG ma_bam → POS DA_DOI_ROI). */
export function docKetQuaDoi(r) {
  const d = r && typeof r === 'object' ? r.data : null;
  if (!d || typeof d !== 'object' || !chuoi(d.ma) || !soNguyen(d.diem_con) || !soNguyen(d.diem_da_tru)) return null;
  return { ma: chuoi(d.ma), ten: chuoi(d.ten), hetHan: chuoi(d.het_han), diemDaTru: d.diem_da_tru, diemCon: d.diem_con };
}

/** GET /qua-da-doi → [{ id, ten, loai, diem, ma, hetHan, nhanLuc, trangThai }] (thứ tự POS). */
export function docQuaDaDoi(dl) {
  return (dl && Array.isArray(dl.data) ? dl.data : [])
    .filter((p) => p && typeof p === 'object' && chuoi(p.ma) && chuoi(p.ten) && LOAI.includes(p.loai) && TRANG_THAI.includes(p.trang_thai))
    .map((p) => ({ id: p.id, ten: chuoi(p.ten), loai: p.loai, diem: soNguyen(p.diem) ? p.diem : null, ma: chuoi(p.ma), hetHan: chuoi(p.het_han), nhanLuc: chuoi(p.nhan_luc), trangThai: p.trang_thai }));
}

/** Ngày của chuỗi giờ VN POS ("2026-11-28T23:59:59" / "2026-11-28") → "28/11/2026" (đọc chuỗi, không new Date). Không đọc được → "". */
export function ngayPos(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(chuoi(s));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

// App.jsx (NGOÀI Phạm vi KH-DOI-2) còn gọi lúc Đăng xuất. Từ KH-DOI-2 đổi quà không còn khoá "chưa rõ" cấp mô-đun (ma_bam sống trong hộp xác nhận — DoiQua.jsx):
// không có gì để xoá. Gỡ hàm này cùng dòng gọi ở App.jsx khi việc sau chạm App.jsx (Phát hiện KH-DOI-2).
export const xoaChoRo = () => {};
