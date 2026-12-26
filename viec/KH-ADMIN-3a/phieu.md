# KH-ADMIN-3a — Nút "Chỉnh sửa App" ở Tài khoản + hai chỗ Áo dịp lễ xin
<!-- Việc thường [Th]. Phần 1/3 của KH-ADMIN-3 (chủ quán duyệt bản dùng thử 25.12 17:31). Nút: chủ quán chốt 26.12 19:37 "Không nối tài khoản nữa" → nhớ theo máy, POS không phải làm gì. Thư `YEU_CAU_AODIPLE_GUI_APPKH_26122026` mục 2. -->
## Mục tiêu
1. Máy nào đăng nhập `/admin` thành công thì App nhớ một dấu trên máy đó (`kh_may_quan_tri` = "1": không vé, không mật khẩu, không tên, không số điện thoại). Có dấu → đầu màn Tài khoản (cả khi chưa đăng nhập khách) có nút "✎ Chỉnh sửa App". Còn vé → vào thẳng Chế độ sửa ở Trang chủ; hết vé → màn đăng nhập quản trị rồi vào Chế độ sửa.
   "Thoát quản trị" ở `/admin` xoá dấu. "✕ Thoát" trên thanh Chế độ sửa và vé hết hạn GIỮ dấu (lần sau vẫn thấy nút, vẫn phải nhập mật khẩu quầy). Khách đăng xuất / đổi khách không đụng dấu. Quyền thật vẫn do POS kiểm vé.
   Trong App iPhone không có `/admin` → không bao giờ có nút.
2. `hopLe`: mục `danhsach` khai `truongThem: [...]` = các trường được phép thiếu, thiếu thì `ndDs` trả chuỗi rỗng → thêm trường mới không làm hỏng danh sách đã lưu.
3. `nenAnh`: thêm bề ngang tối đa cho ảnh ngang (`rongAnh` ở mục ảnh, `rong` ở ô chọn ảnh); mặc định 1080 như cũ, vẫn ≤ 500 KB, không phóng to quá ảnh gốc.
## Phạm vi
src/noiDung/khoNoiDung.js
src/noiDung/nd.js
src/noiDung/quanTri.js
src/components/CheDoSuaBang.jsx
src/components/NutSuaApp.jsx
src/pages/QuanTri.jsx
src/pages/TaiKhoan.jsx
src/pages/TaiKhoanVangLai.jsx
src/giaoDien/che_do_sua.css
cong_cu/thu_KHADMIN3A.js
cong_cu/thu_KHADMIN1.js
CLAUDE.md
viec/KH-ADMIN-3a/*
viec/KH-ADMIN-3a/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHADMIN1.js — C1: từ "không màn khách nào dẫn tới /admin" thành "chỉ nút Chỉnh sửa App, chỉ trên máy có dấu" (chủ quán 26.12 19:37)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `thu_KHADMIN3A` đỏ trên main, xanh sau vá (tĩnh + Chromium). KHADMIN1, KHADMIN2, KHTHOATQT, KHDIPLE xanh. `--day-du`, hai cổng xanh.
- Máy khách (không dấu): Tài khoản y như cũ, không thừa phần tử nào.
- Chữ nút là chữ khu quản trị (`quanTri.js`), khách không thấy nên không vào danh mục /admin.
## Câu hỏi
(không)
