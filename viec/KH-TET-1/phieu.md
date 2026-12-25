# KH-TET-1 — Áo Tết Đinh Mùi (tự bật theo lịch âm, 9 chỗ khoác áo, sửa được ở /admin)
<!-- Việc thường [Th] (giao diện). Chủ quán 24.12 20:08 (làm Tết trước, mức Vừa), 20:34 (giữ cả 9 chỗ), 20:48 ("2 mẫu đầu ok"), 25.12 08:23 ("làm tất cả những việc bạn có thể"). Model: Opus. -->
## Mục tiêu
1. Tự bật từ 23 tháng Chạp đến hết mùng 10 tháng Giêng (âm lịch, ngày theo giờ POS); công tắc "tự theo lịch" (mặc định bật) + "Bật ngay" (xem trước, mặc định tắt) ở /admin.
2. 9 chỗ (bản dùng thử chủ quán duyệt), mỗi chỗ một công tắc bật sẵn: màn mở (ảnh Canva mẫu B đỏ son, lời chúc "Chúc Mừng Năm Mới · Xuân {năm}"), cành mai góc mọi màn,
   lời chúc dưới lời chào Trang chủ, khung vàng + nhãn "Tết {năm}" ở banner, bông mai thẻ hội viên, nền ửng đỏ – vàng, cánh mai rơi (chỉ Trang chủ, tắt khi máy giảm chuyển động),
   thanh tab viền vàng, nút chính đỏ son chữ vàng.
3. Mẫu A (thuỷ mặc) chọn bằng công tắc "màn mở dùng mẫu A". Mọi ảnh / chữ sửa được ở /admin. Không đổi bố cục, giá, chữ chính.
## Phạm vi
src/dipLe.js
src/components/DipLe.jsx
src/components/ManDau.jsx
src/components/TheMoi.jsx
src/pages/TrangChu.jsx
src/App.jsx
src/giaoDien/dip_tet.css
src/noiDung/nd/khungChung.js
public/anh/tet/*
kiem_tra_truoc_khi_giao.js
cong_cu/thu_KHTET1.js
CLAUDE.md
thiet_ke/QUYET_DINH_APPKH.md
viec/KH-TET-1/phieu.md
viec/KH-TET-1/bang_chung_do.txt
viec/KH-TET-1/trang_thai.md
viec/KH-TET-1/so_anh/*
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `node cong_cu/thu_KHTET1.js` xanh (tĩnh + Chromium). Ảnh 390: so_anh/ao_tet_app.png (màn mở mẫu B · Trang chủ · Menu · Tài khoản, "Bật ngay", dữ liệu mẫu).
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin, nhóm "Khung chung" (tới được từ mọi màn: Chữ của màn này / Tìm chữ "Tết"): hien.dip.tet, dip.tet.batNgay, dip.tet.mauA,
  hien.dip.tet.{manMo,goc,chao,banner,the,nen,roi,tab,nut}, dip.tet.anh{ManMo,ManMoA,Goc,The,Canh}, dip.tet.{chuc,xuan,chao,nhan}.
- Màu ngoài demo: DUYET_NGOAI_DEMO, chỉ tệp dip_tet.css (CLAUDE.md §5 ghi ngoại lệ).
- Thử tay: /admin → Chế độ sửa → bật "Áo Tết: BẬT NGAY" → Cập nhật toàn bộ → mở App xem; xong tắt lại (App tự bật ngày 30/01/2027).
## Câu hỏi
- (không chặn) Màn mở dùng mẫu B (đề xuất); chủ quán muốn mẫu A thì bật "màn mở dùng mẫu A" ở /admin.
