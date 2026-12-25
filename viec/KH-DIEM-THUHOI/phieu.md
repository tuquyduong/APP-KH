# KH-DIEM-THUHOI — Dòng "Điểm quán thu lại" (POS KH-THEM-TT-1, thư POS 25.12) vào khối Điểm của Chi tiết đơn
<!-- Việc thường [Th] (chỉ hiện — App không tính điểm). Model: Opus (chat làm thẳng). Chủ quán 25.12 07:43: "Đọc và làm theo luôn". -->
## Mục tiêu
Thư `THONG_BAO_POS_GUI_APPKH_25122026` mục 1: POS sắp thêm dòng `hoa_don[]` `{ loai: "diem_thu_hoi", trai: "Điểm quán thu lại", phai: "-12", ghi_chu: "Đã trừ trong điểm của đơn này" }`
ngay trước "Điểm hiện có"; nhờ App chụp bill 390 px cho chủ quán xem trước khi POS gộp.
Chụp App đang chạy: Theo dõi đơn (tờ quầy) hiện ổn; Chi tiết đơn đưa dòng lạ vào khối THANH TOÁN, mất ghi chú → trông như tiền −12. Sửa:
1. `diem_thu_hoi` thuộc nhóm điểm (hoaDon.js) → khối Điểm, dưới "Điểm đơn này", kèm ghi chú POS.
2. Dòng này là giải thích: chữ nhỏ, màu nhạt (không vàng như số điểm cộng). Số giữ NGUYÊN chữ POS; App không trừ thêm.
## Phạm vi
src/hoaDon.js
src/pages/Don.jsx
cong_cu/thu_KHCTDON.js
thiet_ke/trao_doi/TRA_LOI_APPKH_GUI_POS_25122026.md
viec/KH-DIEM-THUHOI/phieu.md
viec/KH-DIEM-THUHOI/bang_chung_do.txt
viec/KH-DIEM-THUHOI/trang_thai.md
viec/KH-DIEM-THUHOI/so_anh/*
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
- cong_cu/thu_KHCTDON.js — thêm B7 (hàm thuần: nhóm / khối của diem_thu_hoi) và C21 (trình duyệt: dòng ở khối Điểm, có ghi chú, chữ nhỏ); ca cũ giữ nguyên. Gốc: tĩnh 47/1, Chromium 144/2.
## Nghiệm thu
- `node cong_cu/thu_KHCTDON.js` xanh (tĩnh + Chromium).
- Ảnh so trước / sau 390 px: so_anh/bill_diem_thu_lai_390.png (dữ liệu mẫu).
- Không thêm chữ / khoá mới (chữ dòng là chữ POS, đã có khoá hd.dong / dh.ct.diem.so).
- Thử tay (khi POS gộp): Tài khoản › Lịch sử đơn → đơn có điểm bị thu lại: dòng "Điểm quán thu lại" nằm dưới "Điểm đơn này", không ở Thanh toán.
## Câu hỏi
(không)
