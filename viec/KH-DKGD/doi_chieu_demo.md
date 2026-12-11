# KH-DKGD — đối chiếu demo
Demo `thiet_ke/app_kh_demo.html` KHÔNG có màn Điều kiện giao dịch chung (cũng không có màn Chính sách riêng tư — `grep` "điều kiện giao dịch" / "chính sách riêng tư" trên demo: 0 kết quả).
Chuẩn so là trang Chính sách riêng tư đã duyệt (KH-IOS-WEB-2 + KH-CS-DEP, chủ quán 10.12 16:54): trang Điều kiện dùng LẠI đúng thành phần `VanBan` + `chinh_sach.css`, không CSS màu / phông mới
(thêm một dòng `scroll-margin-top`, không màu — K9 xanh).

| Màn | Trong demo / chuẩn | Đã làm | Khác gì / lý do |
|---|---|---|---|
| Điều kiện GD chung — thanh đầu | (chuẩn Chính sách) nút tròn quay lại + tên màn `DauManCon` | như chuẩn, tên `dkgd.tieuDe` có `data-nd` | không khác |
| — thẻ đầu | thẻ trắng: tiêu đề in hoa hồng đậm + dòng phụ nghiêng `*(…)*` | như chuẩn | không khác (chữ của văn bản) |
| — lời mở | đoạn không thẻ trước Điều 1 | như chuẩn | không khác |
| — từng Điều | MỖI Điều một thẻ trắng bo 16, số Điều trong ô tròn hồng, tên Điều bên cạnh | như chuẩn, 13 thẻ; thêm `id="dieu-<số>"` để `?dieu=` cuộn tới | id không đổi giao diện |
| — ngày hiệu lực | dòng giữa, chữ xám đậm cuối trang | như chuẩn | không khác |
| — nút "Tôi đồng ý" cuối trang | (chỉ trang Chính sách, khách chưa đồng ý) | KHÔNG có | chủ quán 15:53 chọn A: đồng ý chung một chỗ (ô đăng ký, màn khách cũ, khối cuối trang Chính sách) — không thêm khối thứ tư |
| — chân trang | không (chỉ Trang chủ — KH-CHAN-TRANG-2) | không | không khác |

Ảnh (`so_anh/`, Chromium + POS giả, bài thu_KHDKGD với `LUU_ANH_DIR`):
- `dieu-kien_390.png` ↔ `chinh-sach_390.png`, `dieu-kien_1440.png` ↔ `chinh-sach_1440.png` — cùng khuôn, khác chữ (không tô chỗ lệch: nội dung hai văn bản khác nhau nên ảnh tô không có nghĩa).
- `dieu-kien-dieu10_390.png` — mở `?dieu=10` (dòng "Chính sách giao hàng"): thẻ Điều 10 ở đầu màn.
- `ve-bat_390.png`, `chan-trang-bat_1440.png` — bản dựng thử BẬT công tắc: nhóm Chính sách đủ dòng (bản thật đang TẮT).
- 360 / 430 / 820: đo trong bài (B1: không tràn ngang, đủ 13 thẻ), không lưu ảnh.

## Ba màn cách A (chủ quán 11.12 15:53 chọn A) — chỉ khi BẬT `BAT_DIEU_KIEN`; tắt → y như bản đang chạy
Chuẩn so: demo cách A chủ quán xem (artifact ghi ở QUYET_DINH_APPKH 15:53) + màn đang chạy (KH-IOS-WEB-2 / KH-CS-DEP). Không màu / phông mới (K9 xanh); một lớp CSS `.dy-lk-dong{display:inline; white-space:normal}`.

### Ô đồng ý khi đăng ký (bước "Thông tin của bạn")
| Khối | Bản đang chạy / demo | Đã làm (bật) | Khác gì / lý do |
|---|---|---|---|
| Ô tích | ô vuông không đánh sẵn, chữ bên phải | giữ | không khác |
| Câu | "Tôi đã đọc và đồng ý với **Chính sách riêng tư**" (liên kết là `<button>` → cụm nhảy dòng riêng) | "Tôi đã đọc và đồng ý với **Điều kiện giao dịch chung** và **Chính sách riêng tư** của Tứ Quý Đường." — hai `<a>` chảy liền trong câu, căn trái sát ô tích | chủ quán 15:53: nói cả hai văn bản, "không xuống dòng giữa cụm". Đo: mọi dòng trừ dòng cuối ≥ 70% bề ngang (360/390/430) |
| Chạm liên kết | bảng nổi Chính sách, không rời màn | Điều kiện → bảng nổi Điều kiện; Chính sách → bảng nổi Chính sách; ô không bị đánh | thêm bảng nổi Điều kiện cùng khuôn |
| Dòng nhắc | "Cần đồng ý Chính sách riêng tư để tạo tài khoản." | "Cần đồng ý Điều kiện giao dịch chung và Chính sách riêng tư để tạo tài khoản." | theo câu mới |
Ảnh: `so_anh/dang-ky-bat_{360,390,430}.png` (khối ô đồng ý), `dang-ky-bat-man_390.png` (cả màn).

### Màn đồng ý khách cũ (màn che)
| Khối | Bản đang chạy | Đã làm (bật) | Khác gì / lý do |
|---|---|---|---|
| Tiêu đề | "Chính sách riêng tư" | "Cập nhật điều khoản" — một dòng ở 360 | chủ quán: tiêu đề NGẮN không gãy giữa cụm |
| Lời | đã cập nhật Chính sách riêng tư… | "Tứ Quý Đường đã ban hành Điều kiện giao dịch chung và cập nhật Chính sách riêng tư theo quy định mới. …" | nói cả hai văn bản |
| Liên kết đọc | "Đọc Chính sách riêng tư" (một dòng) | "Đọc Điều kiện giao dịch chung" / "Đọc Chính sách riêng tư" — mỗi văn bản một dòng, mở bảng nổi | hai văn bản |
| Nút | "Đồng ý và tiếp tục" · "Để sau" + dòng nhỏ | giữ | không khác (chung số phiên bản) |
Ảnh: `so_anh/dong-y-bat_{360,390,430}.png`; bản tắt `dong-y-tat_390.png`.

### Khối "Tôi đồng ý" cuối trang Chính sách (khách đăng nhập chưa đồng ý)
| Khối | Bản đang chạy | Đã làm (bật) | Khác gì / lý do |
|---|---|---|---|
| Câu | "Bạn chưa đồng ý bản Chính sách này. Đọc xong, bấm Đồng ý…" | "Bạn chưa đồng ý **Điều kiện giao dịch chung** và Chính sách riêng tư hiện hành. Đọc xong, bấm Đồng ý…" — liên kết mở bảng nổi Điều kiện | Q4 (chat chính 11.12): đồng ý ở đây là đồng ý cả hai (chung số phiên bản) |
| Nút | "Tôi đồng ý" | "Tôi đồng ý Điều kiện và Chính sách" — một dòng ở 360 | như trên |
Ảnh: `so_anh/chinh-sach-dong-y-bat_{360,390}.png`.
