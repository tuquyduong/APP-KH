# KH-GIAO-TK-2 — Tài khoản › Giao hàng theo cách A (chủ quán 08.12 07:21, chat tự làm)
- Vị trí KHOÁ như khối "Giao đến": "Đã xác định được vị trí giao hàng" · Bỏ vị trí · Lấy lại vị trí (+ Xem trên bản đồ khi vừa lấy). Mã Plus Code KHÔNG hiện cho khách (KH-MUA-4).
- Hai ô sửa được: "Số nhà, ngõ / ngách, tên đường" (khoá `hs.dc.nhan`, đổi chữ) + Phường / Xã (OPhuong của Giao tận nơi, xuất từ KhoiGiao.jsx).
- Lưu = `ghepDiaChi({ duong, phuong, ma })` (mã ĐẦU, cùng dạng đơn giao); đọc = `tachDiaChi`. Dán mã Google Maps vào ô số nhà → App tách thành vị trí.
- Chữ "Đã định vị" → "Đã xác định được vị trí giao hàng" ở cả Giao đến (`gh.da`, `gh.da.km`) — chủ quán dặn 07:19.
- Mục mới: `hs.dc.layLai`; `hs.dc.ma` đổi chữ. Tới được ở /admin: Đi tới màn Thông tin cá nhân → Chữ của màn này.
- Kiểm: thu_KHGIAOTK1 7 / 23 ca · KHMUA3 185/0 (sửa chữ mong đợi) · KHMUA4 58/0 · KHHOSO1 78/0 · KHND3c 80/0 · KHADMIN2 75/0 · KHGIAO2 96/0.
SỐ CA cong_cu/thu_KHGIAOTK1.js: 7
Thử tay: Tài khoản › Thông tin cá nhân › Giao hàng → bấm nút vị trí → thấy ô xanh "Đã xác định được vị trí giao hàng" (không thấy mã) → gõ số nhà, chọn Phường → Lưu địa chỉ.
