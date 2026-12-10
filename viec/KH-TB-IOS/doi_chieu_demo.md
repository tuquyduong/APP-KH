# Đối chiếu demo — KH-TB-IOS
Demo (`thiet_ke/app_kh_demo.html`) không có các khối của App iPhone bản 2 → lý do (a): khối thuộc việc sau / dữ liệu khung chưa có trong demo. Dựng bằng khuôn có sẵn:
| Màn | Khối | Khuôn dùng | Khác demo |
|---|---|---|---|
| Mã thành viên | nút "Thêm vào Ví Apple" | `.checkout-btn` (nút chính của demo), rộng bằng khung mã | (a) — demo không có màn này. Apple khuyên dùng huy hiệu "Add to Apple Wallet" chính thức: chat iPhone kiểm trước khi nộp (Phát hiện 1) |
| Tài khoản | dòng "Thông báo đơn sẵn sàng" trong App iPhone | `.menu-item.acc-it` + `.switch` (như web) | không |
| Tài khoản | dòng "Đánh giá App trên App Store" (ẩn mặc định) | `.menu-item.acc-it`, huy hiệu `m-ticket` (có trong sprite index.html; khác dòng Hỗ trợ ngay trên) | (a) |
| Mọi màn | hộp xin quyền nhắc việc | `BangNoi` (`.sheet`) như hộp Dữ liệu trên máy | (a) |
Ảnh: `so_anh/ma-thanh-vien-vi_390.png`, `so_anh/ma-thanh-vien-vi-xong_390.png`, `so_anh/tai-khoan-thong-bao_390.png`, `so_anh/hop-xin-quyen_390.png` (Capacitor giả khung v2).
