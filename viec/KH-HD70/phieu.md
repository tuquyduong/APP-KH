# KH-HD70 — Nối hợp đồng POS v70 (KH-THEM-TT-1): đơn đủ thông tin như thiết kế, giá đợt tách Giờ vàng
<!-- Việc thường [Th] — App chỉ hiển thị số / chữ POS trả. Chủ quán duyệt phiếu POS gom các trường này 24.12 19:10 (sổ quyết định); thiết kế 3 màn duyệt 20.12. -->
## Mục tiêu
1. Chép hợp đồng v70 vào `thiet_ke/HOP_DONG_API_KH.md` (từng byte, `viec/KH-HD70/hop_dong_v70.md`) — CHỈ khi POS đã gộp vào main.
2. Chi tiết đơn: "Giao tới" có người nhận + SĐT POS đã che; khối Quán đã hoàn có "Bạn đã trả thực" (`da_tra_sau_hoan`, không hiện ở đơn đã huỷ); nhãn ưu đãi dưới tên món (`nhan_uu_dai`; topping cùng nhãn với ly thì không lặp).
3. `uu_dai_dot`: ngoài tab Giờ vàng dùng nguyên giá đợt + % theo hạng của POS (hội viên lại thấy −% và món quay lại "Ưu đãi nhiều nhất" khi Giờ vàng đang thắng đợt). POS cũ → đường cũ.
4. `diem_thu_hoi`: App đã có (KH-DIEM-THUHOI) — chỉ kiểm.
## Phạm vi
thiet_ke/HOP_DONG_API_KH.md
src/giaHang.js
thiet_ke/QUYET_DINH_APPKH.md
src/giaoHang.js
src/hoaDon.js
src/pages/Don.jsx
src/giaoDien/chi_tiet_don.css
src/noiDung/nd/donHang.js
src/kiemKhop/canTuPos.js
cong_cu/thu_KHHD70.js
thiet_ke/trao_doi/*
viec/KH-HD70/*
viec/KH-HD70/so_anh/*
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `node cong_cu/thu_KHHD70.js` xanh; ĐỎ trên main. `thu_KHCTDON` (có Chromium), `npm test`, `--day-du`, cổng xanh.
- Ảnh 360 / 390 / 430 ở so_anh/ khớp thiết kế duyệt (dữ liệu mẫu, không phải số thật).
- Mọi chữ mới có khoá + `data-nd`, sửa được ở /admin: `dh.ct.traThuc`; mục khoá POS `dh.nguoiNhan`. Tới được: Chữ của màn này / Tìm chữ.
## Câu hỏi
(không)
