# KH-THE-ANH-2 — Thẻ hạng: ảnh vuông của POS phủ kín khung, khung −% ngang hàng logo
<!-- Chat App KH tự làm theo lời chủ quán 10.12 08:02 ("khung % hơi lệch lên trên — xem lại ảnh gốc"). Việc thường [Th], chat làm. Phiếu viết bù sau khi gộp (soát độc lập 10.12 nhắc thiếu). -->
## Mục tiêu
Ảnh thẻ hạng POS là ảnh vuông 420 có thẻ giữa nền kem → App tìm hình thẻ trong ảnh, phóng / cắt cho thẻ phủ kín khung; khung −% đúng vị trí mẫu.
## Phạm vi
src/khungThe.js (mới), src/components/TheHoiVien.jsx, cong_cu/thu_KHTHEANH2.js. Không đổi /api/kh, không đổi CSS khung −%.
## Nghiệm thu
- A1 timKhungThe tìm đúng thẻ (Vàng sáng giữa, Kim Cương tối), đo nhiều hàng / cột.
- A2 Không nền trơn / sai tỉ lệ / quá nhỏ / dữ liệu hỏng → null (giữ cover cũ).
- A3 kieuKhungThe phủ kín khung theo chiều thiếu hơn (cả thẻ dẹt 1,75 — không lộ nền đáy).
- A4 Chỉ thẻ lớn dùng kiểu cắt; hook gọi trước mọi lối ra sớm.
- B1–B4 Chromium 360 · 390 · 430: thẻ trong ảnh trùng mép khung; khung −% cách mép trên ~6cqw; ảnh đúng khung → không cắt.
- Không gọi mạng ngoài api.js (K1) — đọc điểm ảnh bằng Image + canvas; đọc hỏng → cover cũ.
