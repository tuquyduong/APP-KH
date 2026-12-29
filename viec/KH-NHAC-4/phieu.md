# KH-NHAC-4 — đặt việc nhắc: chạm thẻ ngày là ra lịch, con lăn giờ để sẵn
<!-- Việc thường [Th]. Chủ quán duyệt trang bấm thử "Bấm thử đặt nhắc từ thẻ ngày" 28.12.2026 19:59 ("Ok r"). Các ý đã chốt: 14:09 giữ màn như hiện nay, "Bấm vào đây là ra lịch ngay để chọn việc nhắc"; 19:25 "Chỉ cần chọn giờ thôi để sẵn con lăn giờ"; 19:36 "phút đầy đủ và có thể gõ giờ nếu muốn"; 19:39 câu 1 = A (có "Việc hôm nay"); 19:59 xin quyền thông báo ngay lúc đặt nhắc. -->
## Mục tiêu
1. Màn Kế hoạch giữ nguyên kiểu dáng, âm lịch. Chạm thẻ ngày (hoặc một ngày trên lịch) → bảng "Đặt việc nhắc": lịch tháng có ngày âm, ngày đang chọn, ô tên việc, con lăn giờ luôn mở (phút 00–59, chạm "Gõ giờ" hoặc chạm số đang chọn để gõ), Lặp lại, chuông, một nút to ghi rõ nhắc lúc nào, việc đã có trong ngày.
2. Gõ một câu ("8 giờ tối mai gọi mẹ") thì App tự chọn ngày, giờ, lặp; luôn hiện lại điều App hiểu + "Không phải".
3. Dưới thẻ ngày có "Việc hôm nay" (không có việc thì ẩn).
4. Tới giờ khi đang mở App: thẻ có Xong · 10 phút nữa · 1 giờ nữa.
5. App iPhone: bấm "Nhắc tôi" mà máy chưa hỏi quyền → hộp hỏi của iPhone hiện ngay. Android / web: chưa đổi (chờ chủ quán chọn cách báo khi đóng App).
6. Không mất gì đang có: việc cả ngày, nhắc trước, lặp mọi kiểu, đến ngày, tiếng tự ghi, sửa, xoá, tìm. Bản lưu cũ đọc nguyên.
## Phạm vi
src/hieuCau.js
src/nhacHoan.js
src/nhacMay.js
src/lanSo.js
src/noiDung/coDinh/mauCau.js
src/noiDung/nd/iphone.js
src/kehoach.js
src/kehoachLap.js
src/pages/KeHoach.jsx
src/components/BangNgay.jsx
src/components/BanhXoay.jsx
src/components/LichThang.jsx
src/components/DaiNhacViec.jsx
src/components/UongThuoc.jsx
src/components/dungKeHoach.js
src/giaoDien/bang_ngay.css
src/giaoDien/ke_hoach.css
src/noiDung/nd/keHoach.js
cong_cu/thu_KHNHAC4.js
cong_cu/thu_KHUI5b.js
cong_cu/thu_KHUI5c.js
cong_cu/thu_KHUI5d.js
cong_cu/thu_KHNHAC2.js
cong_cu/thu_KHIOSGHIAM.js
cong_cu/thu_KHIOSWEB1.js
cong_cu/thu_KHLAN1.js
cong_cu/thu_KHIOSWEB4.js
cong_cu/thu_KHTBIOS.js
cong_cu/thu_KHND3d.js
cong_cu/no_chu_cung.txt
viec/KH-NHAC-4/*
viec/KH-NHAC-4/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHUI5c.js — bảng ngày thành bảng "Đặt việc nhắc": con lăn để sẵn, một nút to, hai nút Lặp lại / chuông, lưu xong đóng bảng; chạm kết quả tìm mở thẳng việc.
- cong_cu/thu_KHUI5d.js — chọn ngày của việc trên lịch thay con lăn ngày; "Không phải ngày" thành "Không phải"; `tachNhanh` thay bằng `hieuCau`; xoá xong đóng bảng.
- cong_cu/thu_KHNHAC2.js, cong_cu/thu_KHIOSGHIAM.js — khung nhắc mở từ nút chuông, nhắc bật sẵn.
- cong_cu/thu_KHLAN1.js — phút từng số một; ca con lăn ngày chuyển sang Xe cộ (nơi còn dùng).
- cong_cu/thu_KHIOSWEB1.js, cong_cu/thu_KHTBIOS.js — `moiQuyenNeuCan` thêm tham số `xinNgay`.
- cong_cu/thu_KHIOSWEB4.js — thêm `.nv-luu` (nút dính đáy trong bảng) vào danh sách `position:sticky`.
- cong_cu/thu_KHND3d.js — bỏ mười chữ của bảng cũ, khai khoá mới.
## Nghiệm thu
- `thu_KHNHAC4` đỏ trên gốc, xanh sau vá; bài cũ liên quan xanh; `--day-du`, hai cổng xanh.
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin (nhóm "Kế hoạch › Việc của ngày").
- Đo 320 / 360 / 390 / 1180: không tràn, nút lưu luôn thấy.
## Câu hỏi
(không)
