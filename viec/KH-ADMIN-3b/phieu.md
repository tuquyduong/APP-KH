# KH-ADMIN-3b — /admin làm nhanh: việc chờ đăng · tìm · bật / tắt · đăng ngay ở trang quản trị
<!-- Việc thường [Th]. Phần 2/3 của KH-ADMIN-3 (chủ quán duyệt bản dùng thử 25.12 17:31: tìm ngay ở trang chính, Bật / tắt, việc chờ). Làm trước phần "nhấn giữ để sửa" vì chủ quán 26.12 20:03: "vào thao tác /admin cũ khó quá" (bật một công tắc phải qua 8 bước). -->
## Mục tiêu
1. Đầu trang `/admin` có: khối việc chờ đăng (chữ cũ → mới, Bỏ, "Đăng cho khách") · ô Tìm toàn App, sửa ngay tại chỗ · 11 công tắc hay dùng tên ngắn · "Mọi công tắc" theo nhóm màn. Bật Face ID còn 2 chạm: Bật → Đăng cho khách.
2. Gạt = lưu nháp; gạt về như bản đang chạy = bỏ nháp. Đăng theo đúng luật cũ (ban_goc, 409 không tự đăng đè, quyền nd_sua / nd_cap_nhat).
3. Năm nút cũ (Chế độ sửa, Lịch sử, Xuất / Nhập, Kiểm khớp, Thoát) giữ nguyên bên dưới.
Phần 3 (KH-ADMIN-3c): nhấn giữ để sửa trên màn App, 👁 Như khách, chỗ đang ẩn vẫn thấy, nấc "Sắp ra mắt".
## Phạm vi
src/components/QuanTriNhanh.jsx
src/components/CheDoSua.jsx
src/components/CheDoSuaBang.jsx
src/pages/QuanTri.jsx
src/noiDung/quanTri.js
src/giaoDien/che_do_sua.css
cong_cu/thu_KHADMIN3B.js
cong_cu/thu_KHDON3.js
viec/KH-ADMIN-3b/*
viec/KH-ADMIN-3b/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHDON3.js — B2: `mucHien` chuyển sang CheDoSuaBang.jsx để trang /admin dùng chung; thêm kiểm trang /admin
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `thu_KHADMIN3B` đỏ trên gốc, xanh sau vá (tĩnh + Chromium 360 / 390 / 768 / 1280). KHADMIN1, KHADMIN2, KHADMIN3A, KHMENUHL, KHTONG1, KHSUATONG3, KHDIPLE xanh. `--day-du`, hai cổng xanh.
- Không đụng nhóm `dip.*` của `quanTri.js`, không đụng `manNhom.js`. Chữ khu quản trị ở `quanTri.js`.
## Câu hỏi
(không)
