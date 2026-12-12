# KH-HD56 — đối chiếu demo (thiet_ke/app_kh_demo.html patch39) ↔ App

Chỉ một khối đổi giao diện: **Trang món › hàng giá + ô cỡ khi chọn cỡ khác Thường lúc có ưu đãi** (src/pages/TrangMon.jsx). Kiểu chữ / màu / khung giữ nguyên khuôn `p.flash`
của demo đã đối chiếu ở KH-DOT-CO (viec/KH-DOT-CO/doi_chieu_demo.md) — việc này chỉ thêm SỐ (giá ưu đãi của cỡ đó theo `co[].uu_dai` v56) vào chỗ trước để trống.

Ảnh ở `so_anh/`: `cap_trang_mon_lon_<360|390|430>.png` — ba ô: demo (màn `demo_trang_mon_co_*` dựng ở KH-DOT-CO, "Trà Phổ Nhĩ Minh mục" flash 0.2, chọn Size L) | App (POS giả cờ
`coUuDai`, khách vãng lai, chọn cỡ Lớn) | App tô đỏ chỗ lệch điểm ảnh. Thêm `trang_mon_lon_hang_vang_390.png` (khách hạng Vàng), `trang_mon_lon_gio_vang_390.png` (Giờ vàng),
`gio_dat_lai_390.png` (Đặt lại đúng cỡ). Chỗ tô đỏ = khác DỮ LIỆU (ảnh, tên món, nhãn nhu cầu, ô ⓘ "không phải thuốc", mô tả, số tiền, tên cỡ "Size M/L" ↔ "Thường/Lớn", topping)
và khối demo App chưa có (Mức đường, Nhiệt độ — (a) POS chưa có, COMBO-1a) — kiểu chữ, màu, khung trùng demo.

## Trang món — demo `renderDetail` khi `p.flash`, chọn cỡ khác cỡ đầu
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.detail-price-row` `.now` giá sau giảm + `.old` giá gốc gạch | cỡ Lớn: `.now` = giá ưu đãi của cỡ (`co[].uu_dai` — dòng hạng khách hoặc giá chung), `.old` = giá gốc của cỡ đó | không (trước KH-HD56: không hàng giá — (a) hợp đồng v55 chưa có) |
| `.detail-hero .tag` "-20% Giờ vàng" | "-{pt}%" theo `uu_dai.pt` của cỡ; Giờ vàng giữ chữ "Giờ vàng" như KH-DOT-CO | không |
| `.size-opt` flash: `<span>` giá | ô Lớn: `<span>` giá ưu đãi của cỡ | demo "Size L" là chữ mẫu — App tên cỡ POS (b) |
| Mức đường, Nhiệt độ | không | (a) POS chưa có (COMBO-1a) — như trước |
| `.detail-cta` "Thêm vào giỏ · giá" | giá ưu đãi của cỡ đang chọn | không |
| Dữ liệu POS lệch / sai dạng | ẩn số (không đoán) | K3 |

## Giỏ hàng — "Đặt lại" (demo không có màn này)
| Khối | Đã làm | Khác gì, lý do |
|---|---|---|
| dòng giỏ "Trà (L)" | "Đặt lại" bỏ vào đúng cỡ của đơn cũ (`mon[].co`); cỡ đã ẩn → cảnh báo "Chọn lại cỡ" có sẵn, khoá nút đi tiếp | demo không có "Đặt lại" — (c) |
