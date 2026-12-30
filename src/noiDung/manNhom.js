// Mỗi MÀN (tuyến trong DS_MAN của duongDan.js) dùng nhóm nào của danh mục nội dung — để "Chữ của màn này" ở /admin (Chế độ sửa) liệt kê ĐỦ mục của màn đang đứng,
// kể cả mục đang ẩn vì trống (vd số điện thoại Hỗ trợ) — KH-ADMIN-2, CLAUDE.md §11. Hàm thuần, bài thử cong_cu/thu_KHADMIN2.js nạp thẳng.
// Thêm nhóm `man` mới vào danh mục, hoặc tuyến mới vào DS_MAN → gắn MỘT dòng ở đây (bài thu_KHADMIN2 đỏ khi thiếu).
import { boDau } from '../menuLoc.js';

/** Nhóm hiện ở MỌI màn (thanh tab, thương hiệu, màn mở, tên tab, lời báo lỗi, lời chào…; 'Báo lỗi từ quầy' — KH-CHU-MA-1: câu lỗi đi qua mọi màn) — xếp CUỐI danh sách. */
export const NHOM_MOI_MAN = ['Màn rộng', 'Báo lỗi từ quầy', 'Khung chung']; // 'Màn rộng' (KH-UI-4): thanh trên ≥ 1024 px · 'Chân trang' chỉ ở Trang chủ (KH-CHAN-TRANG-2, chủ quán 11.12)

const KE_HOACH = ['Kế hoạch', 'Kế hoạch › Việc của ngày', 'Kế hoạch › Lặp lại, nhắc, hạn', 'Kế hoạch › Tiếng nhắc', 'Tài khoản › Chuông của bạn', 'Kế hoạch › Việc quá hạn', 'Kế hoạch › Ngày cần nhớ', 'Kế hoạch › Ngày lễ và tiết khí'];
const THE = ['Thẻ hội viên (khối thẻ dùng chung)'];

/** Tên tuyến (`trang` của DS_MAN) → các nhóm danh mục màn đó dùng. */
export const NHOM_THEO_TRANG = {
  trangchu: ['Trang chủ', 'Nhập mã hoá đơn', 'Hộp tin', 'Về Tứ Quý Đường & chính sách', 'Gợi ý món', 'Kế hoạch › Ngày lễ và tiết khí', 'Cài App', 'Bảng Quà chào mừng', 'Chân trang', 'Menu', 'Trang món'], // Chân trang web chỉ ở Trang chủ (KH-CHAN-TRANG-2) · 'Menu' + 'Trang món': chữ thẻ món MonO + lớp phủ video (menu.mon, video.theMon, video.datMon, video.gia — KH-DON-4)
  combo: ['Combo', 'Trang món', 'Menu'], // KH-COMBO-1
  menu: ['Menu', 'Combo', 'Trang chủ', 'Ví của tôi', 'Bảng chọn gói nạp', 'Trang món'], // 'Trang món': lớp phủ video của thẻ món MonO (KH-DON-4)
  mon: ['Trang món', 'Menu', 'Trang chủ'],
  giohang: ['Giỏ hàng', 'Combo', 'Thanh toán', 'Ưu đãi', 'Quà chào mừng ở đơn'],
  thanhtoan: ['Thanh toán', 'Combo', 'Giỏ hàng', 'Bảng PIN', 'Quà chào mừng ở đơn'],
  theodoi: ['Theo dõi đơn', 'Combo', 'Theo dõi đơn chỉ thẻ', 'Đã nạp (Theo dõi đơn chỉ nạp)', 'Đã mua thẻ quà (Theo dõi đơn chỉ thẻ quà)', 'Chào mừng hội viên', 'Bảng PIN', 'Quà chào mừng ở đơn', 'Thông báo đơn hàng'],
  uudai: ['Ưu đãi', 'Combo', 'Ví của tôi', 'Trang chủ', 'Menu', 'Hạng thành viên', ...THE, 'Bảng Quà chào mừng', 'Trang món', 'Nhập mã hoá đơn'], // KH-UUDAI-GON (+ Hạng thành viên cho BangLoaiThe tier.cmp.*): lưới thẻ món (MonO, tên món menu.mon) ở tab Ưu đãi · 'Trang món': lớp phủ video MonO (KH-DON-4)
  hang: ['Hạng thành viên', ...THE],
  thanhtoanthe: ['Thanh toán thẻ', 'Thanh toán', 'Bảng PIN'],
  vi: ['Ví của tôi', 'Nhập mã hoá đơn', 'Bảng chọn gói nạp', 'Bảng PIN sau nạp', 'Bảng Quà chào mừng', 'Nhập mã thẻ quà'],
  napvi: ['Thanh toán nạp', 'Thanh toán', 'Bảng PIN'],
  thequa: ['Thẻ quà tặng', 'Nhập mã thẻ quà'],
  thanhtoanqua: ['Thanh toán thẻ quà', 'Thanh toán'],
  nhanqua: ['Nhận thẻ quà', 'Nhập mã thẻ quà'],
  doiqua: ['Kho quà (Đổi quà bằng điểm)', 'Đã đổi quà'],
  quatoi: ['Quà của tôi', 'Kho quà (Đổi quà bằng điểm)'],
  phieuqua: ['Phiếu quà', 'Kho quà (Đổi quà bằng điểm)'],
  vetqd: ['Về Tứ Quý Đường & chính sách', 'Chân trang'], // KH-PHAP-LY-1: trang dùng chung chữ 4 nhóm (pl.*) với chân trang
  taikhoan: ['Tài khoản', 'Tài khoản › Chuông của bạn', 'Ưu đãi', 'Trang chủ', ...THE, 'Về Tứ Quý Đường & chính sách', 'Hỗ trợ', 'Cài App', 'App iPhone', 'App Android', 'Chính sách riêng tư', 'Xoá tài khoản', 'Thông báo đơn hàng', 'Nhập mã hoá đơn'], // KH-TB-WEB: dòng công tắc + chữ tin mặc định
  caiapp: ['Cài App'],
  thongbao: ['Hộp tin', 'Trang chủ'], // KH-THONG-BAO: màn hộp tin 🔔
  moibanbe: ['Mời bạn bè'],
  tai: ['Trang /tai (mã QR hoá đơn)', 'Cài App'],
  nhapma: ['Nhập mã hoá đơn', 'Ưu đãi'], // KH-NHAP-MA: màn nhập mã hoá đơn (lời lỗi POS dùng nm.loi của nhóm Ưu đãi)
  thongtin: ['Hồ sơ', 'Thanh toán'], // KH-GIAO-TK-1: nút lấy vị trí dùng chung chữ gh.gps / gh.viTri.* của Giao tận nơi
  matkhau: ['Mật khẩu & mã PIN', 'Đăng nhập', 'Face ID / vân tay'],
  chuong: ['Tài khoản › Chuông của bạn', 'Kế hoạch › Tiếng nhắc', 'App Android'], // KH-NHAC-3
  donhang: ['Đơn hàng'],
  don: ['Combo', 'Đơn hàng', 'Quà chào mừng ở đơn'],
  hotro: ['Hỗ trợ'],
  chinhsach: ['Chính sách riêng tư'], // KH-IOS-WEB-2
  dieukien: ['Điều kiện giao dịch chung'], // KH-DKGD
  xoatk: ['Xoá tài khoản'],
  xoatkcong: ['Xoá tài khoản'], // KH-ANDROID-3
  qr: ['Mã thành viên', 'App iPhone'], // KH-TB-IOS: nút Thêm vào Ví Apple
  dangnhap: ['Đăng nhập', 'Face ID / vân tay', 'Mật khẩu & mã PIN', 'Đồng ý chính sách'], // 'Đồng ý chính sách': ô ở bước đăng ký + màn hỏi khách cũ (KH-IOS-WEB-2)
  tracnghiem: ['Trắc nghiệm'],
  tracnghiemlam: ['Trắc nghiệm'],
  tracnghiemketqua: ['Trắc nghiệm', 'Gợi ý món'],
  kehoach: [...KE_HOACH, 'Kế hoạch › Tiện ích', 'App iPhone', 'App Android'],
  tienich: [...KE_HOACH, 'Kế hoạch › Tiện ích'],
};

/** Thứ tự nhóm cho "Chữ của màn này": nhóm của MÀN đang đứng trước, rồi nhóm của chỗ đang thấy (giữ hành vi cũ), nhóm "mọi màn" CUỐI. */
export function nhomCuaTrang(trang, nhomBut = []) {
  const rieng = NHOM_THEO_TRANG[trang] || [];
  const giua = nhomBut.filter((g) => !rieng.includes(g) && !NHOM_MOI_MAN.includes(g));
  return [...new Set([...rieng, ...giua, ...NHOM_MOI_MAN])];
}

/** Chữ để dò trong giá trị một mục (chữ, nút, danh sách…); ảnh / công tắc → rỗng. */
const chuCuaGiaTri = (v) => (typeof v === 'string' ? v : Array.isArray(v) ? v.map(chuCuaGiaTri).join(' ') : v && typeof v === 'object' ? Object.values(v).map(chuCuaGiaTri).join(' ') : '');

const TIM_TOI_THIEU = 2; // số ký tự tối thiểu ở ô Tìm chữ
/** Số dòng kết quả vẽ tối đa (nhiều hơn → báo "còn N mục nữa"). */
export const TIM_TOI_DA = 60;
/** Chuỗi gõ đủ dài để tìm chưa (ít hơn → hiện danh sách theo màn). */
export const hoiHopLe = (hoi) => boDau(hoi).trim().length >= TIM_TOI_THIEU;

/**
 * Tìm trong TOÀN BỘ danh mục `ds` theo tên mục, tên nhóm, khoá và chữ đang chạy (`giaTri(m)`, mục khoá không có giá trị) — không phân biệt dấu / hoa thường.
 * Chuỗi chưa đủ dài (hoiHopLe) → rỗng. Khoá trùng đúng xếp đầu.
 */
export function timChu(ds, hoi, giaTri = () => undefined) {
  if (!hoiHopLe(hoi)) return [];
  const k = boDau(hoi).trim();
  const ra = ds.filter((m) => boDau(`${m.ten} ${m.man} ${m.khoa} ${m.khoaBoi ? '' : chuCuaGiaTri(giaTri(m))}`).includes(k));
  return [...ra.filter((m) => boDau(m.khoa) === k), ...ra.filter((m) => boDau(m.khoa) !== k)];
}
