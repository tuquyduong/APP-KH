# KH-SUA-TONG-4 — đối chiếu demo (`thiet_ke/app_kh_demo.html` patch39)

Ảnh: `so_anh/gio_demo_{360,390,430}.png` (demo, giỏ mẫu) · `so_anh/gio_truoc_*.png` (App trước sửa) · `so_anh/gio_sau_*.png` (App sau sửa, cùng giỏ 2 × Trà Lục Bảo + voucher) ·
`so_anh/i-store_hong_va_sua.png` (trái: đường vẽ của demo / gốc; phải: đã sửa). Công cụ so ảnh + POS giả để ở `/tmp/may_suatong4_*` (nháp, không vào kho).

## Giỏ hàng (ô mã + nút Tiếp tục)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `.promo-box input` cỡ 12.5px | Chữ người gõ 16px (luật KH-GD-1: iPhone không tự phóng to); gợi ý `::placeholder` nay 12.5px = cỡ demo | Gợi ý vừa ô ở 360 / 390 / 430 (trước: 226px chữ trong ô 183 / 213px). Chữ mặc định KHÔNG đổi |
| `.checkout-btn` padding 15px, lề ngang 20px | Ở màn ≤ 380px lề ngang 15px (giá trị `padding:15px` của chính nút trong demo) | Demo cũng xuống 2 dòng ở 360 (xem `gio_demo_360.png`); phiếu KH-SUA-TONG-4 T-12 yêu cầu một dòng — khác demo theo phiếu (chat App KH duyệt 07.12), KHÔNG thuộc (a)–(e): ghi vào `## Câu hỏi` của `trang_thai.md` để chat duyệt khi gộp. ≥ 381px không đổi |

## Biểu tượng `i-store` (mọi màn có "Lấy tại quầy")
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| `<symbol id="i-store">` đường mái `tq-d` | Cung cuối `a2.2 2.2 0 01-2.2 0z` thay cho `a2.2 2.2 0 010z` | demo hỏng đường vẽ (chat App KH duyệt 07.12) — console hết lỗi `attribute d`; hình giống ý demo (mái + thân + cửa) |

## Chữ "Đã huỷ" (Lịch sử đơn) và màn Hỗ trợ / PIN
Không đổi bố cục: T-08 chỉ đổi chữ mặc định (demo không có nhãn này); T-09 đã xong ở KH-IOS-WEB-2; T-11 chỉ đổi cách nghe phím.
