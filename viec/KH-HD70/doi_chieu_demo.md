# KH-HD70 — đối chiếu thiết kế duyệt 20.12 (viec/KH-CT-DON/thiet_ke/2, 3)
| Khối | Đã làm | Khác gì, lý do |
|---|---|---|
| Món đã mua — "Giờ vàng −50%" dưới tên | chữ POS `nhan_uu_dai`, 12px, #a8711b | không |
| Quán đã hoàn — "Bạn đã trả thực" | `da_tra_sau_hoan`, kẻ trên, đậm 700 | không |
| Giao tới — "Chị Lan · 096•••555" | `nguoi_nhan · sdt_nhan_che` | POS che bằng `****` — App hiện nguyên |
| Điểm — "Điểm lúc mua +7" | "Điểm đơn này +4" | số POS `diem_cong` đã là số sau khi thu lại; App không cộng ngược |
| Điểm — "Thu lại khi hoàn −3" | dòng POS `diem_thu_hoi` "Điểm quán thu lại" + ghi chú | chữ chủ quán chốt 25.12 ở POS |
| Nhãn "Đã hoàn một phần" | "Đã hoàn tiền" | giữ như KH-CT-DON (App không tự so tiền) |
| Màn 2 "0 điểm · Đơn có món Giờ vàng không tích điểm" | không có | POS chưa in dòng điểm khi 0 điểm (đã xin 24.12) |
| Màn 3 "Có thắc mắc về đơn này?" | không có | chủ quán bỏ mọi câu "Báo quầy" (sổ 20.12 19:35) |

Ảnh: `so_anh/cap_*.png` (trái thiết kế, phải App), `so_anh/lech_*.png` (chỗ lệch tô đỏ). Thanh tab dưới và phông App là khác biệt đã có từ KH-CT-DON-2.
