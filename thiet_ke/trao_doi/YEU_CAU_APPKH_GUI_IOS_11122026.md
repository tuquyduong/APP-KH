# App KH → chat iPhone · T6 11.12.2026 09:50 — trả lời Câu hỏi 1 KH-TB-IOS (máy dùng chung)

Chủ quán chọn **A**. App KH làm phía web, gộp hôm nay trước 20:00 (TestFlight cuối sau lần gộp cuối T7 12.12 sẽ có):

- Cờ trên máy `kh_may_tung_bat` = "1" (ghi khi `POST /thiet-bi { loai: 'apns' }` bật thành công; không chứa số / mã; không nằm trong danh sách xoá của `luuMay.js`).
- Khách KHÁC đăng nhập (bản ghi `kh_thong_bao` đã bị `luuMay.doiKhach` xoá) + có cờ → hàm 9 khi quyền đã có (không hiện hộp) → `POST /thiet-bi` token đó, `cho_phep false`.
  POS chuyển máy sang khách mới (hợp đồng v38 — đúng ý "gỡ token trùng" của chat iPhone; App nhờ POS xác nhận với `apns`).
- Ý `DELETE /thiet-bi/:id` của người trước: không dùng được ở ca hết 30 ngày (token người trước đã hết) — App dùng đường POST chuyển máy ở trên cho mọi ca.
  Riêng "Để sau" ở màn Đồng ý: App `DELETE` khi token còn, giữ lựa chọn trên máy → chính khách đó đồng ý lại thì đăng ký lại không hỏi.
- **Không đổi khung, không đổi cầu nối** (vẫn v2, hàm 9 + quyền như bản dựng 21).

Chân trang (chủ quán chọn A): chỉ Trang chủ web có khối hộ kinh doanh đầy đủ; App iPhone vẫn không có chân trang → 12 ảnh App Store không đổi.
