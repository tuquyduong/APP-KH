# KH-ANDROID-3 — Trang xoá tài khoản công khai + ẩn "Uống thuốc", "Chu kỳ" trong App Android
<!-- Việc thường [Th]. Thư `YEU_CAU_ANDROID_GUI_APPKH_26122026` mục 1, 2 (thư ghi chủ quán chốt mục 2 lúc 13:04 26.12: chỉ ẩn trong App Android). Mục 3 (chữ Chính sách) chờ chủ quán duyệt chữ, không làm ở đây. -->
## Mục tiêu
1. `/xoa-tai-khoan`: ai cũng mở được, không cần đăng nhập. Có cách xoá, nút đăng nhập để xoá, cách gửi yêu cầu khi không đăng nhập được, dữ liệu xoá / giữ / thời hạn. Phần dữ liệu lấy THẲNG Điều 7 của Chính sách đang dùng, không viết lại.
2. Trong App Android (gói com.tuquyduong.app): ẩn ô lưới, dòng Sắp tới, lời nhắc, đường dẫn thẳng của Uống thuốc và Chu kỳ. Dữ liệu trên máy giữ nguyên. Chrome Android, iPhone, máy tính vẫn đủ.
   Nhận ra App: `document.referrer` = `android-app://com.tuquyduong.app` ở lần tải đầu, nhớ theo phiên. Mở từ thông báo không có referrer: máy đã từng mở App (dấu trên máy) VÀ đang chạy dạng ứng dụng (display-mode standalone) → vẫn ẩn; thẻ Chrome thường không bị. Chấp nhận: máy đã từng mở App mà còn dùng cả bản web cài ra màn hình chính thì bản đó cũng ẩn (App và bản web cài giống hệt nhau khi mở từ thông báo; thà ẩn thừa hơn lọt); mở bằng Chrome vẫn đủ, dữ liệu còn.
## Phạm vi
src/appAndroid.js
src/kehoach.js
src/components/dungKeHoach.js
src/components/DuLieuMay.jsx
src/pages/XoaTaiKhoanCong.jsx
src/pages/ChinhSach.jsx
src/chinhSach.js
src/App.jsx
src/main.jsx
src/duongDan.js
src/noiDung/manNhom.js
src/noiDung/nd/chinhSach.js
src/noiDung/nd/duLieuMay.js
src/noiDung/nd/khungChung.js
src/noiDung/nd/keHoach.js
thiet_ke/QUYET_DINH_APPKH.md
cong_cu/thu_KHANDROID3.js
cong_cu/thu_KHSUATONG3.js
cong_cu/thu_KHIOSWEB5.js
viec/KH-ANDROID-3/*
viec/KH-ANDROID-3/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHSUATONG3.js — K5: "Đi tới màn" thêm một đường dẫn /xoa-tai-khoan
## Bài thử cũ sửa
- cong_cu/thu_KHIOSWEB5.js — danh sách màn đo khít cạnh trên thêm /xoa-tai-khoan (chỉ chạy trong Chromium)
## Nghiệm thu
- `thu_KHANDROID3` đỏ trên main, xanh sau vá (tĩnh + Chromium). `--day-du`, hai cổng xanh.
- Mọi chữ mới có khoá + `data-nd`, sửa được ở /admin (nhóm "Xoá tài khoản", khoá `xtc.*`; `dl.luu.canhBaoGon`), tới được qua Đi tới màn / Tìm chữ.
## Câu hỏi
(không)
