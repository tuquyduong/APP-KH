# KH-NHAC-3 — "Chuông của bạn": ghi âm ở Cài đặt, lúc đặt nhắc chỉ chọn
<!-- Việc thường [Th]. Chủ quán duyệt trang bấm thử "Bấm thử chuông của bạn" 28.12.2026 13:15 (tên "Chuông của bạn"); 13:09 chốt: đặt được một chuông làm mặc định, số lần kêu chọn ở Cài đặt và dùng chung; biểu tượng các mục Tài khoản không trùng nhau. -->
## Mục tiêu
1. Tài khoản › Cài đặt có dòng "Chuông của bạn" (/taikhoan/chuong): ghi âm, đặt tên, nghe thử, đổi tên, xoá, đặt mặc định, số lần kêu (1–3) dùng chung cho mọi chuông tự ghi.
2. Lúc đặt nhắc ở Lịch và Uống thuốc: chỉ chọn "Chuông của App" hoặc chuông đã ghi, nghe thử; nút "Thêm, sửa chuông" mở đúng bảng quản lý ngay trên bảng đang gõ dở (không mất chữ đã gõ), lưu xong thì chuông mới được chọn luôn. Nhắc mới tự dùng chuông mặc định; việc đã đặt trước đó giữ nguyên.
3. Uống thuốc có chuông riêng cho từng thuốc; lời nhắc vẫn không nói tên thuốc.
4. Xoá chuông: mọi việc, thuốc đang dùng về Chuông của App. Đổi tên: tên mới hiện ở mọi chỗ.
5. Năm biểu tượng mới ở Tài khoản: micro, ổ khoá, lưu ra, nhập vào, mời bạn.
## Phạm vi
src/chuongCuaBan.js
src/tiengNhac.js
src/nhacMay.js
src/kehoach.js
src/kehoachXe.js
src/luuMay.js
src/duongDan.js
src/App.jsx
src/pages/Chuong.jsx
src/pages/KeHoach.jsx
src/pages/TaiKhoan.jsx
src/components/ChuongCuaBan.jsx
src/components/TiengNhac.jsx
src/components/dungGhiAm.js
src/components/dungKeHoach.js
src/components/BangNgay.jsx
src/components/BangNoi.jsx
src/components/UongThuoc.jsx
src/components/DaiNhacViec.jsx
src/components/DuLieuMay.jsx
src/components/BieuTuong.jsx
src/giaoDien/chuong.css
src/noiDung/nd/keHoach.js
src/noiDung/nd/khungChung.js
src/noiDung/nd/chuong.js
src/noiDung/nd/index.js
src/noiDung/quanTri.js
src/noiDung/manNhom.js
cong_cu/thu_KHNHAC3.js
cong_cu/thu_KHNHAC2.js
cong_cu/thu_KHIOSGHIAM.js
cong_cu/thu_KHIOSKEUDOI.js
cong_cu/thu_KHSUATONG3.js
cong_cu/thu_KHNHAC4.js
cong_cu/no_chu_cung.txt
viec/KH-NHAC-3/*
viec/KH-NHAC-3/so_anh/*
## Cấm
Không đổi cầu nối iPhone (`src/iphone.js`, hợp đồng cầu nối), không gửi âm thanh đi đâu, không đưa tên thuốc vào lời nhắc, không thêm thư viện, không đụng phần riêng Áo dịp lễ (`dip.*`).
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHNHAC2.js, cong_cu/thu_KHIOSGHIAM.js — ghi âm, xoá chuyển sang bảng "Chuông của bạn"; số lần kêu lấy ở cài đặt chung, việc chỉ giữ { id, ten }.
- cong_cu/thu_KHIOSKEUDOI.js — số lần kêu lấy ở cài đặt chung.
- cong_cu/thu_KHNHAC4.js — việc mẫu dạng cũ bỏ `lan` riêng (ca đọc bản lưu cũ có `lan` nằm ở KHNHAC3 B1).
- cong_cu/thu_KHSUATONG3.js — danh sách "Đi tới màn" thêm /taikhoan/chuong.
## Nghiệm thu
- `thu_KHNHAC3` đỏ trên gốc, xanh sau vá; bài cũ liên quan xanh; `--day-du`, hai cổng xanh.
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin (nhóm "Tài khoản › Chuông của bạn", "Kế hoạch › Tiếng nhắc"); mục mới tới được: Đi tới màn → Chữ của màn này / Tìm chữ.
- Đăng xuất, khách khác đăng nhập: chuông, mặc định, số lần kêu đều xoá.
- Bản lưu cũ (việc có `tieng.lan`) đọc nguyên, không mất việc.
- Đo 320 / 360 / 390 / 1180: không tràn.
## Câu hỏi
(không)
