# KH-DAUMAN-1 — tên màn bị đẩy sang phải + soát trình bày mọi màn
<!-- Việc thường [Th]. Chủ quán 28.12 08:20 kèm ảnh "Điều kiện giao dịch chung", "Chính sách riêng tư": "Kiểm tra lỗi hiển thị format. Hãy kiểm tra ở tất cả mọi nơi, app, android và ios". -->
## Mục tiêu
1. MỘT kiểu đầu màn: tên màn sát nút quay lại (demo "Thông tin cá nhân", "Kế hoạch"). Kiểu giãn hai đầu của demo ("Lịch sử đơn hàng"…) làm tên màn dạt phải: bỏ hẳn, vì chủ quán báo là lỗi.
2. Sửa các lỗi trình bày thấy khi soát ảnh mọi màn: nút viền chữ lệch trái · "đ" rớt dòng ở bảng so sánh hạng, "Thường" gãy chữ ở màn 360 · thẻ dính nhau ở Theo dõi đơn, Lưu ý giao hàng · nút "Xem thẻ đã mua" dính mục dưới · dòng nhỏ ô "Ngày cần nhớ" bị "…" · chữ gợi ý địa chỉ bị cắt · chữ lẻ rớt dòng cuối. Thêm sau soát vòng 1: giá thẻ hàng triệu tràn cột, tên thẻ gãy chữ ở Ưu đãi chưa đăng nhập, hình Chu kỳ lệch trái, ba chỗ khối dính nhau.
## Phạm vi
src/components/Man.jsx
src/components/KhoiGiao.jsx
src/pages/HangThanhVien.jsx
src/pages/HoSo.jsx
src/pages/HopTin.jsx
src/pages/MatKhauPin.jsx
src/pages/ThanhToan.jsx
src/pages/TheoDoiDon.jsx
src/pages/TracNghiem.jsx
src/pages/TracNghiemKetQua.jsx
src/pages/ViTien.jsx
src/noiDung/nd/tienIch.js
src/giaoDien/chinh_sach.css
src/giaoDien/uu_dai_gon.css
src/giaoDien/tien_ich.css
src/giaoDien/doi_qua.css
src/giaoDien/luu_y.css
src/giaoDien/giaoDien.css
src/giaoDien/mat_khau.css
src/giaoDien/giao_hang.css
src/giaoDien/ke_hoach.css
src/giaoDien/the_hang.css
cong_cu/thu_KHDAUMAN1.js
viec/KH-DAUMAN-1/*
viec/KH-DAUMAN-1/so_anh/*
## Nghiệm thu
- `thu_KHDAUMAN1` đỏ trên gốc, xanh sau vá (đo 35 màn ở 320, 360, 390, 1280 + Ưu đãi khi chưa đăng nhập). `--day-du`, hai cổng xanh.
- Không thêm chữ mới cho khách; chữ đổi mặc định (`vk.goiYDc`) vẫn sửa được ở /admin.
## Câu hỏi
(không)
