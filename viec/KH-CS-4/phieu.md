# KH-CS-4 — Chính sách riêng tư bản 4: có App trên điện thoại Android
<!-- Việc thường [Th]. Thư `YEU_CAU_ANDROID_GUI_APPKH_26122026b` mục 2. Chủ quán DUYỆT CHỮ 26.12 19:34. -->
## Mục tiêu
1. Tệp mới `chinh_sach_v4.md` = bản 3 + năm chỗ chữ đã duyệt: dòng áp dụng, phần mở đầu, Điều 4 (nơi lưu; không có thuốc / chu kỳ trên App Android; gỡ App Android có thể chưa xoá dữ liệu), câu hiệu lực. Bản 3 giữ từng byte.
2. `PHIEN_BAN_CHINH_SACH` 3 → 4: khách đã có tài khoản được hỏi đồng ý một lần (đã báo, chủ quán duyệt). POS không đổi gì.
## Phạm vi
src/chinhSach.js
src/noiDung/coDinh/chinh_sach_v4.md
thiet_ke/QUYET_DINH_APPKH.md
cong_cu/thu_KHCS4.js
cong_cu/thu_KHCS2BAT.js
cong_cu/thu_KHDIACHICS.js
cong_cu/thu_KHHD64.js
cong_cu/thu_KHFACEID1.js
viec/KH-CS-4/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHCS2BAT.js — A1, A3: số bản 3 → từ 4 trở lên, đọc tệp theo số đang dùng (lần sau lên bản không phải sửa bài này)
- cong_cu/thu_KHDIACHICS.js — A0: số bản 3 → từ 4 trở lên; A1, A2 đọc cả bản 3 lẫn bản đang dùng
- cong_cu/thu_KHHD64.js — J5: số bản 3 → từ 4 trở lên
- cong_cu/thu_KHFACEID1.js — I1: số bản 3 → từ 4 trở lên
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `thu_KHCS4` đỏ trên main, xanh sau vá. `--day-du`, hai cổng xanh. Xem trang Chính sách và `/xoa-tai-khoan` trên bản Vite thật bằng Chromium.
- Không có chữ mới ngoài tệp Chính sách cố định (ngoại lệ /admin, chủ quán 02.12).
## Câu hỏi
(không)
