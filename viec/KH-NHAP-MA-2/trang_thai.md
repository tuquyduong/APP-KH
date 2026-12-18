# KH-NHAP-MA-2 — trạng thái
- Hợp đồng v61 (gồm Ghi chú v60) chép từng byte từ POS origin/main d37c83d.
- /nhapma nối POST /nhap-ma-bill; Ưu đãi → hàng mở /nhapma; nút "Nhận ưu đãi khách mới" + NhanMa.jsx gỡ; QR bill cũ ?ma= → /nhapma điền sẵn; tien_thua có tên dòng ví.
- api.js GIỮ nhanDiem / nhanMaBill (POS chưa gỡ hai cửa cũ — báo bằng file trước khi gỡ); App không còn gọi chúng từ màn nào.
- Nhánh chuẩn bị cũ `viec/KH-NHAP-MA-2` trên GitHub (commit f9db6ab, 17.12) xoá không được (403) — vô hại; nhánh này dựng lại từ main cho đúng thứ tự PHIEU.
- Ảnh: so_anh/ (nhapma_ok 360/390/430, nhapma_da_nhan_390, uudai_hang_nhap_ma_390, ghep_390). Màn /nhapma đã duyệt khung 16.12; khối mới dùng lớp có sẵn (.nmb-ok-so / .nmb-ok-p).
