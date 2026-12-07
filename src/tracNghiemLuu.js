// Kết quả trắc nghiệm lưu TRÊN MÁY khách (localStorage, khoá `kh_tracnghiem`) — không gửi đi đâu (chủ quán chốt 27.10).
// Chỉ lưu bản rút gọn: giới tính, ngày giờ VN, điểm 9 nhóm, nhóm chính / phụ, kèm câu trả lời "chịu lạnh / nóng"
// (cần để mở lại ĐÚNG kết quả: nhóm bị loại vì nóng / lạnh), và câu trả lời "kết quả phù hợp bao nhiêu %" (`phuHop`, KH-TN-1).
// Bản cũ (trước 05.12) còn trường về tình trạng đặc biệt (đã bỏ theo chủ quán): đọc bỏ qua, lần ghi sau tự mất.
// KHÔNG lưu từng câu trả lời. Kho tiêm vào để thử (như menuLuu.js).
export const KHOA_TRAC_NGHIEM = 'kh_tracnghiem';
const KHOA = KHOA_TRAC_NGHIEM;
const kho = () => localStorage;

const GIOI_TINH = ['nam', 'nu'];
const KHI_HAU = ['lanh', 'nong', 'deu'];
/** "Kết quả phù hợp với bạn bao nhiêu %?" (KH-TN-1, chủ quán 03.12): chỉ hai giá trị; thiếu / lạ = chưa trả lời. Nằm TRÊN MÁY cùng bản kết quả, không gửi đi đâu. */
export const PHU_HOP = ['tren80', 'duoi80'];
const hopLe = (x) => (PHU_HOP.includes(x) ? x : null);
/** Có hiện "Gợi ý theo thể chất" không — MỘT chỗ quyết định: chỉ khi khách đã chọn "Trên 80%" (chưa trả lời = chưa hiện). */
export const hienGoiYTheChat = (phuHop) => phuHop === 'tren80';
/** Khối "Gợi ý hôm nay" ở Trang chủ (KH-TN-3): 'the' (theo thể, món = goiYMon) chỉ khi khách ĐÃ ĐĂNG NHẬP và kết quả `klLuu` mang phuHop Trên 80%; mọi trường hợp khác 'quan' (danh sách quán giới thiệu). Kết quả chỉ đọc khi đã đăng nhập (§8). */
export const kieuGoiYHomNay = (dangNhap, klLuu) => (dangNhap && klLuu && hienGoiYTheChat(klLuu.phuHop) ? 'the' : 'quan');
const MAU_NGAY = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}$/;

/** Kết luận (tracNghiem.ketLuan) + giờ VN → bản lưu. */
export const rutGon = (kl, ngay, phuHop) => ({
  gioiTinh: kl.gioiTinh, ngay, diem: kl.t, khiHau: kl.khiHau, chinh: kl.picks[0], phu: kl.picks[1] || null, phuHop,
});

/** Lưu; kho bị chặn (cửa sổ riêng tư…) thì trả false — kết quả vẫn xem được trong phiên. */
export function ghiKetQua(ban, k = kho) {
  try {
    const { phuHop, ...con } = ban; // phuHop lạ → không ghi trường (coi như chưa trả lời)
    (typeof k === 'function' ? k() : k).setItem(KHOA, JSON.stringify(hopLe(phuHop) ? { ...con, phuHop } : con));
    return true;
  } catch { return false; }
}

/** Đọc bản đã lưu; không có / hỏng / sai dạng → null. Chỉ nhận đúng các trường trên (trường lạ của bản cũ bị bỏ qua). */
export function docKetQua(DL, k = kho) {
  try {
    const o = JSON.parse((typeof k === 'function' ? k() : k).getItem(KHOA));
    if (!o || !GIOI_TINH.includes(o.gioiTinh) || !KHI_HAU.includes(o.khiHau) || typeof o.ngay !== 'string' || !MAU_NGAY.test(o.ngay)) return null;
    if (!o.diem || !Object.keys(DL.groups).every((g) => Number.isFinite(o.diem[g]) && o.diem[g] >= 0 && o.diem[g] <= 100)) return null;
    const diem = {};
    Object.keys(DL.groups).forEach((g) => { diem[g] = o.diem[g]; });
    return { gioiTinh: o.gioiTinh, ngay: o.ngay, diem, khiHau: o.khiHau, phuHop: hopLe(o.phuHop) }; // nhóm chính / phụ tính lại từ điểm (một nguồn)
  } catch { return null; }
}

/** Xoá sạch khoá. */
export function xoaKetQua(k = kho) {
  try { (typeof k === 'function' ? k() : k).removeItem(KHOA); } catch { /* không có gì để xoá */ }
}
