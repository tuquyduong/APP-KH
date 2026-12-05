# KH-TAI-1 — đối chiếu mẫu / demo (trang `/tai`)

Chuẩn: trang `/tai` KHÔNG có cảnh riêng trong `thiet_ke/app_kh_demo.html` (là QR thông minh mới, chủ quán chốt 05.12). Kiểu thẻ / nút / cỡ chữ lấy y trang `/cai-app` của KH-CAI-1 (đã duyệt, `viec/KH-CAI-1/mau.html` cảnh 6) và biến màu demo (K9: `--white --cream --line --muted --pink-dark --pink-deep`, `#fff`).
Ảnh: `viec/KH-TAI-1/so_anh/` — `<cảnh>_<360|390|430>.png` (App), `tai_may_tinh_ma_1280.png` (màn rộng), `so_sanh_*.png` (trang `/cai-app` đã duyệt | trang `/tai` ở 390). Công cụ chụp: `chup_anh.js` (Chromium + Playwright có sẵn, API giả, đồng hồ giả 05.12.2026 09:00).
Lý do khác (CLAUDE.md §5): (a) dữ liệu POS chưa có · (b) chữ / số mẫu không dùng · (c) chưa có giỏ / đặt đơn · (d) màn rộng · (e) khẩu hiệu B2.3. Trang này không rơi vào (a)–(e) — mọi chỗ "khác" dưới đây là KHÔNG có mẫu để sao y, ghi để chủ quán rà.

## Màn `/tai` — các nhánh
| Khối | Đã làm | Khác `/cai-app` đã duyệt gì, lý do |
|---|---|---|
| Biểu tượng App 96 px, tên quán, khẩu hiệu `brand.slogan` | `TaiApp.jsx` — cùng cỡ, màu, bóng với `/cai-app` | Không khác (lớp `tai-anh`, `tai-ten`, `tai-slogan` chép giá trị `cai-t-*`) |
| Nút lớn hồng (Android: "Cài App Tứ Quý Đường"; iPhone có link: "Tải trên App Store") | `.tai-nut` — rộng tối đa 300 px (260 px ở `/cai-app`), cao ≥ 48 px | Rộng hơn 40 px để chứa chữ dài hơn ("Cài App Tứ Quý Đường") không xuống dòng ở 360 px |
| Nút phụ viền hồng ("Nhận điểm ngay trên web" / "Mở App bản web") | `.tai-web` — cùng kiểu nút "Vào App" của `/cai-app` | Không khác. Luôn hiện ở mọi nhánh (khách không muốn tải App không bị kẹt) |
| Khối MÃ ĐIỂM TO (chỉ iPhone có link App Store + có mã): nhãn, mã 32 px đậm giãn chữ, nút "Sao chép mã", câu "Mở App → Nhận điểm → dán mã" | `.tai-ma` — thẻ trắng bo 16 px, bóng + viền như thẻ dải `cai-dai` | Khối MỚI, không có mẫu: dùng khuôn thẻ trắng của dải Cài App; mã cỡ 32 px để khách đọc / chép từ xa |
| Nút "Sao chép mã" → "Đã sao chép ✓" | `.tai-sao` — nền kem, viền hồng | Không có mẫu; kiểu nút phụ của bảng Cài App (`cai-hieu`) |
| Máy không cho sao chép → ô chữ chỉ-đọc, chọn sẵn | `.tai-ma-o` — chữ 18 px đậm, nền kem | Không có mẫu; cùng khuôn ô `cai-link` (chọn tất cả) |
| Bảng hướng dẫn Android khi Chrome chưa cho hộp cài | dùng nguyên `BangCaiApp` của KH-CAI-1 qua `chamVao` | Không viết lại |
| Máy tính / Zalo / Facebook | chỉ nút "Nhận điểm ngay trên web" (hoặc "Mở App bản web") | Phiếu mục 5: như Android nhưng không nút cài |
| Trong App iPhone / PWA đã cài | KHÔNG vẽ gì — đi thẳng Nhận điểm (có mã) hoặc Trang chủ | Phiếu mục 2 |

## Ảnh theo nhánh (mỗi nhánh ×3 cỡ 360 / 390 / 430)
`tai_android_ma` · `tai_android_khong_ma` · `tai_android_bang_huong_dan` · `tai_iphone_link_ma` · `tai_iphone_link_da_sao` · `tai_iphone_link_khong_chep_duoc` · `tai_iphone_chua_link_ma` · `tai_iphone_link_khong_ma` · `tai_may_khac_ma` (Zalo) · `tai_may_tinh_ma_1280`.
