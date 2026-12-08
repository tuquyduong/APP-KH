# KH-GIAO-TK-2 — Tài khoản › Giao hàng theo cách A (chủ quán 08.12 07:21, chat tự làm)
- Vị trí KHOÁ như khối "Giao đến": "Đã xác định được vị trí giao hàng" · Bỏ vị trí · Lấy lại vị trí (+ Xem trên bản đồ khi vừa lấy). Mã Plus Code KHÔNG hiện cho khách (KH-MUA-4).
- Hai ô sửa được: "Số nhà, ngõ / ngách, tên đường" (khoá `hs.dc.nhan`, đổi chữ) + Phường / Xã (OPhuong của Giao tận nơi, xuất từ KhoiGiao.jsx).
- Lưu = `ghepDiaChi({ duong, phuong, ma })` (mã ĐẦU, cùng dạng đơn giao); đọc = `tachDiaChi`. Dán mã Google Maps vào ô số nhà → App tách thành vị trí.
- Chữ "Đã định vị" → "Đã xác định được vị trí giao hàng" ở cả Giao đến (`gh.da`, `gh.da.km`) — chủ quán dặn 07:19.
- Mục mới: `hs.dc.layLai`; `hs.dc.ma` đổi chữ. Tới được ở /admin: Đi tới màn Thông tin cá nhân → Chữ của màn này.
- Kiểm: thu_KHGIAOTK1 7 / 23 ca · KHMUA3 185/0 (sửa chữ mong đợi) · KHMUA4 58/0 · KHHOSO1 78/0 · KHND3c 80/0 · KHADMIN2 75/0 · KHGIAO2 96/0.
SỐ CA cong_cu/thu_KHGIAOTK1.js: 7
Thử tay: Tài khoản › Thông tin cá nhân › Giao hàng → bấm nút vị trí → thấy ô xanh "Đã xác định được vị trí giao hàng" (không thấy mã) → gõ số nhà, chọn Phường → Lưu địa chỉ.

## Sửa 08.12 07:45 (ảnh chủ quán 07:37–07:39)
- Hàng "Xem vị trí trên bản đồ ›" · "Lấy lại vị trí" lệch → bọc `.gh-da-nut` (flex, thẳng hàng; bài đo lệch ≤ 2px).
- Đã xác định vị trí → ẨN ô Phường / Xã + dòng "dán mã Google Maps" (đỡ rối; Phường đã lưu vẫn giữ trong địa chỉ) — ở cả Tài khoản và khối "Giao đến" khi đặt đơn.
- Bài cũ sửa: thu_KHMUA3 (B6/C3 chip có mã), thu_KHMUA4 (A3 đối chứng, A3 đã định vị) — mong đợi ô Phường ẩn thay vì có giá trị.
- Kiểm: KHGIAOTK1 25/0 · KHMUA3 185/0 · KHMUA4 58/0 · KHGIAO2 96/0 · KHTONG1 56/0.

## KH-GIAO-TK-3 — Ghi chú cho shipper (chủ quán 08.12 08:10, "như kiểu Grab")
- Tài khoản › Giao hàng thêm ô "Ghi chú cho shipper" (chữ mờ `hs.dc.ghiChu.goiY` "VD: Toà B tầng 5, gọi trước khi tới"). Tên ô dùng chung `gh.ghiChu` (đổi "tài xế" → "shipper" ở cả khối Giao đến).
- POS chưa có chỗ lưu ghi chú (chờ sổ địa chỉ SO-DIA-CHI-1, thư 08.12c) → lưu TRÊN MÁY `kh_ghi_chu_giao` (giaoHang.js; có trong KHOA_DU_LIEU của luuMay.js — Đăng xuất / khách khác xoá). Không gửi POS.
- Khối "Giao đến" khi đặt đơn điền sẵn ghi chú đã lưu (sửa được) → đi vào ghi_chu đơn như cũ.
- Kiểm: thu_KHGIAOTK1 9 / 30 ca · KHMUA3/4, KHGIAO2, KHIOSWEB3, KHLUU1, KHND3c, KHADMIN2, KHHOSO1 xanh.
SỐ CA cong_cu/thu_KHGIAOTK1.js: 9
