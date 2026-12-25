# KH-AMTHANH-4 — Màn mở: góc trên trái chỉ hình cái loa (chủ quán 25.12 08:11)
<!-- Việc thường [Th] (giao diện). Tiếp KH-AMTHANH-3. Model: Opus (chat làm thẳng). -->
## Mục tiêu
Chủ quán 25.12 08:11: "chỉ để nút hình cái loa, còn chạm vào chỗ nào trên màn cũng bật được".
1. Bỏ chữ "Chạm để nghe nhạc" (KH-AMTHANH-3) và khoá splash.chamAm; góc trên trái chỉ còn viên vàng hình loa: loa gạch khi chưa phát, loa có sóng khi đang phát.
2. Chạm bất kỳ chỗ nào (kể cả hình loa) = phát tiếng; "Bỏ qua" / tự vào giữ nguyên.
## Phạm vi
src/components/ManDau.jsx
src/noiDung/nd/khungChung.js
src/giaoDien/giaoDien.css
cong_cu/thu_KHAMTHANH1.js
viec/KH-AMTHANH-4/phieu.md
viec/KH-AMTHANH-4/bang_chung_do.txt
viec/KH-AMTHANH-4/trang_thai.md
viec/KH-AMTHANH-4/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHAMTHANH1.js — luật mới 08:11: A4 kiểm chỉ hình loa, không chữ, khoá splash.chamAm bỏ. Đỏ trên main (tĩnh 5/1, Chromium 20/2), xanh trên nhánh.
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `node cong_cu/thu_KHAMTHANH1.js` xanh. Ảnh 390: so_anh/man_mo_loa.png (trước / sau khi chạm).
- Không thêm chữ mới (bỏ 1 khoá).
- Thử tay: mở App lần đầu trong ngày → góc trên trái hình loa gạch → chạm bất kỳ chỗ nào → nghe nhạc, loa có sóng.
## Câu hỏi
(không)
