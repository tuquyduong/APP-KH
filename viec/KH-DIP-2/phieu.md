# KH-DIP-2 — Áo Tết Dương lịch (dùng áo đỏ son đã chốt) + màn mở phủ kín màn rộng
<!-- Việc thường [Th] (giao diện). Chủ quán 26.12.2026 13:19: "C Dùng luôn áo Tết đỏ son đã chốt", "Đồng ý phủ kín". Model: Opus. -->
## Mục tiêu
1. Tết Dương lịch: 30/12 → hết 02/01, hằng năm, App tự mặc áo Tết đỏ son (cùng ảnh, cùng 9 công tắc của áo Tết). Chữ riêng, KHÔNG nhắc năm âm: màn mở "Chúc Mừng Năm Mới", Trang chủ "Chúc Mừng Năm Mới — Bình an, khoẻ mạnh", nhãn "Năm mới". Tắt được ở /admin.
2. Màn mở có áo phủ kín màn từ 600 px trở lên (máy tính bảng dọc / ngang, máy tính): màn ngang dùng nền ngang, màn dọc dùng nền dọc; logo, tên quán, lời chúc ở giữa, vừa chiều cao.
3. Dịp chưa có nền ngang (mẫu A, dịp chủ quán tự thêm): ảnh dọc nguyên vẹn ở giữa, hai bên là chính ảnh đó làm mờ — không còn mảng màu lệch.
4. Điện thoại dọc không đổi.
## Phạm vi
src/dipLe.js
src/components/DipLe.jsx
src/components/DipSua.jsx
src/giaoDien/dip_tet.css
src/noiDung/quanTri.js
src/noiDung/nd/khungChung.js
public/anh/tet/*
cong_cu/thu_KHDIPLE.js
cong_cu/thu_KHTET1.js
thiet_ke/QUYET_DINH_APPKH.md
viec/KH-DIP-2/*
viec/KH-DIP-2/so_anh/*
## Bài cũ đổi theo luật mới
cong_cu/thu_KHTET1.js — D3: màn rộng ảnh nằm trong cột giữa → phủ kín màn (chủ quán 26.12 13:19)
cong_cu/thu_KHDIPLE.js — bỏ J0 (KH-THU-TONG-2: hai bên màn mở lấy màu áo) vì nền nay phủ kín, không còn hai bên; J6–J8 thay thế
## Bài thử cũ sửa
(không)
## Nghiệm thu
- thu_KHDIPLE, thu_KHTET1 xanh (tĩnh + Chromium); `--day-du`, cổng xanh.
- Mọi thứ mới có khoá, sửa được ở /admin, nhóm "Khung chung" (Chữ của màn này / Tìm chữ "Tết Dương lịch"): `hien.dip.duongLich`, `dip.duongLich.chuc`, `dip.duongLich.chao`, `dip.duongLich.nhan`, `dip.tet.anhNgang`.
- Thử tay: mở App từ 30/12 → màn mở đỏ son, Trang chủ có mai, chữ "Năm mới"; mở trên máy tính bảng → nền phủ kín.
## Câu hỏi
(không)
