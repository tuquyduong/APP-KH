# KH-NHAP-MA — màn riêng "Nhập mã hoá đơn" (khung chuẩn chủ quán 16.12 17:41) — chạy trên cửa hiện có `/nhan-diem`, chờ LAM-TRON-1 để thêm tiền thừa
<!-- Việc thường [Th] — giao diện mới (chưa gộp khi chủ quán chưa xem ảnh). Thư POS `THONG_BAO_POS_GUI_APPKH_16122026.md` mục 3 (chủ quán 17:41 "cần UI và logic chuẩn");
     chủ quán 17:48 "triển khai luôn những gì làm được". Cửa mới POST /nhap-ma-bill + tiền thừa CHƯA có trong hợp đồng (v57) → KHÔNG đoán trường: dùng /nhan-diem (diem_cong). -->
## Mục tiêu
- Tuyến `/nhapma` (cần đăng nhập; chưa đăng nhập → đăng nhập rồi quay lại). Màn: tiêu đề, câu giới thiệu (ảnh minh hoạ "mã nằm đâu trên hoá đơn" thêm khi POS gửi ảnh bill mẫu — mục ảnh /admin không được trống mặc định),
  ô nhập to tự chia nhóm 4 ký tự, dán được (bỏ khoảng trắng / ký tự lạ), nút "Nhận điểm" chỉ sáng khi mã đúng dạng, khoá + "Đang gửi…" khi gửi.
- Lỗi hiện ngay dưới ô, GIỮ mã đã gõ; mất mạng → "Chưa gửi được — bấm Thử lại" (nút đổi chữ Thử lại).
- Thành công → thẻ ✓: "+N điểm" (số `diem_cong` của POS; không có số → câu chung), tổng điểm hiện có (đọc lại /diem), nút "Xem ví" · "Về trang chủ" · "Nhập mã khác".
- Lối vào: hàng "Nhập mã hoá đơn" ở Ví và ở Trang chủ (dưới khối đầu). Ưu đãi + QR `?ma=` giữ như cũ tới LAM-TRON-1 (đổi cùng lúc với cửa mới, tránh bill / App lệch).
- Mọi chữ / ảnh mới có khoá /admin (nhóm "Nhập mã hoá đơn"), khối mới có công tắc `hien.home.nhapMa`, `hien.vt.nhapMa`.
## Phạm vi
viec/KH-NHAP-MA/phieu.md
viec/KH-NHAP-MA/bang_chung_do.txt
viec/KH-NHAP-MA/trang_thai.md
viec/KH-NHAP-MA/doi_chieu_demo.md
viec/KH-NHAP-MA/so_anh/
src/maBill.js
src/pages/NhapMaBill.jsx
src/giaoDien/nhap_ma.css
src/noiDung/nd/nhapMa.js
src/noiDung/nd/index.js
src/noiDung/manNhom.js
src/duongDan.js
src/App.jsx
src/pages/ViTien.jsx
src/pages/TrangChu.jsx
cong_cu/thu_KHNHAPMA.js
cong_cu/thu_KHSUATONG3.js
cong_cu/no_chu_cung.txt
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: bản sửa ĐỎ trên gốc, xanh trên nhánh. -->
- cong_cu/thu_KHSUATONG3.js — K5 danh sách "Đi tới màn" 38 → 39 đường dẫn (thêm /nhapma đúng chỗ trong bảng duongDan.js).
## Nghiệm thu
- mọi thứ mới có khoá + `data-nd`, sửa được ở /admin (nhóm "Nhập mã hoá đơn"); mục mới tới được ở /admin: Đi tới màn → Nhập mã hoá đơn → Chữ của màn này / Tìm chữ.
- Thử tay: (1) Ví → "Nhập mã hoá đơn" → gõ mã trên bill → Nhận điểm → thẻ ✓ "+N điểm"; (2) gõ mã sai → lỗi dưới ô, mã còn nguyên.
