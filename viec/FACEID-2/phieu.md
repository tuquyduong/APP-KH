# FACEID-2 — Đăng nhập: nút Face ID / vân tay gọn (kiểu A2)
<!-- Chat Face ID soạn 26.12.2026. Chủ quán: 12:06 "Nên làm nút gọn gàng kiểu thế này thôi", 12:39 "Tôi thích kiểu A mà sao nhìn nút đó hơi mong manh", 12:41 chọn "A2". -->
## Mục tiêu
Máy đã bật Face ID / vân tay: thay nút lớn bằng ô biểu tượng 56 px cạnh nút Đăng nhập, nền hồng nhạt, viền hồng đậm, nét biểu tượng dày. Biểu tượng mới dùng chung ở Tài khoản và bảng mời. Máy chưa bật: y như cũ.
## Phạm vi
src/pages/DangNhap.jsx
src/components/IcoFaceId.jsx
src/giaoDien/face_id.css
src/noiDung/nd/faceId.js
thiet_ke/QUYET_DINH_APPKH.md
cong_cu/thu_KHFACEID1.js
viec/FACEID-2/*
viec/FACEID-2/so_anh/*
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- thu_KHFACEID1 nhóm J xanh, đỏ trên main; đột biến bắt hết. Đầu-cuối với POS cục bộ xanh; 375 / 390 / 430 không tràn.
- Khoá `fd.nut` + `data-nd`, sửa được ở /admin: Chữ của màn này / Tìm chữ. Khoá `fd.hoac` bỏ (không còn chỗ hiện).
- Công tắc `hien.faceid` vẫn mặc định TẮT. `--day-du`; cổng.
