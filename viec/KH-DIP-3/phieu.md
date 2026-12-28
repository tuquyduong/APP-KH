# KH-DIP-3 — Áo dịp lễ 2027: 21 dịp có sẵn, tự thay theo ngày
<!-- Việc thường [Th] (giao diện). Chủ quán duyệt hình + chuyển động ở trang "Duyệt áo dịp lễ 2027": 27.12.2026 12:46 "Ổn rồi", 13:40 "Các phần còn lại ok" (22/12 dùng mẫu ba chú bộ đội). Model: Opus. -->
## Mục tiêu
1. 21 dịp có sẵn trong App, tự mặc áo đúng ngày, năm nào cũng tự tính: Ông Táo, Valentine, Rằm tháng Giêng, Thầy thuốc, 8/3, Giỗ Tổ, 30/4, Ngày của Mẹ (Chủ nhật thứ hai tháng 5), Thiếu nhi, Đoan Ngọ, Ngày của Bố (Chủ nhật thứ ba tháng 6), Gia đình, Vu Lan, 2/9, Trung thu, 20/10, Halloween, 20/11, Noel, 22/12, ngày sale (ngày trùng tháng, App tự viết số).
2. Mỗi dịp: màn mở dọc + ngang, ảnh lớn Trang chủ, hình góc, hình thẻ, hình trên nút Trang chủ và nút khác, màu áo, lời chúc, kiểu chuyển động riêng — như phim đã duyệt.
3. Ngày sale MẶC ĐỊNH TẮT: chỉ bật khi quán có chương trình thật (khỏi báo sale khi không giảm giá).
4. Tết Dương lịch: thêm hình Hồ Gươm, công tắc `dip.duongLich.hoGuom` MẶC ĐỊNH BẬT — chủ quán chọn Hồ Gươm 28.12.2026 13:10; tắt ở /admin thì về áo đỏ son.
5. Tệp lịch tĩnh `public/dip-le.json` cho màn khách ở quầy (POS đọc).
6. Áo Tết và dịp chủ quán tự thêm: không đổi.
## Phạm vi
src/dipLe.js
src/components/DipLe.jsx
src/components/DipSua.jsx
src/components/BannerHomNay.jsx
src/giaoDien/dip_tet.css
src/noiDung/quanTri.js
src/noiDung/nd/khungChung.js
src/noiDung/nd/dipCoSan.js
public/anh/dip/*
public/dip-le.json
cong_cu/tao_lich_dip.js
cong_cu/thu_KHDIPLE.js
cong_cu/thu_KHTET1.js
cong_cu/thu_KHADMIN1.js
cong_cu/thu_KHDIP3.js
kiem_tra_truoc_khi_giao.js
thiet_ke/QUYET_DINH_APPKH.md
viec/KH-DIP-3/*
viec/KH-DIP-3/so_anh/*
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
cong_cu/thu_KHDIPLE.js — ngày mặc định của ca "ngày thường" 25/12 → 28/12 (25/12 nay là Noel có áo)
cong_cu/thu_KHTET1.js — ca "ngoài Tết" và ngày mặc định 25/12 → 28/12 (cùng lý do)
cong_cu/thu_KHADMIN1.js — dời ngày thử 30/10 → 26/10 (30/10 nay là Halloween có áo, lời chào đổi khoá sửa); không đổi ca nào
## Nghiệm thu
- thu_KHDIP3 (mới), thu_KHDIPLE, thu_KHTET1 xanh (tĩnh + Chromium); `--day-du`, cổng xanh.
- `kiem_tra_truoc_khi_giao.js`: CHỈ thêm màu và cho phông EB Garamond (đã có của App) dùng ở dip_tet.css, trong `DUYET_NGOAI_DEMO`.
- Mọi thứ mới có khoá, sửa được ở /admin, nhóm "Khung chung" (Chữ của màn này / Tìm chữ bằng tên dịp): `hien.dip.<mã>`, `dip.<mã>.{chuc,nho,nhan,anhMo,anhNgang,anhLon,anhGoc,anhThe,anhNha,anhKhac}`, `hien.dip.anhLon`, `dip.duongLich.hoGuom`.
- Thử tay: mở App ngày 13/02/2027 → áo Valentine.
## Câu hỏi
(không)
