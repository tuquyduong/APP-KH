# Đối chiếu — Chi tiết đơn theo thiết kế đã duyệt (KH-CT-DON-2)
Thiết kế: viec/KH-CT-DON/thiet_ke/*.html (chép thân màn bản chủ quán duyệt 20.12). Ảnh App (dữ liệu mẫu, không phải số thật): so_anh/*_360|390|430.png;
cặp ảnh thiết kế | App: so_anh/cap_*.png; ảnh tô lệch: so_anh/lech_*.png. Chủ quán 24.12 13:20: "giữ như thiết kế đã duyệt".

| Chỗ | Thiết kế | App | Khác · lý do |
|---|---|---|---|
| Đầu màn | dải đỏ đậm, chữ trắng, nút ‹ trắng | Giống | — |
| Nền / thẻ / màu chữ / nhãn | kem, thẻ trắng bo 14, nhãn xanh / cam | Giống (màu trong DUYET_NGOAI_DEMO) | Phông: phông App (không thêm phông) |
| Món | "Tên × SL", dòng phụ "Cỡ Lớn · ghi chú", giá phải, giá gạch dưới | Giống thiết kế: "Trà nhuận nhan × 1" + "Cỡ Lớn · ít đường" (tên gốc + tên cỡ lấy từ menu khi tên POS lúc bán khớp; quán đã đổi tên → tên POS nguyên văn), "Ghi chú: …" cho món một cỡ, "Món được nhân 1,5 lần điểm" (khi POS gửi `he_so_diem`) | (a) topping còn ghi tiền riêng tới khi POS gửi `thanh_tien_ca_ly`; nhãn "Giờ vàng −50%" chưa có — đã xin POS (thư PHIEU_CT 24.12) |
| Thanh toán | Tiền món · Phí giao · giảm (xanh) · Tổng · ô cách trả · tiền lẻ | Giống | Chữ dòng giảm là chữ POS ("Ưu đãi hạng Vàng" vs "Giảm hạng Vàng") — tên hạng / mã / voucher do POS ghi |
| Làm tròn, hộp đỏ cảnh báo | không có | Không có | — (chủ quán 24.12) |
| Điểm | "Điểm đơn này … +4 điểm"; 0 điểm có lý do dưới | "+N điểm" giống; 0 điểm: không dòng | (a) POS không in dòng điểm khi 0 — đã xin |
| Quán đã hoàn | cách · giờ · −số; "Bạn đã trả thực" | Có, trừ "Bạn đã trả thực" | (a) đã xin POS |
| Điểm khi hoàn | "Điểm lúc mua" + "Thu lại khi hoàn" | "Điểm đơn này" | (a) đã xin POS dòng thu hồi |
| Giao tới | người nhận · SĐT che · địa chỉ | địa chỉ | (a) đã xin POS |
| Nhãn đã hoàn | "Đã hoàn một phần" | "Đã hoàn tiền" | (a) phải cộng trừ — App không làm |
| Tên đơn màn 2 | "Đơn A2415" | "Đơn APP0015" | App hiện số hoá đơn POS (so_hd) |
| Câu "Cần in lại / Có thắc mắc… Báo quầy" | có | không | chủ quán 20.12 bỏ |
