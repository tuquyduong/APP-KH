# KH-HD64 — đối chiếu demo
Demo patch39 không có Giờ vàng báo trước giá, nhãn hệ số điểm, dòng điểm dự kiến, "Quán tặng" — đều là phần MỚI theo hợp đồng v62–v64 + luật chủ quán GV-TRUOC-1 (13.12),
khác demo vì lý do (a) (dữ liệu POS mới). Khuôn dùng lại của demo: `.pill.gv` (nhãn Giờ vàng — thêm mờ), `.prod-card` / `.prod-price .now .old` (giá ưu đãi gạch), `.stock-out`,
`.summary-row` (bảng tiền), `.tx-item` (lịch sử điểm), `.vc-chip` (nguồn voucher). Màu mới đều lấy từ demo (#8F6A24, #FFF4DC, #F3D88B — K9).

| Màn | Khối | Đã làm | Khác demo |
|---|---|---|---|
| Menu | thẻ món trước giờ | nhãn `.pill.gv` mờ "Mở lúc HH:MM · giá" | (a) giá báo trước v62 |
| Menu / Trang món | nhãn "×N điểm" | chip kem viền vàng | (a) v64 |
| Menu / Trang món | nhãn điểm (v64/v65) | viên kem hồng góc phải trên ẢNH: "✦ ×1,5 điểm"; đợt: "✦ ×2 điểm / tới 25/12" | (a) v65 + chủ quán chọn 23.12 (demo F + ngày như G) — ảnh so_anh/demo_diem_anh_*.png |
| Ưu đãi | tab Giờ vàng trước giờ | thẻ mờ + giá + giá gốc gạch + "Đã bán hết" | (a) v62 |
| Ưu đãi | banner / ô Trang chủ | "giảm đến X%" / "tới −X%" khi khác % | (a) v62 |
| Trang món | khung `.gv-note` trước giờ | câu có giá báo trước theo cỡ | (a) v62 |
| Giỏ / Thanh toán | dưới Tổng cộng | "Dự kiến nhận N điểm" | (a) v64 |
| Ưu đãi | lịch sử điểm / ví voucher | "Quán tặng" | (a) v63 |

Ảnh: `so_anh/demo_*.png` (POS giả, dữ liệu mẫu) — chủ quán duyệt qua trang demo 20.12.
