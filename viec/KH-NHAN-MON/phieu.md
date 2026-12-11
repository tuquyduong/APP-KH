# KH-NHAN-MON — Nhãn món của POS (Mới · Hot · Bán chạy · Đặc biệt · nhãn quán tự thêm) — hợp đồng v52
<!-- Chat App KH giao máy làm việc 11.12 tối (thư POS 11.12d 17:55; hợp đồng "Ghi chú v52"; sổ QUYET_DINH_APPKH 11.12 12:39 / 15:53). Việc thường [Th]. -->
## Mục tiêu
(a) `GET /menu` mọi món có `nhan[] { ma, ten, mau, mau_chu }` (POS đã lọc + xếp + cắt ≤ 2) → App vẽ chip (tên + màu nền / màu chữ của POS) ngay TRÊN tên món ở thẻ món
(Menu, Trang chủ) và Trang món — vẽ nguyên mảng, không lọc / xếp / cắt.
(b) Tab Trang chủ (Bán chạy · Món mới · Hot · Đặc biệt) + nhóm Menu Highlands theo `ma` POS (`monNoiBat` trong src/monPos.js) — bỏ suy từ tên; nhãn `ma: null` chỉ là chip, không tạo tab / nhóm.
(c) BỎ danh sách "Bán chạy" ở /admin (`home.banChay`) và nhãn thứ hạng #1 #2 (`home.rk`) — Bán chạy chỉ theo nhãn POS; POS chưa có nhãn → tab / nhóm ẩn.
(d) KHÔNG vẽ chữ "Mới" từ trường `moi` (bỏ `laMonMoi`, `mon.moi`, nhãn ảnh `.prod-tag.moi` / `.tag.moi`) — "Mới" chỉ đến từ `nhan[]` (POS tự thêm khi món còn mới).
## Phạm vi
src/monPos.js (`nhanMon`, `monTheoNhan` theo `ma`, `monNoiBat(menu)`, `phanGoiYChung` bỏ tham số `banChay`, `dungCoNhanMenu`; bỏ `laMonMoi`, `coNhanPos`),
src/components/NhanMon.jsx (mới), src/components/MonO.jsx, src/pages/TrangMon.jsx, src/pages/TrangChu.jsx, src/pages/Menu.jsx, src/components/KhoiGoiYMon.jsx, src/menuHL.js (chú thích),
src/giaoDien/menu_deu.css (`.nhan-mon`, `.nhan-chip`, `.nhan-the`; bỏ `.prod-tag.moi` / `.tag.moi`), src/giaoDien/video.css (bỏ `.rk`),
src/noiDung/nd/menu.js (`mon.nhan` khoá POS; bỏ `mon.moi`), src/noiDung/nd/trangChu.js (bỏ `home.banChay`, `home.rk`), viec/KH-THU-TONG-1/pos_gia.js (món mẫu có `nhan[]`).
Bài mới cong_cu/thu_KHNHANMON.js. Bài cũ sửa theo luật mới: thu_KHADMIN1, thu_KHMENUHL2, thu_KHND2, thu_KHNHUCAU2, thu_KHTN3 (đỏ trên gốc); thu_KHMENUHL, thu_KHTHEMON1, thu_KHUI4 (xin miễn — dưới).
## Nghiệm thu
- A1 Chip đúng nhãn POS, đúng thứ tự, đúng màu POS (nền / chữ), ngay trên tên món, trong thẻ, ở 360 / 390 / 430 (Menu), Trang món; không tràn ngang.
- A2 Tab Trang chủ + nhóm Highlands theo `ma`; nhãn `ma: null` ("Món của tuần") không thành tab / nhóm; POS chưa gắn nhãn → không tab Bán chạy / Món mới / Hot / Đặc biệt.
- A3 Không còn "Mới" từ `moi`: món `moi: true` đủ 2 nhãn khác → không chữ "Mới"; mỗi thẻ tối đa một "Mới".
- A4 Menu có nhãn → mọi thẻ chừa đúng một dòng chip (thẻ không nhãn dòng trống) → tên, giá thẳng hàng trong một hàng lưới (KH-THE-MON-1 A1 giữ xanh).
- A5 /admin: bỏ `home.banChay`, `home.rk`, `mon.moi`; mục mới `mon.nhan` là KHOÁ 🔒 nhóm A (POS › Cài đặt › App khách hàng › Nhãn món), tới được ở /admin › Đi tới màn Menu / Trang chủ /
  Trang món → Chữ của màn này (nhóm "Khung chung") / Tìm chữ. Không chữ App mới khách thấy (chip là chữ POS).
## Bài thử cũ sửa
- cong_cu/thu_KHMENUHL.js — ca Chromium B2 / B3b: nhóm Bán chạy theo nhãn POS (POS giả v52) thay danh sách /admin; phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
- cong_cu/thu_KHTHEMON1.js — menu giả gắn nhãn Bán chạy cho TPN / TDN thay danh sách /admin; chỉ phần Chromium dùng (bản gốc vẫn xanh trên code PR)
- cong_cu/thu_KHUI4.js — menu giả gắn nhãn Bán chạy cho 4 món thay danh sách /admin (ca Chromium A3 4 cột); phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
## Bài thử cũ đổi theo luật mới (ĐỎ trên gốc — không xin miễn)
- thu_KHADMIN1: ca dòng trùng dùng goiY.mon; thêm ca home.banChay đã bỏ.
- thu_KHMENUHL2: N1–N4 theo `ma` (không /admin, không `moi`, không suy tên), S2 / S3, nhãn mẫu có `ma`, B1 tab theo POS giả v52.
- thu_KHND2: home.banChay / home.rk bỏ; Bán chạy theo nhãn POS (Chromium A3 + "POS chưa gắn nhãn → chỉ Ưu đãi").
- thu_KHNHUCAU2: A4 / A5 / A7 — nhãn "Mới" theo nhan[], mon.nhan khoá POS, CSS chip; Chromium theo chip.
- thu_KHTN3: phanGoiYChung không tham số banChay; nhãn khớp theo `ma`, không theo tên; Bán chạy theo nhãn POS (DS / DS0).
## Câu hỏi
- Q1 (chủ quán, xem ảnh so_anh): chip đặt NGAY TRÊN tên món (thẻ + Trang món), thẻ chừa một dòng khi menu có nhãn. Nếu muốn chip trên ảnh (góc ảnh) thì báo — đổi ở NhanMon / CSS.
## Phát hiện
- Thẻ món chỉ một dòng chip: hai chip dài ở màn 360 thì chip sau co lại, chữ "…" (vd "Món của t…"). POS cho tên ≤ 20 ký tự — nếu chủ quán đặt tên dài, chip có thể bị cắt trên thẻ (Trang món luôn hiện đủ).
