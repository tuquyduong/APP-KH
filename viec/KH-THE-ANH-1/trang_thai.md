# KH-THE-ANH-1 — Thẻ hạng: ảnh POS hoàn chỉnh + khung −% · thẻ khách hàng đặc biệt (chủ quán 08.12 11:35, chat tự làm)
- Lý do: ảnh thẻ chat App KH tải lên POS 07.12 có sẵn chữ; App (HD-43) vẫn ghi chữ của mình lên ảnh → chữ hiện 2 lớp (ảnh chụp chủ quán 08.12 09:53).
- Chủ quán chốt: ảnh thẻ của POS là thẻ HOÀN CHỈNH; App chỉ thêm khung −% (số theo POS). Kiểu khung theo hạng: Vàng viên nâu đậm chữ vàng kem, Kim Cương viên trắng ánh xanh chữ xanh đậm
  (mẫu chủ quán gửi 11:32), hạng khác nền mờ chữ trắng như cũ. Ưu đãi chào mừng là mã voucher, không phải thẻ → không cần tên / hạn trên thẻ.
  Hạng chỉ cấp (Kim Cương) vẫn hiện ở Menu, xếp cuối, dưới ghi "Thẻ khách hàng đặc biệt · Không bán".
- `src/components/TheHoiVien.jsx`: có ảnh → `thv co-anh chi-anh` chỉ {ảnh}{khung %} (mọi chỗ dùng thẻ lớn: Menu, Ưu đãi, Hạng thành viên, Thanh toán, Chào mừng); không ảnh / ảnh lỗi → vẽ như cũ.
  `ban.khongBan` → thẻ tự vẽ bỏ "Giá thẻ / Từ …", câu đọc `menu.the.ariaKhongBan`.
- `src/giaHang.js` `hangMenuThe` (bán được + chỉ cấp có giảm cuối); `src/pages/Menu.jsx` dùng hàm này + nhãn `menu.the.khongBan` dưới thẻ chỉ cấp.
- CSS: `anh_pos.css` vị trí khung (không màu); `the_hoi_vien.css` màu khung Vàng / Kim Cương trên ảnh (màu sẵn có của thẻ — K9); `giaoDien.css` `.the-khong-ban`.
- Mục mới (Menu, tới được ở /admin › Chữ của màn này / Tìm chữ): `menu.the.khongBan`, `menu.the.ariaKhongBan`.
- Bài cũ sửa: thu_KHHD43 (A3 Menu / Ưu đãi: không còn chữ App trên ảnh, chỉ khung %), thu_KHTHE1 (E1 Menu dùng hangMenuThe; ô Thẻ có 2 thẻ: Vàng + Kim cương chỉ cấp).
- Kiểm (Chromium, máy chat): thu_KHTHEANH1 40/0 (360 · 390 · 430 + không ảnh) · KHHD43 68/0 · KHTHE1 91/0 · KHGD1 211/0 · KHTHE2 155/0 · KHHANG2 67/0 · KHNHANH1 231/0 · KHUI3d 177/0 · KHND3c 80/0.
  Code gốc: thu_KHTHEANH1 0 đạt · 10 hỏng (KHONG_TRINH_DUYET=1).
- Thử tay: Menu › Thẻ thành viên — mỗi thẻ là ảnh POS + khung % góc phải; Kim Cương cuối, dưới có "Thẻ khách hàng đặc biệt · Không bán"; đổi % ở POS → mở lại App thấy số mới.
SỐ CA cong_cu/thu_KHTHEANH1.js: 10
SỐ CA cong_cu/thu_KHHD43.js: 24
SỐ CA cong_cu/thu_KHTHE1.js: 78
