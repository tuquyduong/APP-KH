# KH-MENU-HL-2 — Trang chủ tab món nổi bật dạng lưới · Ưu đãi theo hạng khách · nhóm đặc biệt sau nhóm quán
<!-- Chủ quán 11.12 12:39 + trả lời câu hỏi 12:45 (sổ QUYET_DINH_APPKH 11.12). Việc thường [Th], chat App KH làm. -->
## Mục tiêu
1. Trang chủ: tab Bán chạy · Ưu đãi nhiều nhất · Món mới · Hot · Đặc biệt (nhãn món POS NHAN-MON-1; tab rỗng ẩn), mọi tab LƯỚI 2 cột (MonO như Menu).
2. "Nhiều ưu đãi nhất" = B: số món /admin (`home.uuDai.so`, mặc định 5), theo hạng khách đăng nhập (chưa đăng nhập / chưa hạng: hạng giá thấp nhất). Trang chủ + Menu + gợi ý dùng chung `dungUuDai`.
3. Tấm chọn nhóm Menu Highlands: nhóm đặc biệt SAU nhóm của quán (mặc định `menu.hl.thuTu`); thêm nhóm Hot, Đặc biệt. Theo nhu cầu giữ riêng (cách C).
## Phạm vi
src/monPos.js (uuDaiNhieuNhat + hangToi, soMonUuDai, monNoiBat, NHAN_CO_DINH), src/components/KhoiGoiYMon.jsx (dungUuDai), src/pages/TrangChu.jsx, src/pages/Menu.jsx, src/menuHL.js,
src/noiDung/nd/trangChu.js + menu.js (mục mới, bỏ home.deal.tag / tiet), src/giaoDien/video.css (tab cuộn ngang; bỏ CSS .deal-list). Bài thu_KHMENUHL2 (mới); sửa theo: thu_KHND2, thu_KHMENUHL.
## Nghiệm thu
- A1 khách hạng X → Ưu đãi chỉ theo giá hạng X; chưa đăng nhập → hạng thấp nhất; cắt theo số /admin; Giờ vàng vẫn bỏ.
- A2 Trang chủ: tab theo nhãn + Ưu đãi, tab rỗng ẩn, lưới thẻ món, không còn danh sách cũ.
- A3 Tấm chọn: nhóm quán trước, nhóm đặc biệt sau, trước Thẻ thành viên · Nạp tiền · Tất cả.
- A4 mọi chữ mới có khoá ở /admin: home.seg.moi / hot / db, home.uuDai.so (Trang chủ), menu.hl.hot / db (Menu); tới được qua "Chữ của màn này" (nhóm Trang chủ / Menu).
