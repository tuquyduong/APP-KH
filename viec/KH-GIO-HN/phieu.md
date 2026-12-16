# KH-GIO-HN — "Hôm nay 07:00 – 18:00" (không hiện ngày giờ đầy đủ) ở /ve-tu-quy-duong và chân trang
<!-- Việc thường [Th] — sửa lỗi. Chat Thông báo website kiểm 14.12 10:55 (`KIEM_CUOI_CONGBO_14122026.md` mục 4): /ve-tu-quy-duong hiện
     "Hôm nay 2026-12-14T07:00:00 – 2026-12-14T18:00:00" — người duyệt Bộ Công Thương sẽ thấy. Hợp đồng: `hom_nay.dong` là giờ đóng THẬT (qua nửa đêm là ngày hôm sau)
     → POS trả dạng ngày giờ đầy đủ; App phải tự lấy HH:mm (như `gioPhut` của Giờ vàng). -->
## Mục tiêu
`dungGioHomNay()` (src/components/PhapLy.jsx — dùng chung chân trang + trang Về Tứ Quý Đường) trả `{ mo, dong }` dạng HH:mm từ cả hai dạng POS ("07:00" và "2026-12-14T07:00:00");
không đọc được giờ → null (ẩn dòng, không bịa). Dùng lại `gioPhut` (src/gioVang.js). Kèm: mô tả công tắc /admin `hien.vt.nap` nói đúng chỗ nó ẩn (Ví + Ưu đãi + Menu).
## Phạm vi
viec/KH-GIO-HN/phieu.md
viec/KH-GIO-HN/bang_chung_do.txt
viec/KH-GIO-HN/trang_thai.md
src/components/PhapLy.jsx
src/noiDung/nd/viTien.js
cong_cu/thu_KHGIOHN.js
## Nghiệm thu
- Không giao diện mới, không khoá mới. Thử tay: tuquyduong.com/ve-tu-quy-duong → dòng Giờ mở cửa "Hôm nay 07:00 – 18:00".
