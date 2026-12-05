# KH-NGHI-1 — đối chiếu demo (CLAUDE.md §5)

Chỉ MỘT màn đổi: **Trang chủ** (khối đầu — lời chào). Ảnh: `so_anh/<360|390|430>_trangchu_{co,khong}_bao_nghi.png` (chụp bằng `chup_anh.js`, Chromium + POS giả, chưa đăng nhập).

## Trang chủ — khối đầu (`.topbar`)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.topbar h1` lời chào | giữ nguyên | không khác |
| `.topbar .sub` dòng khẩu hiệu | giữ nguyên | không khác |
| `.topbar .sub` dòng "Quán đang mở cửa" / thông báo nghỉ | giữ nguyên | không khác |
| (demo KHÔNG có dòng báo kỳ nghỉ) | thêm một `div.sub.bao-nghi` dưới các dòng trên, dùng lại lớp `.sub` của demo (12 px, `--muted`) | khác demo vì (a): dữ liệu `bao_nghi` của POS mới có (hợp đồng v27 / v32), chủ quán chốt cách hiện 04.12 — một dòng chữ nhỏ dưới lời chào. Không màu / cỡ / phông mới (K9 giữ) |
| — | thêm 1 luật `.topbar .bao-nghi{ overflow-wrap:anywhere }` ở `src/giaoDien/giaoDien.css` (phần riêng của App KH, KHÔNG phải bản chép demo `demo_1.css`) | chỉ để chữ dài / chuỗi dính liền xuống hàng, không tràn (§5 "mọi cỡ màn không vỡ"); không đổi màu / cỡ |

Khi `bao_nghi` rỗng / thiếu / kiểu lạ → KHÔNG vẽ phần tử (ảnh `*_khong_bao_nghi.png`; bài thử K1 kiểm không có `.bao-nghi`, chưa so điểm ảnh với bản trước). Các màn khác (Menu, Giỏ hàng, Thanh toán, Ưu đãi, Tài khoản): không đổi, bài thử canh `ThanhToan.jsx` / Menu không dùng `baoNghi`.
