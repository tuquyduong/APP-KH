# KH-DIP-4 — bảng điều khiển Áo App (/admin/ao)
<!-- Việc thường [Th] (giao diện quản trị). Chủ quán duyệt bản bấm thử "Bảng điều khiển Áo App" 28.12.2026 12:46 "Bảng điều khiển ok triển khai"; 13:17 thêm "nút preview trong bảng điều khiển để thấy áo chạy có animation thật". Làm trên nền KH-DIP-3. Model: Opus. -->
## Mục tiêu
1. Trang riêng cho áo: khách đang thấy áo nào, áo kế tiếp; mặc áo khác ngay / về theo lịch; lịch áo có nút gạt; nhắc áo chưa đặt ngày, chưa có ảnh.
2. Mỗi áo (21 dịp có sẵn, Tết, Tết Dương, áo quán tự thêm): đổi ngày (dịp App tự tính ngày: đổi "mặc sớm hơn"), báo trùng ngày, "Ưu tiên áo này", lời chúc, chữ thường hoặc băng rôn đỏ / vàng, màu, bảy kiểu chuyển động + đứng yên, nhiều mẫu hình, đổi từng hình trong tám hình.
3. Làm áo mới ba bước: tên + ngày → ba ảnh (App tự cắt thành tám hình) → xem lại. Bộ hình có kích thước và câu lệnh vẽ tự điền tên dịp.
4. "Xem chạy thật": mở đúng App khách trong một khung, mặc áo đang sửa, chưa cần đăng; mọi lệnh ghi trong khung bị chặn.
5. Mọi thay đổi tự lưu nháp; "Đăng cho khách" kể từng thay đổi, dùng chung nút và luật hẹn giờ của /admin (`DangNoiDung.jsx`).
6. Chưa đổi gì trên bảng thì App mặc áo y như KH-DIP-3.
## Phạm vi
cong_cu/thu_KHDIP4.js
cong_cu/thu_KHIOSWEB4.js
cong_cu/thu_KHTET1.js
kiem_tra_truoc_khi_giao.js
src/duongDan.js
src/pages/QuanTri.jsx
public/anh/dip/bang_ron_do.webp
public/anh/dip/bang_ron_vang.webp
src/anhAo.js
src/aoApp.js
src/components/AoChay.jsx
src/components/AoHinh.jsx
src/components/AoMoi.jsx
src/components/AoSua.jsx
src/components/AoXem.jsx
src/components/BangRon.jsx
src/components/DipLe.jsx
src/components/DipSua.jsx
src/components/ManDau.jsx
src/dipLe.js
src/giaoDien/bang_ron.css
src/giaoDien/dip_tet.css
src/giaoDien/quan_tri_ao.css
src/khoAo.js
src/noiDung/aoApp.js
src/noiDung/cauLenhVe.js
src/noiDung/nd/dipCoSan.js
src/noiDung/nd/khungChung.js
src/pages/QuanTriAo.jsx
src/tachHinh.js
src/xemAo.js
public/dip-le.json
cong_cu/tao_lich_dip.js
thiet_ke/QUYET_DINH_APPKH.md
viec/KH-DIP-4/*
viec/KH-DIP-4/so_anh/*
viec/KH-DIP-4/nguon/*
viec/KH-DIP-5/*
viec/KH-DIP-5/hinh/*
## Bài cũ đổi theo luật mới
cong_cu/thu_KHTET1.js — A5 tìm đúng tên hàm mới (`aoCuaNgay(bo, hom)`); luật giữ nguyên: ngày theo giờ POS, không `new Date` (đỏ trên gốc)
cong_cu/thu_KHIOSWEB4.js — hai ca A3 bỏ qua `quan_tri_ao.css` (trang /admin, App iPhone không mở được, cùng lý do với `che_do_sua.css`); bù bằng một ca A3 mới canh riêng tệp đó (đỏ trên gốc)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- thu_KHDIP4 (mới) xanh, tĩnh + Chromium; KHDIP3, KHDIPLE, KHTET1, KHADMIN1, 2, 3A, 3B, KHHEN1 xanh; `--day-du`, cổng xanh.
- Khoá mới, sửa ở /admin/ao, vẫn tìm được ở "Tìm chữ" của Chế độ sửa: `dip.<mã>.dat`, `dip.<mã>.mauThem`, `dip.<mã>.anhKhach`, `dip.duongLich.dat`, `dip.macNgay`; `dip.ds` thêm trường (được thiếu nên danh sách cũ không hỏng).
- Chữ của trang quản trị ở một chỗ `src/noiDung/aoApp.js` (cùng luật với `quanTri.js`: cho người quản trị, không vào danh mục nội dung khách).
- Thử tay: /admin → Áo App → chạm một áo → Xem chạy thật.
## Câu hỏi
(không) — App KH đã áp bản vá khi gộp 28.12 (thêm hai tệp vào Phạm vi). Tuyến `/admin/ao` và ô vào ở /admin thuộc tệp của chat App KH: `viec/KH-DIP-4/noi_vao_admin.patch`, thư `YEU_CAU_AODIPLE_GUI_APPKH_28122026.md`.
