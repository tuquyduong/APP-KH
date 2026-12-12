# KH-HD56 — chép hợp đồng /api/kh v56 (POS main 62b965ac, PR #224 KH-CO-2) + giá ưu đãi từng cỡ, "Đặt lại" đúng cỡ
<!-- Việc thường [Th]: App chỉ HIỂN THỊ giá; tiền khách trả vẫn do POST /gio/bao-gia / POST /don của POS quyết. Hạn: trước 18:30 T7 12.12. -->
## Mục tiêu
thiet_ke/HOP_DONG_API_KH.md = bản POS v56 (trùng từng byte bản chép viec/KH-HD56/hop_dong_v56.md). Dùng hai trường mới của "Ghi chú v56":
(a) `GET /menu` `co[].uu_dai` (cùng dạng `uu_dai` của món, tính trên giá cỡ): Trang món / giỏ hiện giá ưu đãi ĐÚNG của cỡ khác Thường
(thay cho "không số" khi món có đợt / Giờ vàng) — giá gốc cỡ gạch + giá của khách + "−pt%". POS cũ (cỡ không có khoá `uu_dai`) → như trước.
(b) `GET /don/:ma` `mon[].co`: "Đặt lại" bỏ vào giỏ đúng cỡ khách đã chọn (cỡ quán đã ẩn → dòng giỏ có cảnh báo "Chọn lại cỡ" sẵn có). Tên dòng đơn đã có "(L)"
từ v55 (`mon[].ten`) nên màn chi tiết đơn không thêm chữ cỡ lần nữa.
(c) Lời 403 `CHUA_DONG_Y` của POS đổi câu (nêu cả Điều kiện giao dịch chung): App hiện nguyên câu POS (🔒 dy.pos); chữ dự phòng của App đã theo công tắc
BAT_DIEU_KIEN (loi.CHUA_DONG_Y / loi.CHUA_DONG_Y_DK) — không đổi chữ.
## Phạm vi
viec/KH-HD56/phieu.md
viec/KH-HD56/hop_dong_v56.md
viec/KH-HD56/bang_chung_do.txt
viec/KH-HD56/so_anh/**
viec/KH-HD56/doi_chieu_demo.md
thiet_ke/HOP_DONG_API_KH.md
src/giaHang.js
src/pages/TrangMon.jsx
src/datDon.js
src/App.jsx
src/components/ManDongY.jsx
viec/KH-THU-TONG-1/pos_gia.js
cong_cu/thu_KHHD56.js
cong_cu/thu_KHDOTCO.js
cong_cu/thu_KHHD47.js
cong_cu/thu_KHSODIACHI.js
## Cách làm
- giaHang.giaMotLy: cỡ khác Thường có khoá `uu_dai` (v56) → uuDaiChoKhach(cỡ, hạng) (dòng hạng khách, không thì `gia`); `uu_dai` null mà món không khuyến mãi → bảng giá cỡ;
  dữ liệu lệch (cỡ null mà món đang đợt / Giờ vàng, `uu_dai` sai dạng) → null (ẩn số). Cỡ không có khoá `uu_dai` (POS v55) → luật cũ.
- TrangMon: cỡ đang chọn có ưu đãi → hàng giá gạch (giá gốc CỠ ĐÓ) + nhãn "−pt%"; ô cỡ khác Thường hiện giá ưu đãi như ô Thường.
- datDon.monDatLai mang `co` (chuỗi) của dòng; App.datLai truyền `co` vào themMon (giỏ tự bỏ "thuong" / sai dạng).
- POS giả: cờ `tinh.coUuDai` (mặc định tắt — bài cũ chạy như trước) thêm `co[].uu_dai` + `mon[].co` ở đơn mẫu.
## Nghiệm thu
- A1 hợp đồng v56 trùng bản chép; còn Ghi chú v46–v48 (thu_KHHD47 A1, thu_KHSODIACHI P6).
- B1 giá cỡ Lớn trong đợt: vãng lai = `co[1].uu_dai.gia`, hạng Vàng = dòng hạng; Giờ vàng có `co[].uu_dai` → giá theo hạng; POS v55 (không khoá) → null như cũ.
- B2 Trang món chọn Lớn (POS v56): giá ưu đãi + giá gốc Lớn gạch + "−pt%"; nút Thêm theo giá ưu đãi Lớn; ô Lớn hiện giá ưu đãi.
- B3 "Đặt lại" đơn có dòng Lớn → giỏ có dòng `co: "lon"`; `co` null / thiếu → Thường (K5).
- C1 không chữ mới viết thẳng (K10 không tăng); không trường ngoài hợp đồng.
