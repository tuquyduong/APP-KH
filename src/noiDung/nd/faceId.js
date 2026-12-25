// Danh mục nội dung — ĐĂNG NHẬP BẰNG FACE ID / VÂN TAY (KH-FACEID-1). Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11).
// Hai công tắc mặc định TẮT: chủ quán thử trên máy thật xong mới bật ở /admin. Hộp xác nhận khuôn mặt / vân tay là của iPhone / Android — App không vẽ, không sửa chữ được.
const M = 'Face ID / vân tay';
const c = (khoa, ten, macDinh, loai = 'chu') => ({ khoa, man: M, ten, loai, macDinh });

export const FACE_ID = [
  { khoa: 'hien.faceid', man: M, ten: 'Hiện khối: đăng nhập bằng Face ID / vân tay (công tắc ở Mật khẩu & mã PIN + nút ở Đăng nhập). Tắt → khách đăng nhập như cũ', loai: 'battat', macDinh: false },
  { khoa: 'hien.faceid.moi', man: M, ten: 'Mời bật Face ID / vân tay sau khi khách đăng nhập bằng mật khẩu (mỗi máy chỉ mời một lần; cần bật cả công tắc trên)', loai: 'battat', macDinh: false },
  c('fd.nhom', 'Mật khẩu & mã PIN: tên nhóm', 'Đăng nhập nhanh'),
  c('fd.ten', 'Mật khẩu & mã PIN: tên dòng công tắc', 'Đăng nhập bằng Face ID / vân tay'),
  c('fd.phu.tat', 'Mật khẩu & mã PIN: dòng phụ khi đang tắt', 'Không phải gõ mật khẩu mỗi lần vào App'),
  c('fd.phu.bat', 'Mật khẩu & mã PIN: dòng phụ khi đang bật', 'Đang bật trên máy này'),
  c('fd.daBat', 'Thông báo vừa bật xong', '✓ Đã bật'),
  c('fd.mk', 'Mật khẩu & mã PIN: tên ô hỏi mật khẩu khi bật', 'Nhập mật khẩu để bật'),
  c('fd.mk.nut', 'Mật khẩu & mã PIN: nút bật sau khi gõ mật khẩu', 'Bật'),
  c('fd.nut', 'Đăng nhập: nút lớn', 'Đăng nhập bằng Face ID / vân tay'),
  c('fd.hoac', 'Đăng nhập: chữ giữa nút lớn và ô mật khẩu', 'hoặc dùng mật khẩu'),
  c('fd.moi.t', 'Bảng mời bật: tiêu đề', 'Lần sau đăng nhập bằng Face ID / vân tay?'),
  c('fd.moi.p', 'Bảng mời bật: lời giải thích', 'Không phải gõ mật khẩu. Tắt lúc nào cũng được ở Tài khoản › Mật khẩu & mã PIN.', 'doan'),
  c('fd.moi.bat', 'Bảng mời bật: nút đồng ý', 'Bật Face ID / vân tay'),
  c('fd.moi.sau', 'Bảng mời bật: nút để sau', 'Để sau'),
  c('fd.loi', 'Báo khi máy không xác nhận được (lỗi của máy, không phải khách tự đóng)', 'Máy chưa dùng được Face ID / vân tay lúc này. Mời bạn thử lại hoặc dùng mật khẩu.'),
];
