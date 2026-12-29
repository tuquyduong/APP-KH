# KH-DIACHI-CU — nhập địa chỉ giao trên iPhone đời cũ không lỗi
<!-- Việc thường [Th], sửa lỗi. Ghi ở bàn giao 29.12.2026 mục 2.6; phát hiện khi soát KH-NHAC-4. -->
## Mục tiêu
`coSoNha` (src/diaChiGiao.js) dùng mẫu chữ `(?<!…)` mà iPhone dưới iOS 16.4 không đọc được → lỗi khi App xem chữ địa chỉ. Viết lại bằng mẫu mọi máy đọc được, kết quả y như cũ. Không đổi chữ, màn, dữ liệu.
## Phạm vi
src/diaChiGiao.js
cong_cu/thu_KHDIACHICU.js
viec/KH-DIACHI-CU/*
## Nghiệm thu
- `thu_KHDIACHICU` đỏ trên gốc, xanh sau vá: `src/` không còn mẫu nhìn lùi `(?<=` / `(?<!`; so với cách cũ trên nhiều chuỗi địa chỉ: 0 lệch.
- KHMUA3, KHMUA4 xanh; `--day-du`, hai cổng xanh.
## Câu hỏi
(không)
