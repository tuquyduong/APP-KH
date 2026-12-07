# KH-CAT-ANH-1 — cắt ảnh món lệch xuống 3/4 (chat App KH tự làm, 07.12.2026 18:25)
Chủ quán 18:06: ảnh thẻ món che ly (sản phẩm chính). App ĐÃ cắt giữa (`object-position:center`); bộ ảnh món của quán có ly ở phần dưới → khung dẹt mất nửa ly.
Demo thật (so_anh/) giữa ↔ 75% — chủ quán 18:21 "Lệch 3/4 ok".
- `src/giaoDien/topping.css` `.anh-pos` → `object-position:center 75%` (thẻ món Menu / Trang chủ / gợi ý, ảnh lớn Trang món). Ảnh vuông nhỏ (Ưu đãi nhiều nhất 60 px) không đổi (khung vuông).
- Kiểm: tĩnh 117 đạt; build; thu_KHTOPPING1 158 đạt (C6 siết: 75%).
- Thử tay: tải lại tuquyduong.com/menu → ly trà thấy trọn trong thẻ.
