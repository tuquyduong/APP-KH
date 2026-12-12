# KH-DOT-CO — đối chiếu demo (thiet_ke/app_kh_demo.html patch39) ↔ App

Ảnh ở `so_anh/` (390 + 360 + 430). Cặp khối demo ↔ App: `cap_the_<cỡ>.png` (thẻ món có giảm), `cap_co_<cỡ>.png` (hàng cỡ Trang món) — ba ô: demo | App | App tô đỏ chỗ
lệch điểm ảnh; ảnh khối riêng `khoi_demo_*` / `khoi_app_*`; màn đầy đủ `demo_the_mon_flash_*`, `demo_trang_mon_co_*`.
Demo dựng bằng Chromium mở thẳng tệp demo, cho "Trà Phổ Nhĩ Minh mục" `flash = 0.2` (công cụ nháp /tmp/nhap_dc/demo.js, cap.js, to_lech.py — không vào kho). Dữ liệu App: POS giả cờ `dotCo`
(Trà Lục Bảo đợt 20%, khách vãng lai). Chỗ tô đỏ = khác dữ liệu (ảnh món, tên món, số tiền, chữ cỡ "Size M/L" ↔ "Thường/Lớn", ô Lớn không giá) — kiểu chữ, màu, khung trùng demo.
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
| `.detail-hero .tag` "-20% Giờ vàng" | giá khách đang là giá Giờ vàng (% khách = % /gio-vang) hoặc POS cũ đang Giờ vàng: "-{pt}% Giờ vàng" như demo (mục `mon.gvNhan`); đợt, hoặc ưu đãi hạng thấp hơn Giờ vàng: "-{pt}%" (`mon.dot.nhan`) — chat quyết 12.12 | đợt không phải Giờ vàng nên không chữ "Giờ vàng" — (a) dữ liệu POS v54 |
| `.detail-price-row` `.now` + `.old` | như demo, cho cỡ Thường | cỡ khác Thường: không khuyến mãi → bậc giá của cỡ; có khuyến mãi → chỉ hàng giá khi App có số đúng (hạng khách có dòng `co[].gia_hang`, đợt), không thì KHÔNG hàng giá — (a) hợp đồng chưa có giá cỡ trong ưu đãi (Câu hỏi 2) |
| `.opt-title` "Kích cỡ" + `.sug-tag` "Đề xuất" | `.opt-title` "Kích cỡ" (mục `mon.co.t`) | bỏ "Đề xuất": (b) chữ mẫu của demo, POS không có cỡ đề xuất |
| `.size-row` / `.size-opt` (`on`), `<b>` tên cỡ; flash: `<span>` giá; hội viên: `.m` giá + `<small>` hạng, `.r` "Giá thường …" | y demo: tên cỡ POS (`co[].ten`), Thường chọn sẵn (nhớ theo mã cỡ); Thường có ưu đãi → `<span>` giá ưu đãi; khách có hạng → `.m` + hạng + `.r` (`mon.co.giaThuong`); còn lại `.m` giá cỡ | demo "Size M / Size L" là chữ mẫu — App hiện tên POS (b). Cỡ khác trong ưu đãi mà App không có số đúng: `<span>` chỉ "-{pt}%" của POS, không giá — (a) Câu hỏi 2 |
| Mức đường, Nhiệt độ (`.seg`) | không | (a) POS chưa có (COMBO-1a) — như trước |
| ô topping `+giá` | giá sau đợt (`gia_dot` / `gia_hang` đã gồm đợt) | demo không có kiểu gạch giá ở ô topping → không gạch |

## Giỏ hàng / Thanh toán / Chi tiết đơn
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.cart-name` tên món, `.cart-opt` mô tả dòng (size trong `lineDesc`) | tên "Trà Lục Bảo (L)" (mục `gio.co.ten`, tên ngắn POS) | cỡ ghi trong tên như tên dòng đơn của POS (hợp đồng v55 "Trà Sen (L)") thay vì dòng `.cart-opt` — theo phiếu |
| — | dòng cỡ không còn bán: ảnh / tên / số lượng mờ .55 (như `.prod-card.het`), `.cart-opt` chữ đậm "Quán không còn bán cỡ này" + nút `.top-bo` "Chọn lại cỡ" (mở Trang món, không xoá dòng) | khuôn sẵn có của dòng topping hết (KH-TOPPING-1); (c) demo không có tình huống này |
| `.cart-price` giá dòng | dòng cỡ khác Thường trong ưu đãi mà App không có số đúng: không giá (tổng từ báo giá) | (a) Câu hỏi 2 |
| `.summary-row.member` "Ưu đãi hạng …" | `.summary-row.discount` "Ưu đãi Khai trương" ĐẦU các dòng giảm (mục `giam.dot`), số POS | lớp `discount` như các dòng giảm App đang vẽ |
| tờ hoá đơn | dòng `uu_dai_dot` vẽ như dòng giảm (`.hd-dong.discount`) | không |
| Trang chủ tab "Ưu đãi nhiều nhất" (demo `.deal-list`) | lưới thẻ món (KH-MENU-HL-2, đã chốt) — món có `uu_dai`, % của khách lớn trước | luật danh sách đổi theo quyết định 22:10 11.12 |

Ảnh App (390 / 360 / 430): the_mon_dot_*, trang_mon_co_thuong_*, trang_mon_co_lon_*, gio_hai_co_*, trang_chu_uu_dai_*, thanh_toan_uu_dai_dot_*; 390: gio_co_khong_ban, thanh_toan_co_khong_ban, trang_mon_gio_vang_lon.
