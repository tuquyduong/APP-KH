# Đối chiếu — Chi tiết đơn gọn (KH-CT-DON)
Bản chuẩn nội dung: thiết kế 3 màn chủ quán duyệt 20.12 (https://claude.ai/artifact/ExCXZZr3e1cHGgbtPAqUYX) — chép thân màn vào `thiet_ke/*.html`, chụp 390×844 bằng
`chup_doi_chieu.js`. Ảnh App (DỮ LIỆU MẪU, không phải số thật) chụp bằng `LUU_ANH_DIR=viec/KH-CT-DON/so_anh node cong_cu/thu_KHCTDON.js` (360 / 390 / 430).
Cặp ảnh thiết kế | App: `so_anh/cap_*.png`; ảnh tô chỗ lệch: `so_anh/lech_*.png` (`ghep_doi_chieu.py`). Dữ liệu mẫu của App lấy theo chữ / số của thiết kế (tên món, số tiền, địa chỉ);
chỗ thiết kế có mà tờ POS không có (cỡ "Cỡ Lớn" tách dòng, topping "+ Thạch hàm hương") theo cách POS in: "(L)" trong tên món, topping là dòng riêng của POS.
**Thứ tự khối theo thiết kế:** Món · Thanh toán · Quán đã hoàn (màn 3) · Điểm (màn 1–3) · Giao tới (màn 2) — giờ dạng "dd/mm/yyyy · HH:mm" cho mọi giờ trên màn.

**Khác chung cả 3 màn** (đưa vào `## Câu hỏi` của phiếu để chủ quán xác nhận):
- Khung, màu, chữ theo bản demo App (`app_kh_demo.html` — CLAUDE.md §5 bản chuẩn giao diện; K9 chặn màu ngoài demo): đầu màn kiểu demo (nút quay lại tròn, tên màn bên phải),
  thẻ trắng `.order-card`, dòng `.summary-row`, nhãn `.order-status`. Thiết kế dùng nền đỏ đậm ở đầu màn + màu riêng → không đưa vào.
- Chữ từng dòng tiền / món là chữ POS in trên tờ ("Tổng tiền hàng", "TỔNG CỘNG", "Ưu đãi hạng Vàng", "1 x Trà (L)") — thư POS: Món / Thanh toán / Điểm lấy từ `hoa_don[]`, App không đổi chữ.

## Màn 1 — đơn quầy tiền mặt (`cap_1_don_quay.png`)
| Khối thiết kế | App | Khác gì · lý do |
|---|---|---|
| Đầu: "Đơn HD0001" · "19/12/2026 · 14:32 · Tại quầy" | Giống (chữ) | Khung theo demo (chung) |
| Topping "+ Thạch hàm hương" dưới món | Ảnh mẫu không có dòng topping | Dữ liệu mẫu: tờ POS in topping thành dòng riêng — ca topping có ở thu_KHTOPPING1; ảnh này không dựng |
| Nhãn "Đã thanh toán" | Có | — |
| Món (tên × SL, cỡ, ghi chú, topping) | Dòng `mon` của tờ POS, ghi chú dưới | Chữ POS (chung) |
| Thanh toán: Tiền món · Giảm hạng · Tổng · Tiền mặt · Tiền lẻ vào TK | Có + dòng "Làm tròn (tiền mặt) +400đ" | Thư POS 20.12 nêu `lam_tron` trong khối Thanh toán. Dòng "THANH TOÁN" (tổng thứ hai) BỎ → một Tổng như thiết kế. Câu hỏi 2: giữ dòng làm tròn? |
| Điểm đơn này +4 | Khối có tiêu đề + "Điểm cộng +4" (chữ POS) | Chữ POS |
| "Cần in lại hoá đơn? Báo quầy…" | KHÔNG | Chủ quán 20.12: bỏ |

## Màn 2 — đơn App giao hàng (`cap_2_don_app_giao.png`)
| Khối thiết kế | App | Khác gì · lý do |
|---|---|---|
| "Đơn A2415" | "Đơn APP0015" | App hiện `so_hd` của POS (số hoá đơn APP…, chủ quán 05.11), không mã App |
| "19/12/2026 · 19:05 · Đặt trên App · Giao hàng" | Giống | — |
| "Đã giao · 19:41" | Giống (giờ `giao.cap_nhat_luc` — bước mới nhất là "đã giao") | — |
| Món Giờ vàng: giá gạch + nhãn "Giờ vàng −50%" | Giá gạch có; nhãn % không | (a) hợp đồng v6: dòng `mon` chỉ có trai / phai / gach / ghi_chu — không nhãn ưu đãi; App không tự tính % (đã báo POS) |
| Phí giao · Voucher · Tổng · Trừ TK · Chuyển khoản | Có (chữ POS) | — |
| Điểm 0 + lý do | Có (chữ POS trong dòng `diem_cong`) | — |
| Giao tới: người nhận · SĐT che · địa chỉ | Chỉ địa chỉ | (a) `giao` của `/don/:ma` (Ghi chú v23) chưa có người nhận / SĐT — đã xin POS |

## Màn 3 — đơn có hoàn tiền (`cap_3_don_hoan.png`)
| Khối thiết kế | App | Khác gì · lý do |
|---|---|---|
| Nhãn "Đã hoàn một phần" | "Đã hoàn tiền" | (a) chia một phần / toàn bộ phải cộng trừ — POS chưa gửi; App không tính |
| Quán đã hoàn (đứng TRƯỚC Điểm): cách · giờ · −số | Giống ("18/12/2026 · 11:05") | — |
| (không có) | Hộp cảnh báo đỏ "ĐƠN ĐÃ HOÀN MỘT PHẦN" = dòng `canh_bao` POS in | Câu hỏi 2 trong phiếu: giữ (POS báo một phần / toàn bộ — App không tự biết) hay bỏ cho giống thiết kế |
| "Bạn đã trả thực 50.000đ" | Không | (a) POS chưa có số — đã xin |
| "Thu lại khi hoàn −3 điểm" | Không | (a) thư POS: chỉ khi `hoa_don[]` có — đã xin dòng riêng |
| "Có thắc mắc… Báo quầy" | Không | Chủ quán 20.12: bỏ |
