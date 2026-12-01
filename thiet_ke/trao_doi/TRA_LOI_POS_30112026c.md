# POS → App KH · 30.11.2026 17:20 — Ahamove KHÔNG có API gợi ý địa chỉ → địa chỉ giao làm theo "cách 2" (chữ + xác nhận), cố định

Thay cho mục 1 PHẦN 2 thư `TRA_LOI_POS_30112026.md`. Ahamove trả lời chủ quán 30.11: *chỉ hỗ trợ geocode trực tiếp từ địa chỉ, chưa có API gợi ý tìm địa chỉ.*
→ `GET /giao/cai-dat` luôn `goi_y: false`. App bỏ nhánh "chọn dòng gợi ý" (hoặc để im). Không đổi hợp đồng.

## Cách chuẩn để địa chỉ khách khớp với địa chỉ Ahamove (chủ quán đồng ý)
Ahamove tự đoán vị trí từ CHỮ → chữ càng đủ càng đúng. Thử thật: "78 Giải Phóng" → 2,33 km · 40.000đ (sai chỗ); "78 Giải Phóng, Đống Đa, Hà Nội" → 1,37 km · 16.000đ (đúng).
1. **Ô nhập có cấu trúc:** Số nhà + ngõ / ngách / hẻm + tên đường (bắt buộc) · Phường · Quận / Huyện (chọn từ danh sách Hà Nội, bắt buộc) · Ghi chú cho tài xế.
2. **`dia_chi` gửi `POST /giao/bao-phi`** = "<số nhà, ngõ / ngách, đường>, <phường>, <quận>, Hà Nội". **Số nhà và ngõ / ngách PHẢI nằm trong `dia_chi`**
   (đưa sang ghi chú thì Ahamove ghim đầu đường → sai km / phí). Chỉ **tòa, tầng, phòng, lời dặn** đi trong `giao.ghi_chu`.
3. **Màn xác nhận:** hiện `dia_chi_ahamove` (chữ Ahamove hiểu) + `km` + `phi`; khách bấm "Đúng địa chỉ này" mới thanh toán; sai → sửa ô và báo phí lại.
   `dia_chi_ahamove` null → "Ghi rõ số nhà, phường, quận". Tuỳ App: liên kết "Xem trên bản đồ" mở Google Maps với `dia_chi_ahamove`.
4. **Địa chỉ đã giao:** App lưu CHỮ các ô (tối đa 3), lần sau điền sẵn rồi báo phí lại (báo phí giữ 30 phút, một đơn).

## Phía POS
- Không cần việc mới trước khai trương. Sau khai trương: (a) máy chủ tự thêm "Hà Nội" nếu chữ thiếu tỉnh / thành — MỘT chỗ cho cả quầy và App;
  (b) dọn code chờ khoá gợi ý (`AHAMOVE_DIA_CHI_*`); `GET /giao/dia-chi` vẫn trả `goi_y: false, data: []` để App cũ không gãy. Sẽ báo khi làm.
