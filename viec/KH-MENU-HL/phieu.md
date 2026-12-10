# KH-MENU-HL — Menu kiểu Highlands + mục /admin "Kiểu Menu"
<!-- Theo thư POS 10.12 mục 4 (phần chủ quán đã chốt 09.12 17:08) + chủ quán 10.12 14:30–15:21 (làm trước khai trương; giữ mục Kiểu Menu trong /admin; nút +).
     Việc thường [Th], chat làm. Phiếu viết bù sau khi gộp (soát độc lập 10.12 nhắc thiếu). -->
## Mục tiêu
Menu có kiểu Highlands (nút chọn nhóm, tìm món, nhãn nhu cầu ở góc ảnh, nút +, nhóm đặc biệt, thứ tự nhóm ở /admin); chủ quán đổi kiểu ở /admin thành phiên bản.
## Phạm vi
src/menuHL.js, src/components/MenuHL.jsx, src/pages/Menu.jsx, src/components/MonO.jsx, src/giaoDien/menu_hl.css, src/components/CheDoSuaBang.jsx (battat có `chon`),
src/noiDung/nd.js (ndChon), src/noiDung/nd/menu.js, src/giaoDien/che_do_sua.css, src/App.jsx (chonNhuCau).
## Nghiệm thu
- A1 Mặc định Menu hiện tại, y nguyên (ô nhóm, ô tìm, đường dẫn cũ).
- A2 Kiểu Highlands: nút chọn nhóm (nhóm đầu thứ tự), tấm 3 cột + Theo nhu cầu (C), Tất cả = /menu/tat-ca.
- A3 Nhu cầu chạm ở tấm hoặc từ Trang chủ → lọc trên Tất cả.
- A4 Nhóm đặc biệt: Bán chạy (home.banChay), Nhiều ưu đãi nhất (tiền giảm, bỏ món Giờ vàng), Món mới; rỗng ẩn; khớp thứ tự theo MÃ (đổi tên ở /admin vẫn khớp).
- A5 Nút 🔍 (cả màn rộng): ô tự focus, gợi ý, Huỷ.
- A6 Nhãn nhu cầu góc ảnh không đè nút + / ▶ (360); nút + mở Trang món.
- A7 /admin: mục Kiểu Menu hai thẻ chọn; nhãn "Kiểu Menu ✎" ở đầu Menu khi đang sửa; Lưu → Cập nhật toàn bộ thành phiên bản.
