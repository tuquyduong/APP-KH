# KH-THE-ANH-2 — Khung −% thẻ hạng lệch lên trên: phóng ảnh vuông cho thẻ phủ kín khung (chủ quán 10.12 08:02, chat tự làm)
- Lý do (đo trên tuquyduong.com/menu/the-thanh-vien bằng Chrome 10.12): ảnh thẻ của POS là ảnh VUÔNG 420×420, thẻ nằm giữa nền kem (x 14–405, y 92–339).
  App phủ thẳng (object-fit: cover) vào khung 85,6:54 → quanh thẻ lộ viền kem ~12 px, hàng logo bị đẩy xuống, khung −% (top 6cqw) trông lệch lên trên so với mẫu.
- Sửa: `src/khungThe.js` (mới) — `timKhungThe` tìm hình thẻ giữa nền trơn (4 góc cùng màu, tỉ lệ 1,45–1,75, rộng ≥ 60% ảnh), `kieuKhungThe` đổi ra kiểu cqw cho <img>
  (thẻ trong ảnh phủ đúng bề ngang khung, nền ra ngoài bị cắt); hook `dungKhungThe` đọc điểm ảnh bằng Image + canvas (không fetch — K1). Ảnh đã đúng khung / đọc không được → cover như cũ.
  `TheHoiVien.jsx`: chỉ thẻ lớn dùng kiểu cắt. Vị trí khung −% GIỮ NGUYÊN (top 6cqw, right 6,4cqw): sau khi phủ kín, tâm hàng logo ≈ 33 px, tâm khung ≈ 35 px trên thẻ 365×230 — khớp mẫu.
- Không thêm chữ / ảnh / khối cho khách → không có khoá danh mục mới.
- Kiểm (Chromium, máy chat): thu_KHTHEANH2 25/0 (360 · 390 · 430, ảnh vuông thử `the_vuong.png`) · KHTHEANH1 40/0 · KHTHE1 91/0 · KHUI3b 176/0 · bộ kiểm 125/0 · build xanh.
  Code gốc (chưa có khungThe.js): thu_KHTHEANH2 không nạp được hàm → hỏng hết phần A.
- Ảnh: `so_anh/the_vang_{360,390,430}.png`.
- Thử tay: Menu › Thẻ thành viên — thẻ Vàng / Kim Cương phủ kín khung (không còn viền kem quanh thẻ), khung −% ngang hàng logo "TỨ QUÝ ĐƯỜNG".
SỐ CA cong_cu/thu_KHTHEANH2.js: 11
- Soát độc lập + sửa: xem viec/KH-MENU-HL/trang_thai.md mục "Soát độc lập".
