# KH-DOT-CO — đối chiếu demo (thiet_ke/app_kh_demo.html patch39) ↔ App

Ảnh ở `so_anh/` (390 + 360). Cặp demo ↔ App đặt cạnh nhau: `cap_the_mon_<cỡ>.png`, `cap_trang_mon_co_<cỡ>.png` (trái demo, phải App).
Demo dựng bằng Chromium mở thẳng tệp demo, cho "Trà Phổ Nhĩ Minh mục" `flash = 0.2` (công cụ nháp /tmp/nhap_dc/demo.js — không vào kho). Dữ liệu App: POS giả cờ `dotCo`.
CSS mới `src/giaoDien/demo_dot.css` CHÉP NGUYÊN dòng demo 183, 202, 724–728, 941–942 (bài thu_KHDOTCO C1 so từng dòng); K9 xanh.

## Thẻ món (Menu, Trang chủ, gợi ý) — demo `prodCard` khi `p.flash`
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.prod-tag` "-20%" góc trái ảnh | `.prod-tag` "-{pt}%" (mục `mon.dot.nhan`, pt = % của khách do POS gửi) | không |
| `.prod-price` `.now` giá sau giảm + `.old` giá gốc gạch | `GiaUuDai` (GiaMon.jsx): `.now` = `uu_dai` của khách, `.old` = `gia` gốc; 🔒 `mon.dot` | không |
| Món không flash: bậc giá hạng `ladder` | giữ như cũ (`BacGia`) | không |

## Trang món — demo `renderDetail`
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.detail-hero .tag` "-20% Giờ vàng" | `.tag` "-{pt}%" (đợt hoặc Giờ vàng — POS đã chọn trong `uu_dai`) | chữ "Giờ vàng" bỏ khi là đợt: (a) dữ liệu POS là đợt / Giờ vàng chung một `uu_dai`; Giờ vàng POS cũ vẫn nhãn `mon.gvNhan` như trước |
| `.detail-price-row` `.now` + `.old` | như demo, cho cỡ Thường | cỡ khác Thường: bậc giá hạng của cỡ đó (`co[].gia_hang`) — (a) hợp đồng v55 chưa có giá cỡ sau đợt cho khách không hạng (Câu hỏi 2) |
| `.opt-title` "Kích cỡ" + `.sug-tag` "Đề xuất" | `.opt-title` "Kích cỡ" (mục `mon.co.t`) | bỏ "Đề xuất": (b) chữ mẫu của demo, POS không có cỡ đề xuất |
| `.size-row` / `.size-opt` (`on`), `<b>` tên cỡ; flash: `<span>` giá; hội viên: `.m` giá + `<small>` hạng, `.r` "Giá thường …" | y demo: tên cỡ POS (`co[].ten`), Thường chọn sẵn; Thường có ưu đãi → `<span>` giá ưu đãi; khách có hạng → `.m` + hạng + `.r` (`mon.co.giaThuong`); còn lại `.m` giá cỡ | demo "Size M / Size L" là chữ mẫu — App hiện tên POS ("Thường" / "Lớn") (b) |
| Mức đường, Nhiệt độ (`.seg`) | không | (a) POS chưa có (COMBO-1a) — như trước |
| ô topping `+giá` | giá sau đợt (`gia_dot` / `gia_hang` đã gồm đợt) | demo không có kiểu gạch giá ở ô topping → không gạch |

## Giỏ hàng / Thanh toán / Chi tiết đơn
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.cart-name` tên món, `.cart-opt` mô tả dòng (size trong `lineDesc`) | tên "Trà Lục Bảo (L)" (mục `gio.co.ten`, tên ngắn POS) | cỡ ghi trong tên như tên dòng đơn của POS (hợp đồng v55 "Trà Sen (L)") thay vì dòng `.cart-opt` — theo phiếu |
| — | dòng cỡ không còn bán: `.cart-opt` chữ đậm "Quán không còn bán cỡ này" + nút `.top-bo` "Chọn lại cỡ" | khuôn sẵn có của dòng topping hết (KH-TOPPING-1); (c) demo không có tình huống này |
| `.summary-row.member` "Ưu đãi hạng …" | `.summary-row.discount` "Ưu đãi Khai trương" ĐẦU các dòng giảm (mục `giam.dot`), số POS | lớp `discount` như các dòng giảm App đang vẽ |
| tờ hoá đơn | dòng `uu_dai_dot` vẽ như dòng giảm (`.hd-dong.discount`) | không |
| Trang chủ tab "Ưu đãi nhiều nhất" (demo `.deal-list`) | lưới thẻ món (KH-MENU-HL-2, đã chốt) — món có `uu_dai`, % của khách lớn trước | luật danh sách đổi theo quyết định 22:10 11.12 |

Ảnh App: the_mon_dot_*, trang_mon_co_thuong_*, trang_mon_co_lon_*, gio_hai_co_*, trang_chu_uu_dai_*, thanh_toan_uu_dai_dot_*, gio_co_khong_ban_390.
