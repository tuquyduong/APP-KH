// Danh mục nội dung — màn NHẬP MÃ HOÁ ĐƠN (KH-NHAP-MA, khung chuẩn chủ quán 16.12): ô mã to chia nhóm, nút Nhận điểm, thẻ kết quả + lối vào ở Ví / Trang chủ.
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Tới được ở /admin: Đi tới màn → "Nhập mã hoá đơn"; ô "Tìm chữ" (gắn ở src/noiDung/manNhom.js, tuyến `nhapma`).
// Ảnh "mã nằm ở đâu trên hoá đơn" (KH-BILL-MAU, ảnh bill POS in 18.12; mã thật trên bill thay bằng mã mẫu 4821 7730): đổi ảnh ở /admin khi mẫu bill POS đổi.
// Lời LỖI của POS hiện nguyên (khoá nm.loi của nhóm Ưu đãi, chung với ô nhập mã cũ); lỗi mạng dùng câu riêng ở đây.

const M = 'Nhập mã hoá đơn';
const chu = (khoa, ten, macDinh, them = {}) => ({ khoa, man: M, ten, loai: 'chu', macDinh, ...them });
const hien = (khoa, ten) => ({ khoa, man: M, ten, loai: 'battat', macDinh: true });

export const NHAP_MA = [
  chu('tieuDe.nhapma', 'Tên màn trên tab trình duyệt', 'Nhập mã hoá đơn'),
  chu('nmb.tieuDe', 'Tiêu đề màn', 'Nhập mã hoá đơn'),
  chu('nmb.moTa', 'Câu giới thiệu dưới tiêu đề', 'Nhập mã in trên hoá đơn mua tại quầy để nhận điểm tích luỹ.'),
  chu('nmb.nhan', 'Nhãn trên ô nhập mã', 'Mã trên hoá đơn'),
  chu('nmb.goiY', 'Chữ mờ trong ô nhập mã', 'VD: 4821 7730'),
  chu('nmb.nut', 'Nút gửi mã', 'Nhận điểm', { toiDa: 24 }),
  chu('nmb.dangGui', 'Nút khi đang gửi', 'Đang gửi…', { toiDa: 24 }),
  chu('nmb.thuLai', 'Nút sau khi mất mạng', 'Thử lại', { toiDa: 24 }),
  chu('nmb.loiMang', 'Lời khi mất mạng / máy chủ không trả lời (mã vẫn giữ trong ô)', 'Chưa gửi được — kiểm tra mạng rồi bấm Thử lại.'),
  chu('nmb.ok.tieuDe', 'Thẻ kết quả: dòng đầu', 'Đã nhận mã'),
  chu('nmb.ok.diem', 'Thẻ kết quả: số điểm vừa cộng ({so} = số điểm POS trả)', '+{so} điểm', { bien: ['so'] }),
  chu('nmb.ok.chung', 'Thẻ kết quả khi POS không báo số điểm', 'Điểm của hoá đơn đã vào tài khoản của bạn.'),
  chu('nmb.ok.tong', 'Thẻ kết quả: tổng điểm hiện có ({so})', 'Điểm hiện có: {so}', { bien: ['so'] }),
  // KH-NHAP-MA-2 (LAM-TRON-1b): hệ số, tiền thừa, đã nhận trước, thử quá nhiều lần
  chu('nmb.ok.heSo', 'Thẻ kết quả: điểm được nhân ({he_so} = hệ số POS trả, chỉ hiện khi > 1)', 'Điểm ×{he_so}', { bien: ['he_so'] }),
  chu('nmb.ok.tienThua', 'Thẻ kết quả: tiền thừa của hoá đơn vào ví ({so} = số tiền)', '+{so} tiền thừa vào ví', { bien: ['so'] }),
  chu('nmb.ok.soDu', 'Thẻ kết quả: số dư ví sau khi nhận ({so})', 'Số dư ví: {so}', { bien: ['so'] }),
  chu('nmb.ok.daNhan', 'Thẻ kết quả khi mã này bạn ĐÃ nhận trước đó (POS trả lại kết quả cũ)', 'Mã này bạn đã nhận rồi'),
  chu('nmb.loiNhieuLan', 'Lời khi thử quá nhiều lần ({giay} = số giây POS bảo chờ)', 'Bạn thử nhiều lần quá — thử lại sau {giay} giây.', { bien: ['giay'] }),
  chu('nmb.ok.vi', 'Thẻ kết quả: nút mở Ví', 'Xem ví', { toiDa: 20 }),
  chu('nmb.ok.trangChu', 'Thẻ kết quả: nút về Trang chủ', 'Về trang chủ', { toiDa: 20 }),
  chu('nmb.ok.khac', 'Thẻ kết quả: nút nhập thêm mã khác', 'Nhập mã khác', { toiDa: 20 }),
  chu('nmb.vao', 'Lối vào (Ví, Trang chủ): tên hàng', 'Nhập mã hoá đơn'),
  chu('nmb.vao.phu', 'Lối vào (Ví, Trang chủ): dòng nhỏ dưới tên', 'Nhận điểm từ hoá đơn mua ở quầy'),
  hien('hien.home.nhapMa', 'Trang chủ: hàng "Nhập mã hoá đơn"'),
  hien('hien.vt.nhapMa', 'Ví: hàng "Nhập mã hoá đơn"'),
  chu('nmb.anhBill.t', 'Khối ảnh hoá đơn: dòng đầu', 'Mã nằm ở đâu?'),
  chu('nmb.anhBill.p', 'Khối ảnh hoá đơn: dòng nhỏ', 'Mã 8 số in trong ô khung đỏ, cuối hoá đơn.'),
  { khoa: 'nmb.anhBill', man: M, ten: 'Khối ảnh hoá đơn: ảnh bill mẫu chỉ chỗ in mã (ảnh dọc)', loai: 'anh', macDinh: '/anh/bill-mau.webp', tiLe: 'tự do' },
  hien('hien.nmb.anhBill', 'Hiện khối ảnh hoá đơn "Mã nằm ở đâu?" dưới nút Nhận điểm'),
  hien('hien.tk.nhapMa', 'Tài khoản: hàng "Nhập mã hoá đơn" (đầu mục Của tôi, dưới thẻ hội viên — KH-UD-CHUA-HV)'),
  // KH-UD-CHUA-HV (chủ quán 18.12 19:25): khối ở Ưu đãi chuyển sang Tài khoản → mặc định TẮT; bật lại ở /admin nếu muốn hiện cả hai chỗ
  { khoa: 'hien.ud.nhapMa', man: M, ten: 'Ưu đãi: khối "Nhập mã trên hoá đơn" (mặc định tắt — đã chuyển sang Tài khoản; bật để hiện thêm ở Ưu đãi)', loai: 'battat', macDinh: false },
];
