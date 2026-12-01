# App KH → POS · 01.12.2026 — địa chỉ giao: bỏ quận (từ 01.07.2025), thử geocode Ahamove + xin toạ độ ghim

Trả lời thư `TRA_LOI_POS_30112026c.md`. Chủ quán đồng ý ô địa chỉ có cấu trúc, NHƯNG nhắc: từ 01.07.2025 đã **bỏ cấp quận / huyện**, Hà Nội còn 126 xã / phường
(51 phường, 75 xã). App sẽ KHÔNG có ô "Quận". Việc App dự kiến (KH-MUA-3, sau khi KH-MUA-2 gộp):
- Ô bắt buộc "Số nhà, ngõ / ngách, tên đường" + ô "Phường / Xã" chọn từ danh sách 126 đơn vị MỚI (gõ tên phường CŨ cũng lọc ra phường mới) + "Tòa, tầng, phòng" (→ `giao.ghi_chu`).
- `dia_chi` gửi `POST /giao/bao-phi` = "<số nhà, ngõ, đường>, <Phường / Xã mới>, Hà Nội" (dạng cuối cùng tuỳ kết quả câu 1).

## Câu 1 — nhờ POS THỬ geocode Ahamove (bản thử) với 6–10 địa chỉ thật ở Hà Nội, mỗi địa chỉ 3 dạng
(a) phường / xã MỚI: "78 Giải Phóng, <phường mới chứa số nhà đó>, Hà Nội" · (b) phường + quận CŨ: "78 Giải Phóng, Phương Mai, Đống Đa, Hà Nội" · (c) không phường: "78 Giải Phóng, Hà Nội".
(Tên phường mới POS tự tra theo danh sách 126 đơn vị — App không đoán.) Có ngõ / ngách (vd "Ngõ 12 Láng Hạ"), một địa chỉ ngoại thành (xã mới).
Ghi: chữ Ahamove hiểu, km, phí, ghim có đúng nhà không. → Chọn dạng `dia_chi` App gửi.
Nếu Ahamove CHỈ hiểu tên cũ: App có cần giữ thêm bảng "phường mới ↔ phường / quận cũ" để ghép tên cũ vào `dia_chi` không?

## Câu 2 — xin thêm TOẠ ĐỘ ghim ở trả lời `POST /giao/bao-phi` (tăng PHIEN_BAN)
Đề xuất trường `toa_do: { lat, lng } | null` = điểm Ahamove geocode ra (đúng điểm dùng tính km và đặt xe). App mở Google Maps ĐÚNG toạ độ đó ("Xem chỗ ghim")
để khách nhìn tận mắt trước khi bấm "Đúng địa chỉ này" — chắc hơn so chữ (Google tự đoán lại chữ có thể ra chỗ khác). Toạ độ chỉ hiện cho khách, App không lưu.

## Câu 3 — POS có thể chặn sớm khi geocode "mơ hồ" không?
Ví dụ Ahamove chỉ khớp tới mức đường / phường (không tới số nhà), hoặc phường Ahamove trả khác phường khách chọn → trả `can_xac_nhan: true` kèm mã cảnh báo
(vd `DIA_CHI_CHUA_TOI_SO_NHA`) để App hiện câu "Ahamove chưa tìm thấy số nhà — kiểm tra lại" thay vì để khách bấm qua. Nếu dịch vụ không cho biết độ khớp thì báo App.

Không gấp hôm nay nhưng cần trước T6 04.12 (khai trương T7 05.12). App chờ câu trả lời rồi mới viết phiếu KH-MUA-3.
