# KH-LAN-1 — con lăn giờ / ngày không kéo theo màn hình
<!-- Việc thường [Th], sửa lỗi. Chủ quán 28.12.2026 19:39: "Hiện nay con lăn bị lỗi đó là nhiều lúc gạt qua là gạt cả màn hình lên xuống luôn". -->
## Mục tiêu
Gạt ở bất cứ đâu trong khung con lăn (cả khe giữa hai cột, mép khung), kể cả lăn tới số cuối, thì chỉ con lăn chạy; bảng nổi và trang đứng yên. Gạt mạnh thì lăn xa, dừng đúng một số. Chạm số, phím ↑ ↓, lăn chuột vẫn dùng được. Áp cho mọi chỗ dùng `BanhXoay`: Lịch, Uống thuốc, Chu kỳ, Người thân, Xe cộ. Không đổi hình, chữ, dữ liệu.
## Phạm vi
src/lanSo.js
src/components/BanhXoay.jsx
src/giaoDien/bang_ngay.css
cong_cu/thu_KHLAN1.js
viec/KH-LAN-1/*
## Nghiệm thu
- `thu_KHLAN1` đỏ trên gốc, xanh sau vá: vuốt bằng cú chạm thật (CDP) giữa cột, khe giữa, mép khung, quá đầu, quá cuối → bảng và trang không nhúc nhích, giá trị đổi đúng cột và dừng đúng số.
- Bài cũ của bánh xoay (KHUI5c, KHUI5e…) xanh; `--day-du`, hai cổng xanh. Không có chữ mới.
## Câu hỏi
(không)
