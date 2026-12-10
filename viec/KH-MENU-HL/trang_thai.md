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

## Soát độc lập (agent riêng, 10.12 ~16:30, phạm vi 0db9509..a9704fc: KH-THE-ANH-2, KH-PHAP-LY-1, KH-MENU-HL, KH-XOA-TB) — KHÔNG ĐẠT → đã sửa (commit kế tiếp)
- Lỗi: nhu cầu chạm từ Trang chủ khi bật Highlands chỉ lọc trong nhóm đầu → SỬA (nhuCau + /menu trống → Tất cả; ca B6b).
- Lỗi: "Nhiều ưu đãi nhất" khớp thứ tự theo tên → đổi tên ở /admin là mất nhóm → SỬA (mã nhóm = tên mặc định bỏ dấu `nhieu-uu-dai-nhat`; ca B8b).
- Lỗi: khungThe chỉ phủ theo bề ngang (thẻ dẹt lộ nền đáy) → SỬA (phủ theo chiều thiếu hơn; ca A3b).
- Thiếu phieu.md / doi_chieu_demo.md (3 việc giao diện) → ĐÃ VIẾT BÙ. Kết quả cổng: dòng dưới.
- Nhỏ: /ve-tu-quy-duong mở thẳng chưa đăng nhập bấm lùi → /dangnhap → SỬA (bỏ `cha`, như trang chính sách). Câu "không hoàn lại" hiện cả khi không còn gì → SỬA (`xtk.mat.cuoiRong`).
  Nhãn nhu cầu đè ▶ ở 360 → SỬA (max-width chừa chỗ). Chỉ đường chân trang khác trang Về / Hỗ trợ → SỬA (cùng `banDo || linkBanDo(địa chỉ)`).
- Nghi ngờ CORS ảnh POS (canvas): đã kiểm trên tuquyduong.com thật 10.12 sau khi gộp — kiểu cắt áp đúng cả 3 thẻ (inset −23,469cqw…) → POS có trả CORS; nếu sau này mất thì App quay về cover (không vỡ).
- Nghi ngờ App iPhone khách chưa đăng nhập không tới được thông tin người bán → SỬA: Trang chủ (chỉ trong App iPhone) có dòng "Về Tứ Quý Đường & chính sách ›".
- Ghi nhận, chưa đổi: chính sách bản 3 nằm sẵn trong gói (chưa hiện, bật ở lần gộp cuối 19:30 T7 12.12 — lịch 14.12); "Nhiều ưu đãi nhất" gần như mọi món có giá hạng (hỏi chủ quán); 5 mục Điều kiện giao dịch chung chưa hiện (chờ tài liệu); năm 2026 trong "© 2026" sửa được ở /admin.
- Kiểm lại sau sửa (Chromium): KHMENUHL 44/0 · KHTHEANH2 26/0 · KHPHAPLY1 13/0 · KHIOSWEB2 318/0 · KHMUA1b 261/0 · KHUI4 142/0 · KHSUATONG3 31/0 · KHLINK1 97/0 · bộ kiểm 127/0.
- Cổng tĩnh (tu_chay/cong.js tinh, 0db9509..HEAD): ĐỎ vì khuôn cổng dành cho MỘT nhánh PR / một phiếu — gộp thẳng của chat gồm nhiều việc nên A6 (tệp ngoài phạm vi phiếu), A7 (phiếu viết bù), A10 (TIEN_DO_APPKH.json chat ghi) đỏ; không phải lỗi code. Bài thử + bộ kiểm đều xanh (dòng trên).
