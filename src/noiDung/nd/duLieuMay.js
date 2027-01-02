// Danh mục nội dung — DỮ LIỆU TRÊN MÁY (KH-IOS-WEB-3): hai dòng ở Tài khoản, bảng xác nhận lưu / nhập tệp, câu báo lỗi. Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11).
// Tên mã lỗi `dl.loi.<MÃ>` khớp mã của src/chuyenDuLieu.js (TEP_LA, TEP_MOI_HON, KHAC_KHACH, TEP_LON) + KHONG_DOC, TRONG, KHO_CHAN của màn.

const MAN = 'Tài khoản';
const chu = (khoa, ten, macDinh, them = {}) => ({ khoa, man: MAN, ten, loai: 'chu', macDinh, ...them });
const doan = (khoa, ten, macDinh, them = {}) => ({ khoa, man: MAN, ten, loai: 'doan', macDinh, ...them });

export const DU_LIEU_MAY = [
  { khoa: 'hien.tk.dulieu', man: MAN, ten: 'Hiện khối: Dữ liệu trên máy (lưu / nhập tệp)', loai: 'battat', macDinh: true },
  chu('dl.nhom', 'Bảng báo lỗi của Dữ liệu trên máy: tiêu đề bảng', 'Dữ liệu trên máy'),
  chu('dl.luu', 'Dữ liệu trên máy: dòng Lưu dữ liệu ra tệp', 'Lưu dữ liệu ra tệp'),
  chu('dl.luu.phu', 'Dữ liệu trên máy: dòng phụ Lưu dữ liệu ra tệp', 'Giữ một bản trên máy bạn'),
  chu('dl.nhap', 'Dữ liệu trên máy: dòng Nhập dữ liệu từ tệp', 'Nhập dữ liệu từ tệp'),
  chu('dl.nhap.phu', 'Dữ liệu trên máy: dòng phụ Nhập dữ liệu từ tệp', 'Đổi máy, hoặc chuyển từ Safari sang App'),
  doan('dl.luu.canhBao', 'Bảng lưu tệp: lời cảnh báo', 'Tệp có dữ liệu sức khoẻ của bạn (Kế hoạch, Uống thuốc…). Chỉ giữ cho mình, đừng gửi cho người khác.'),
  doan('dl.luu.canhBaoGon', 'Bảng lưu tệp: lời cảnh báo trong App Android (không có Uống thuốc, Chu kỳ)', 'Tệp có dữ liệu riêng tư và sức khoẻ của bạn (Kế hoạch, kết quả trắc nghiệm…). Chỉ giữ cho mình, đừng gửi cho người khác.'),
  doan('dl.luu.canhBaoKhongTn', 'Bảng lưu tệp: lời cảnh báo trong App Android khi đang ẩn phần thể trạng', 'Tệp có dữ liệu riêng tư và sức khoẻ của bạn (Kế hoạch và các mục đã lưu trên máy, kể cả mục không hiện trong App này). Chỉ giữ cho mình, đừng gửi cho người khác.'),
  chu('dl.luu.nut', 'Bảng lưu tệp: nút Lưu tệp', 'Lưu tệp'),
  chu('dl.nhap.hoi', 'Bảng nhập tệp: câu hỏi ({ngay} = ngày giờ lưu tệp)', 'Thay dữ liệu trên máy này bằng dữ liệu trong tệp (ngày {ngay})?', { bien: ['ngay'] }),
  chu('dl.nhap.hoiKhongNgay', 'Bảng nhập tệp: câu hỏi khi tệp không ghi ngày', 'Thay dữ liệu trên máy này bằng dữ liệu trong tệp?'),
  chu('dl.nhap.dongY', 'Bảng nhập tệp: nút Đồng ý', 'Đồng ý'),
  chu('dl.huy', 'Bảng lưu / nhập tệp: nút Để sau', 'Để sau'),
  chu('dl.dong', 'Bảng báo lỗi: nút Đóng', 'Đóng'),
  chu('dl.loi.TEP_LA', 'Báo lỗi: tệp không đúng', 'Tệp này không phải tệp dữ liệu của App.'),
  chu('dl.loi.KHAC_KHACH', 'Báo lỗi: tệp của tài khoản khác', 'Tệp này của tài khoản khác nên không nhập được.'),
  chu('dl.loi.TEP_MOI_HON', 'Báo lỗi: tệp lưu từ bản App mới hơn', 'Tệp được lưu từ bản App mới hơn. Hãy cập nhật App rồi thử lại.'),
  chu('dl.loi.TEP_LON', 'Báo lỗi: tệp quá lớn', 'Tệp quá lớn (quá 2 MB) nên không nhập được.'),
  chu('dl.loi.KHONG_DOC', 'Báo lỗi: không đọc được tệp', 'Không đọc được tệp. Hãy thử lại.'),
  chu('dl.loi.TRONG', 'Báo lỗi: không có dữ liệu để lưu / nhập', 'Chưa có dữ liệu nào để lưu hoặc nhập.'),
  chu('dl.loi.LUU_LOI', 'Báo lỗi (App iPhone): chưa lưu được tệp qua bảng Chia sẻ', 'Chưa lưu được tệp. Hãy thử lại.'),
  chu('dl.loi.KHO_CHAN', 'Báo lỗi: máy không cho ghi dữ liệu', 'Máy không cho lưu dữ liệu (có thể đang ở cửa sổ riêng tư). Dữ liệu chưa được nhập.'),
];
