# KH-BILL-MAU — ảnh "mã nằm ở đâu trên hoá đơn" ở màn Nhập mã hoá đơn (/nhapma)
<!-- Việc thường [Th] (giao diện). Thư TRA_LOI_APPKH_GUI_POS_18122026 "Nhờ POS: ảnh bill mẫu"; chủ quán gửi ảnh POS in 18.12 14:23 (bill HD0002, khung đỏ quanh ô MÃ NHẬN ĐIỂM). -->
## Mục tiêu
1. Màn /nhapma (trạng thái nhập, chưa có kết quả) hiện dưới nút "Nhận điểm": dòng chữ "Mã nằm ở đâu?" + ảnh bill mẫu có khung đỏ quanh ô mã.
2. Ảnh `public/anh/bill-mau.webp` từ ảnh chủ quán gửi; MÃ THẬT in trên bill (còn hạn tới 19/12) thay bằng mã mẫu 4821 7730 (= chữ gợi ý trong ô) — không công bố mã dùng được.
3. Mọi thứ mới sửa được ở /admin (§11): ảnh `nmb.anhBill` (loại anh), chữ `nmb.anhBill.t` + `nmb.anhBill.p`, công tắc `hien.nmb.anhBill`; nhóm "Nhập mã hoá đơn" (đã gắn manNhom).
4. Ảnh giữ tỉ lệ (không méo) ở 360 / 390 / 430; không đổi luồng gửi mã.
## Phạm vi
viec/KH-BILL-MAU/phieu.md
viec/KH-BILL-MAU/bang_chung_do.txt
viec/KH-BILL-MAU/trang_thai.md
viec/KH-BILL-MAU/doi_chieu_demo.md
viec/KH-BILL-MAU/so_anh/
public/anh/bill-mau.webp
src/pages/NhapMaBill.jsx
src/giaoDien/nhap_ma.css
src/noiDung/nd/nhapMa.js
cong_cu/thu_KHBILLMAU.js
## Nghiệm thu
- A1 /nhapma có khối ảnh bill (img src = ndAnh('nmb.anhBill'), data-nd) + 2 dòng chữ có data-nd; công tắc hien.nmb.anhBill tắt → khối ẩn.
- A2 danh mục có 4 khoá mới (anh có macDinh trỏ tệp có thật trong public/anh), kiemDanhMuc sạch; mục mới tới được ở /admin: Đi tới màn → "Nhập mã hoá đơn" → Chữ của màn này / Tìm chữ.
- A3 ảnh không còn mã thật của bill gửi (kiểm bằng mắt + ghi ở trang_thai); thẻ kết quả (sau khi nhận mã) KHÔNG hiện ảnh.
- A4 Chromium 360/390/430: ảnh hiện, tỉ lệ đúng (naturalW/naturalH ≈ khung), không tràn ngang; ảnh vào so_anh/.
- A5 npm test + cổng ĐẠT.
## Thao tác chủ quán thử tay
1. Mở tuquyduong.com/nhapma trên điện thoại → dưới nút "Nhận điểm" thấy ảnh hoá đơn, khung đỏ ở ô mã.
2. /admin › Chế độ sửa › Đi tới màn "Nhập mã hoá đơn" → thấy ✎ ở ảnh và hai dòng chữ.
