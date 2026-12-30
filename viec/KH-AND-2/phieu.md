# KH-AND-2 — App Android tự báo nhắc việc cả khi đóng App: phần web
<!-- Chủ quán giao 29.12.2026 07:54 (dựng lại App Android). Kế hoạch: tài liệu dự án claude/KE_HOACH_ANDROID_29122026.md, Bước 6. Chat App KH cho phép làm nhánh này, KHÔNG tự gộp; App KH soát và gộp. -->
## Mục tiêu
Trong App Android bản mới, web gửi danh sách nhắc và chuông tự ghi sang phần riêng nằm trong máy, để máy tự báo khi khách đã đóng App và không có mạng. Dùng lại đúng màn, đúng luật nhắc đang có của App iPhone.
Làm từng phần: (1) cầu nối, chưa nối vào màn nào; (2) nối vào Kế hoạch, Chuông của bạn, Đăng xuất; (3) chỗ khách thấy (nút "Nối lại", lời mời giờ chính xác).
## Nghiệm thu
- A. Cầu nối theo đúng thiet_ke/HOP_DONG_CAU_NOI_ANDROID.md: chỉ nhận cửa của đúng App, chào trước việc sau, cửa im thì chào lại, mất hẳn thì biết.
- B. Trong App Android mới: lưu, sửa, xoá việc, đăng xuất, đổi khách đều đồng bộ sang máy; Uống thuốc và Chu kỳ vẫn ẩn, không gửi.
- C. Chuông tự ghi: lưu, xoá, xoá hết theo máy; máy mất tiếng thì gửi lại; đăng xuất giữa lúc đang gửi thì tiếng không quay lại.
- D. Web thường, App iPhone, App Android bản cũ KHÔNG đổi gì: mọi bài thử cũ xanh, không thêm phần tử, không thêm chữ.
- F. Phần 2: đăng xuất, đổi khách, xoá chuông trong lúc máy đang mất nối (hoặc làm ở Chrome ngoài App) thì lần nối sau máy vẫn xoá đủ; chạm lời nhắc là mở đúng ngày của việc.
- G. Phần 3: màn Kế hoạch trong App Android mới chỉ hiện MỘT dải, việc cần nhất trước: mất nối, chưa cho phép, bị chặn chạy nền, chuông bị tắt, có thể trễ (dải này đóng được). Chủ quán xem trước khi gộp.
- H. Soát của App KH 30.12 (thư TRA_LOI mục 5): đăng xuất lúc mất nối thì Kế hoạch VÀ Tài khoản hiện dải "Xoá nốt"; xoá một chuông ghi dấu trước; có cửa của phần riêng thì luôn là App Android; bấm mà Cài đặt không mở thì chỉ đường; App Android bản cũ không đọc `?ngay=`.
- E. Mọi chữ mới có khoá + `data-nd`, sửa được ở /admin.
## Phạm vi
- viec/KH-AND-2/**
- thiet_ke/HOP_DONG_CAU_NOI_ANDROID.md
- src/androidMay.js
- src/nhacAndroid.js
- src/mayNhac.js
- src/nhacMay.js
- src/tiengNhac.js
- src/thongBaoDay.js
- src/dungKhung.js
- src/main.jsx
- src/App.jsx
- src/pages/KeHoach.jsx
- src/pages/TaiKhoanVangLai.jsx
- src/appAndroid.js
- src/components/dungKeHoach.js
- src/components/HopQuyenNhac.jsx
- src/components/BangNgay.jsx
- src/components/DaiNhacAndroid.jsx
- src/components/ChuongCuaBan.jsx
- src/noiDung/nd/android.js
- src/noiDung/nd/index.js
- src/noiDung/manNhom.js
- cong_cu/thu_KHAND2.js
- cong_cu/thu_KHAND2B.js
## Cấm
Không đổi `src/iphone.js` và hợp đồng iPhone, không đổi cửa POS, không gửi tên việc hay tiếng ra khỏi điện thoại, không thêm thư viện, không đụng phần riêng Áo dịp lễ, không gộp main.
## Câu hỏi
(chưa có; phần 3 có màn mới thì chủ quán phải xem trước khi gộp)
