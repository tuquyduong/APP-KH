# FACEID-3 — Android: gạt bật là quét vân tay / khuôn mặt ngay; App iPhone nêu đúng khoá của máy
<!-- Chat Face ID soạn 27.12.2026. Chủ quán 03:39 duyệt App iPhone gạt là quét ngay và dặn "Tương tự như vậy, làm chuẩn cho android".
     App Android là trang web chạy trong khung Chrome → sửa ở src/passkey.js, KHÔNG đụng kho Android, POS không đổi. Chat App KH gộp (sổ điều phối luật 1). -->
## Mục tiêu
- Android (App và Chrome): khoá chỉ nằm trong máy (`residentKey: discouraged`) → điện thoại hỏi thẳng vân tay / khuôn mặt / mã máy, không qua hộp "lưu khoá truy cập vào Google".
- Đăng nhập (Android + App iPhone): nêu đúng mã khoá máy đang nhớ (`allowCredentials`) → quét ngay, không hộp chọn tài khoản.
- Máy đã có khoá (`DA_CO`) → xác nhận bằng chính khoá khách đã đăng ký.
- Mọi máy: đang hiện số của khách khác thì KHÔNG hiện nút Face ID (máy dùng chung, soát vòng 1).
- App iPhone báo máy không còn khoá → quên dấu máy, ẩn nút.
- Safari, máy tính, trình duyệt khác: hộp của máy y như cũ (chỉ thêm luật máy dùng chung ở trên).
## Phạm vi
src/passkey.js
src/pages/DangNhap.jsx
thiet_ke/HOP_DONG_CAU_NOI_IOS.md
thiet_ke/QUYET_DINH_APPKH.md
cong_cu/thu_KHFACEID1.js
viec/FACEID-3/*
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- thu_KHFACEID1 nhóm K đỏ trên main, xanh ở nhánh; ca cũ giữ. Đột biến bắt hết, có đối chứng.
- Chromium có máy xác thực ảo + thư viện kiểm chữ ký của POS: bật, đăng nhập, bật lại đều qua với khoá chỉ-trong-máy.
- Không chữ mới cho khách. `--day-du`; cổng.
- CHƯA KIỂM: điện thoại Android thật.
