# KH-VOUCHER-3 — đối chiếu demo
Demo không có ô voucher theo giỏ (khối "Voucher của bạn" ở Giỏ là mẫu chủ quán duyệt 16.11 — viec/KH-VC-2). Chuẩn so: khối đang chạy (KH-VC-2). Không màu / phông mới
(K9 xanh): `.vc-ly` dùng `var(--muted)`; voucher mờ dùng lại `.vc-tat` (opacity .62, ô viền gạch) đã có cho voucher ship.

| Màn | Khối | Đang chạy (KH-VC-2) | Đã làm (POS v51) | Khác gì / lý do |
|---|---|---|---|---|
| Giỏ hàng | voucher dùng được | ô tích theo báo giá POS | giữ | không khác |
| Giỏ hàng | voucher POS không tính | chạm được, câu đỏ lời POS | MỜ (`.vc-tat`), không chạm được, `ly_do` chữ xám ngay dưới | hợp đồng v51 + chủ quán 10.12: "vẽ mờ, hiện lý do, không cho chọn" |
| Giỏ hàng | voucher ship (đơn tại quán) | mờ + nhãn App "Dùng khi đặt giao hàng" | mờ + `ly_do` POS ("Voucher giao hàng chỉ dùng cho đơn giao"); POS cũ → nhãn App như cũ | một nguồn: lời POS |
| Thanh toán | "Voucher chưa dùng được" | `voucher_loi` chữ đỏ | mã đã gửi mà POS xét không dùng được, `ly_do` chữ xám | luật, không phải lỗi |

Ảnh `so_anh/`: `gio-vc-xet_{360,390,430}.png` (Giỏ, khối voucher: 3 tích + 4 mờ có lý do), `thanh-toan-vc-xet_{360,390,430}.png`, `gio-vc-pos-cu_390.png` (POS cũ — như trước).
