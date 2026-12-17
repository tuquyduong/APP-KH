# KH-HD58 — chép hợp đồng /api/kh v58 (POS #235 ANH-O-2 gộp 16.12 18:14, main 2ed8ddb6) + 3 việc đã hẹn + chữ chỉ đường POS mới (GIAO-DIEN-6)
<!-- Việc thường [Th]. Thư POS `THONG_BAO_POS_GUI_APPKH_16122026b.md`. App đọc 5 khoá từ KH-ANH-NHAN (13.12) — chỉ đổi hồ sơ / trang Kiểm khớp / chữ /admin. -->
## Mục tiêu
1. thiet_ke/HOP_DONG_API_KH.md = bản POS v58 (trùng từng byte viec/KH-HD58/hop_dong_v58.md).
2. Trang Kiểm khớp (src/kiemKhop/canTuPos.js): thêm mục `menu_o_dac_biet_v58` — `GET /menu` 5 khoá `o_co_dinh.ban_chay|moi|hot|dac_biet|uu_dai`.
3. Chữ chỉ đường mục 🔒 ở /admin theo POS thật (kiểm `client/src/pages/QuanLy/menu.js` POS main 06653ca): tab "Quản lý" nay là "Cài đặt" (GIAO-DIEN-6);
   ảnh 5 nhóm đặc biệt ở "Cài đặt › Cài đặt quán › Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)"; tên nhóm món ở Kho › Thiết lập › Món & công thức (GON-MENU-1).
4. src/menuLoc.js: chú thích "hẹn ANH-O-2, chưa gộp" → "v58".
## Phạm vi
viec/KH-HD58/phieu.md
viec/KH-HD58/hop_dong_v58.md
viec/KH-HD58/bang_chung_do.txt
viec/KH-HD58/trang_thai.md
thiet_ke/HOP_DONG_API_KH.md
src/kiemKhop/canTuPos.js
src/menuLoc.js
src/noiDung/nd/menu.js
src/noiDung/nd/doiQua.js
src/noiDung/nd/theHang.js
src/noiDung/nd/viTien.js
cong_cu/thu_KHHD58.js
cong_cu/thu_KHANHNHAN.js
cong_cu/thu_KHNHOM1.js
cong_cu/thu_KHDOTCO.js
cong_cu/thu_KHHD57.js
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: bản sửa ĐỎ trên gốc, xanh trên nhánh. -->
- cong_cu/thu_KHANHNHAN.js — C2 "hợp đồng chưa có 5 khoá hẹn" → luật v58: hợp đồng CÓ 5 khoá + menuLoc ghi v58.
- cong_cu/thu_KHNHOM1.js — B7 chỉ đường menu.nhom "POS › Quản lý › Giá bán & nhóm món" → "POS › Kho › Thiết lập › Món & công thức" (GON-MENU-1).
- cong_cu/thu_KHDOTCO.js — C1 chỉ đường mon.dot "POS › Quản lý › Khuyến mãi › Đợt giảm giá" → "POS › Cài đặt › Khuyến mãi › Đợt giảm giá" (GIAO-DIEN-6).
- cong_cu/thu_KHHD57.js — A1 "= bản chép v57 từng byte, phien_ban 57" → bản chép v57 còn nguyên + hợp đồng PHIEN_BAN ≥ 58 (như KH-HD57 đã làm với KHHD56).
## Nghiệm thu
- Không giao diện mới, không khoá mới (chỉ sửa chữ chỉ đường của mục 🔒 có sẵn).
