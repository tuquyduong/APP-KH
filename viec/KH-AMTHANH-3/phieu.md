# KH-AMTHANH-3 — Màn mở: nhãn mời "Chạm để nghe nhạc" ở chỗ nút âm thanh cũ (chủ quán 25.12 07:49)
<!-- Việc thường [Th] (giao diện). Tiếp KH-AMTHANH-2. Model: Opus (chat làm thẳng). -->
## Mục tiêu
Chủ quán 25.12 07:49: thay chữ "âm thanh" bằng lời mời chạm, gọn, khuyến khích khách chạm cho lên tiếng.
1. Góc trên trái màn mở (chỗ nút âm thanh cũ của demo, cùng kiểu viên thuốc vàng): loa gạch + "Chạm để nghe nhạc". KHÔNG phải nút (chạm đâu cũng phát — kể cả chạm vào nhãn).
2. Đang phát → chỉ còn biểu tượng loa (kiểu `.e3-snd.playing` của demo). Chữ là khoá `splash.chamAm` (sửa được ở /admin, tối đa 24 ký tự).
3. Giữ nguyên: chạm chỉ phát tiếng, "Bỏ qua" / tự vào sau ~6 giây.
## Phạm vi
src/components/ManDau.jsx
src/noiDung/nd/khungChung.js
src/giaoDien/man_rong.css
cong_cu/thu_KHAMTHANH1.js
viec/KH-AMTHANH-3/phieu.md
viec/KH-AMTHANH-3/bang_chung_do.txt
viec/KH-AMTHANH-3/trang_thai.md
viec/KH-AMTHANH-3/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHAMTHANH1.js — luật mới 25.12 07:49: có nhãn mời chạm (thay "không còn ô .e3-snd"); thêm A4. Đỏ trên main (tĩnh 5/1, Chromium 14/2), xanh trên nhánh.
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `node cong_cu/thu_KHAMTHANH1.js` xanh. Ảnh 390: so_anh/man_mo_cham_nghe_nhac.png (trước / sau khi chạm).
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: `splash.chamAm` (nhóm màn mở; tới được: Đi tới màn → Chữ của màn này / Tìm chữ "nghe nhạc").
- Thử tay: mở App lần đầu trong ngày → góc trên trái "Chạm để nghe nhạc" → chạm → nghe nhạc, nhãn còn biểu tượng loa.
## Câu hỏi
(không)
