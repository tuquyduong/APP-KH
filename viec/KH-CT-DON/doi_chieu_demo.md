# Đối chiếu — Chi tiết đơn gọn (KH-CT-DON)
Bản chuẩn: thiết kế 3 màn chủ quán duyệt 20.12 (https://claude.ai/artifact/ExCXZZr3e1cHGgbtPAqUYX). Bản demo `app_kh_demo.html` KHÔNG có màn chi tiết đơn → kiểu chữ / màu / thẻ lấy
của demo (`.order-card`, `.summary-row`, `.order-status`, biến màu) — K9: không màu nào ngoài demo. Ảnh app (dữ liệu mẫu, không phải số thật): `so_anh/` (360 / 390 / 430).

## Màn 1 — đơn quầy tiền mặt (`so_anh/1_don_quay_*.png`)
| Khối thiết kế | App | Khác gì · lý do |
|---|---|---|
| Đầu: "Đơn HD0001" · "19/12/2026 · 14:32 · Tại quầy" | Tên màn + dòng dưới "14:32 19/12/2026 · Tại quầy" | Thứ tự giờ / ngày theo `dinhDangNgay` dùng chung toàn App |
| Nhãn "Đã thanh toán" | Có | — |
| Món đã mua (tên × SL, cỡ, ghi chú, topping) | Dòng `mon` của tờ POS ("1 x Trà (L)", ghi chú dưới) | Chữ món là của POS (không tách / đảo chữ POS) |
| Thanh toán: Tiền món · Giảm hạng · Tổng · Tiền mặt · Tiền lẻ vào TK | Có + dòng "Làm tròn" / "THANH TOÁN" của POS | (a) POS in sẵn hai dòng làm tròn — App không bỏ dòng tiền |
| Điểm đơn này +4 | Khối có tiêu đề + dòng "Điểm cộng +4" của POS | Chữ của POS |
| "Cần in lại hoá đơn? Báo quầy…" | KHÔNG | Chủ quán 20.12: bỏ |

## Màn 2 — đơn App giao hàng (`so_anh/2_don_app_giao_*.png`)
| Khối thiết kế | App | Khác gì · lý do |
|---|---|---|
| "Đặt trên App · Giao hàng" | Có | — |
| "Đã giao · 19:41" | Có (giờ `giao.cap_nhat_luc`) | — |
| Món Giờ vàng: giá gạch + nhãn "Giờ vàng −50%" | Giá gạch có; nhãn % không | (a) POS không gửi nhãn ưu đãi theo dòng; App không tự tính % |
| Phí giao · Voucher · Tổng · Trừ TK · Chuyển khoản | Có (chữ POS "Trả từ tài khoản") | — |
| Điểm 0 + lý do | Có (chữ POS) | — |
| Giao tới: người nhận · SĐT che · địa chỉ | Chỉ địa chỉ | (a) `/don/:ma` chưa có người nhận / SĐT — đã xin POS (TRA_LOI_APPKH_GUI_POS_24122026_CTDON.md) |

## Màn 3 — đơn có hoàn tiền (`so_anh/3_don_hoan_*.png`)
| Khối thiết kế | App | Khác gì · lý do |
|---|---|---|
| Nhãn "Đã hoàn một phần" | "Đã hoàn tiền" | (a) chia một phần / toàn bộ phải cộng trừ — App không làm |
| Quán đã hoàn: cách · giờ · −số | Có | — |
| "Bạn đã trả thực 50.000đ" | Không | (a) POS chưa có số — đã xin `da_tra_sau_hoan` |
| "Thu lại khi hoàn −3 điểm" | Không | (a) thư POS: chỉ khi `hoa_don[]` có — đã xin dòng riêng |
| "Có thắc mắc… Báo quầy" | Không | Chủ quán 20.12: bỏ |
