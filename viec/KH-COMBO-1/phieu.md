# KH-COMBO-1 — bán combo trên App (hợp đồng v74)
<!-- Việc thường [Th]: App chỉ hiện và gửi lựa chọn, tiền do quầy tính. Chủ quán duyệt trang bấm thử combo bản 2: 28.12 13:06 (1A 2A 3A), 13:15 "Combo ok", dặn ảnh món co vừa khung, không cắt góc. -->
## Mục tiêu
1. Menu: khối "Combo" ở ĐẦU Menu (màn mở đầu, nhóm "Tất cả", ô / nhóm "Combo"); tìm tên cũng ra combo. Trang Ưu đãi có khối "Combo". Không combo nào chạy → ẩn hết.
2. Màn combo `/combo/<tên>`: mỗi ô hiện sẵn mọi món đổi được, "+…đ" khi đổi thêm tiền, topping từng món như món lẻ, món mua kèm, ghi chú, số lượng. Cỡ cố định theo lựa chọn.
3. Giỏ, Thanh toán, Theo dõi đơn, Chi tiết đơn, Đặt lại: dòng combo ghi rõ từng món. Các bước y như đơn thường.
4. Ảnh món trong combo hiện TRỌN ảnh, không cắt.
5. App KHÔNG tính tiền phải trả: số phải trả luôn từ `POST /gio/bao-gia`. Giá trên thẻ / dòng giỏ chỉ để hình dung (giá quầy gửi + chênh + topping). Gửi đủ mọi ô, không gửi giá.
## Phạm vi
src/combo.js
src/gio.js
src/datDon.js
src/menuLuu.js
src/giaHang.js
src/duongDan.js
src/App.jsx
src/dungMenu.js
src/pages/Combo.jsx
src/pages/Menu.jsx
src/pages/GioHang.jsx
src/pages/ThanhToan.jsx
src/pages/TheoDoiDon.jsx
src/pages/Don.jsx
src/pages/UuDai.jsx
src/pages/TrangMon.jsx
src/components/ComboO.jsx
src/components/CheDoSua.jsx
src/components/ChonTopping.jsx
src/giaoDien/combo.css
src/giaoDien/man_rong.css
src/noiDung/nd/combo.js
src/noiDung/nd/index.js
src/noiDung/manNhom.js
src/noiDung/quanTri.js
src/kiemKhop/canTuPos.js
cong_cu/no_chu_cung.txt
cong_cu/thu_KHCOMBO1.js
cong_cu/thu_KHANHMINHHOA.js
cong_cu/thu_KHHD56.js
cong_cu/thu_KHUUDAIGON.js
viec/KH-THU-TONG-1/pos_gia.js
viec/KH-COMBO-1/*
viec/KH-COMBO-1/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHANHMINHHOA.js — A5: màn combo cũng dùng dòng "Hình ảnh minh hoạ"
- cong_cu/thu_KHHD56.js — B3: "Đặt lại" nối bằng `themDong` (món lẻ và combo chung một đường), kiểm luôn cỡ còn nguyên
- cong_cu/thu_KHUUDAIGON.js — C4: khối Combo đứng trước hàng tab Ưu đãi; D6: màn combo cũng làm mới menu ngầm
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `thu_KHCOMBO1` đỏ trên gốc, xanh sau vá. Có ca: đọc menu thiếu / hỏng trường, gửi đủ mọi ô, không gửi giá, hai lựa chọn khác nhau thành hai dòng, giỏ cũ giữ nguyên, món trong combo hết hàng, combo tắt giữa chừng, đặt lại, dọn giỏ sau khi trả, luồng thật Menu → Chọn món → Giỏ → Thanh toán → QR → Đã trả ở 320 / 360 / 390 / 1180.
- Bài cũ của giỏ, đặt đơn, Menu, Ưu đãi, Chi tiết đơn xanh. `--day-du`, hai cổng xanh.
- Ảnh món trong combo: trọn ảnh trong khung vuông (ảnh quán là ảnh vuông), bốn góc ảnh không bị góc bo của khung xén (đo trong Chromium).
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: nhóm "Combo" (`cb.*`), ẩn / hiện `hien.menu.combo`, `hien.ud.combo`. Tới được: Đi tới màn → Chữ của màn này / Tìm chữ. Tên, giá, ảnh combo là của quầy (khoá).
## Câu hỏi
(không)
## Phát hiện
- Bài KHUI4 (2 ca A3 /uudai), KHCT1, KHVC2 đỏ khi có Chromium trên cả bản gốc, không do việc này.
- Giá từ 7 chữ số: bảng giá hạng lớn (`BacGiaChiTiet`) tràn mép ở 320 px, có sẵn từ Trang món.
