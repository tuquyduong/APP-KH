# KH-MENU-HL — Menu kiểu Highlands + mục /admin "Kiểu Menu" (chủ quán 09.12 17:08, 10.12 14:30–14:51; thư POS 10.12 mục 4)
- Mốc trước khi đổi: nhánh `thiet-ke/truoc-menu-highlands-10122026` (`7d8c9f5`); ảnh trước / sau ở `thiet_ke/anh/thiet-ke-truoc-menu-highlands-10122026/`.
- **Kiểu Menu** = mục /admin `menu.kieuHL` (battat, MẶC ĐỊNH Menu hiện tại) — bảng sửa hiện HAI THẺ "Menu hiện tại" / "Kiểu Highlands" (CheDoSuaBang: battat có `chon`).
  Chủ quán chọn → Lưu → Cập nhật toàn bộ = một phiên bản; quay lại: đổi mục lại hoặc Lịch sử phiên bản › "Quay lại bản này". Hai kiểu dùng chung dữ liệu, thẻ món, giỏ, Trang món.
- Kiểu Highlands (`src/menuHL.js` hàm thuần, `src/components/MenuHL.jsx`, `src/giaoDien/menu_hl.css`, nhánh `hl` trong `pages/Menu.jsx`):
  - Một nút chọn nhóm (ảnh + tên + ▾, dính đầu màn khi cuộn) mở tấm từ dưới lên: phần "Nhóm món" lưới 3 cột ảnh tròn (Giờ vàng đầu khi đang có · nhóm theo thứ tự
    /admin · Thẻ thành viên · Nạp tiền · Tất cả) + phần "Theo nhu cầu" (phương án C — App đề xuất, chờ chủ quán chốt; chạm nhu cầu → lọc trên Tất cả).
  - Ba nhóm đặc biệt: Bán chạy (danh sách `home.banChay` — cùng chỗ chủ quán chọn cho Trang chủ), Nhiều ưu đãi nhất (xếp theo tiền giảm giá hạng POS — uuDaiNhieuNhat,
    bỏ món đang Giờ vàng), Món mới (`moi`). Nhóm rỗng tự ẩn.
  - Thứ tự + bật / tắt nhóm: mục /admin `menu.hl.thuTu` (danh sách tên nhóm, ▲▼, bỏ dòng = ẩn, "*" = nhóm POS còn lại). Nhóm ĐẦU = nhóm khách thấy khi mở /menu; Tất cả = /menu/tat-ca.
  - Nút 🔍 cạnh "Menu" (cả màn rộng): thanh tìm tự focus + "Huỷ" + gợi ý nhanh (mục `menu.hl.goiY`); tìm không dấu như cũ (timMon).
  - Nhãn nhu cầu ĐẦU của món ở góc dưới trái ảnh (🌙 Ngủ ngon…); dòng nhãn nhu cầu dưới giá bỏ ở kiểu này (nhãn Giờ vàng giữ). POS chưa gắn nhu cầu → không nhãn.
  - Lưới món 2 cột (thẻ món sẵn có — giá hạng, mô tả, video, "Mới", hết hàng giữ nguyên).
- Khác demo Highlands của POS (lý do): màu / phông theo demo App (K9); ô Lưới / Dòng của demo không làm (chủ quán chốt Lưới); "Bán chạy" lấy danh sách /admin có sẵn.
- Bổ sung 10.12 15:20 (chủ quán): (a) nhãn "Kiểu Menu: … ✎" ở đầu Menu CHỈ khi đang Chế độ sửa (`.cms-chi`, khoá `menu.kieuHL.chi` + `ndChon` trong nd.js) — chạm ✎ mở thẳng
  mục Kiểu Menu, không phải tìm; (b) nút + tròn trên ảnh mỗi thẻ món (như demo Highlands) — chạm mở Trang món để chọn ghi chú / topping / số lượng rồi Thêm vào giỏ (khoá `menu.hl.them`).
- Mục mới (tới được ở /admin › Đi tới màn Menu › Chữ của màn này / Tìm chữ — nhóm "Menu"): `menu.kieuHL`, `menu.hl.thuTu`, `menu.hl.banChay`, `menu.hl.uuDai`, `menu.hl.moi`,
  `menu.hl.chon`, `menu.hl.tam`, `menu.hl.phanNhom`, `menu.hl.phanNhuCau`, `menu.hl.tim`, `menu.hl.huy`, `menu.hl.goiY.t`, `menu.hl.goiY`. Nhu cầu: khoá 🔒 `home.need` (POS).
- Kiểm (Chromium, máy chat): thu_KHMENUHL 41/0 (360 · 390 · 430 · 1440 + /admin đổi kiểu → Cập nhật toàn bộ) · KHMENUDEU1 115/0 · KHNHUCAU2 109/0 · KHTHEMON1 32/0 · KHGD1 211/0 ·
  KHND3c 80/0 · KHADMIN1 179/0 · KHUI4 142/0 · KHNHANH1 231/0 · bộ kiểm 126/0. Bài cũ sửa: thu_KHIOSWEB4 (thêm `.hl-dinh` sticky), thu_KHTHEMON1 (MonO nhanAnh).
- Thử tay (chủ quán): (1) /admin › Bật Chế độ sửa › Menu › "Chữ của màn này" › gõ "kiểu menu" › chạm "Kiểu Highlands" › Lưu › Xem lại › Cập nhật toàn bộ ·
  (2) điện thoại mở Menu: bấm nút nhóm → chọn nhóm / nhu cầu; bấm 🔍 → chạm gợi ý · (3) muốn về Menu cũ: làm lại (1) chọn "Menu hiện tại".
SỐ CA cong_cu/thu_KHMENUHL.js: 11
SỐ CA cong_cu/thu_KHIOSWEB4.js: 18
SỐ CA cong_cu/thu_KHTHEMON1.js: 6
