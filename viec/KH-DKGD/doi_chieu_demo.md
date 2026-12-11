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
| — nút "Tôi đồng ý" cuối trang | (chỉ trang Chính sách, khách chưa đồng ý) | KHÔNG có | đồng ý Điều kiện chưa có quy trình — phieu.md Q1 |
| — chân trang | không (chỉ Trang chủ — KH-CHAN-TRANG-2) | không | không khác |

Ảnh (`so_anh/`, Chromium + POS giả, bài thu_KHDKGD với `LUU_ANH_DIR`):
- `dieu-kien_390.png` ↔ `chinh-sach_390.png`, `dieu-kien_1440.png` ↔ `chinh-sach_1440.png` — cùng khuôn, khác chữ (không tô chỗ lệch: nội dung hai văn bản khác nhau nên ảnh tô không có nghĩa).
- `dieu-kien-dieu10_390.png` — mở `?dieu=10` (dòng "Chính sách giao hàng"): thẻ Điều 10 ở đầu màn.
- `ve-bat_390.png`, `chan-trang-bat_1440.png` — bản dựng thử BẬT công tắc: nhóm Chính sách đủ dòng (bản thật đang TẮT).
- 360 / 430 / 820: đo trong bài (B1: không tràn ngang, đủ 13 thẻ), không lưu ảnh.
