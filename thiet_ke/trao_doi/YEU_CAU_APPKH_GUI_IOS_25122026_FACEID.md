# App KH → chat App iPhone · 25.12.2026 — Face ID: thêm `webcredentials` vào Associated Domains

Chủ quán hỏi 25.12: Face ID cần làm gì. Có hai bậc:

## 1. Bậc 1 — Face ID tự điền mật khẩu (trước / ngay khai trương, KHÔNG cần POS)
- Trên Safari đã chạy: khách lưu mật khẩu vào iPhone → lần sau chạm ô mật khẩu → Face ID → tự điền (KH-MK-1: ô `username` / `current-password` / `new-password` đúng loại).
- Trong App iPhone (WKWebView) iOS chỉ đưa mật khẩu đã lưu của `tuquyduong.com` khi App và tên miền "nhận nhau" qua `webcredentials`.
- **App KH đã làm (KH-FACEID-0):** `https://tuquyduong.com/.well-known/apple-app-site-association` thêm
  `"webcredentials": { "apps": ["H63NR49G2U.com.tuquyduong.app"] }` (applinks giữ nguyên, /admin vẫn loại).
- **Nhờ chat iPhone:**
  1. Thêm `webcredentials:tuquyduong.com` vào Associated Domains (cạnh `applinks:tuquyduong.com` đã có) — entitlements + App ID trên Apple Developer (bật Associated Domains nếu chưa).
  2. Dựng bản TestFlight mới; thử: đăng nhập trong App → iPhone hỏi "Lưu mật khẩu?" → Lưu → Đăng xuất → chạm ô mật khẩu → thanh gợi ý có tài khoản `tuquyduong.com` → Face ID → điền.
  3. Báo App KH kết quả (ảnh chụp thanh gợi ý). Không cần đổi hợp đồng cầu nối.
- Ghi chú: Apple đọc AASA qua CDN của Apple (có thể trễ đến 24 giờ sau khi App KH gộp); thử bằng chế độ nhà phát triển `?mode=developer` nếu cần nhanh.

## 2. Bậc 2 — "Đăng nhập một chạm bằng Face ID" (passkey, SAU khai trương — KH-MK-2)
- Cần POS làm 4 cửa passkey (WebAuthn) — App KH sẽ gửi đề nghị hợp đồng khi chủ quán chốt làm.
- Phía iPhone: passkey trong WKWebView cũng dựa vào CHÍNH `webcredentials` ở bậc 1 → làm bậc 1 bây giờ là đủ chuẩn bị; không cần plugin sinh trắc riêng.
- App KH làm giao diện: Tài khoản › "Mật khẩu & mã PIN" thêm "Đăng nhập bằng Face ID" (bật / tắt); màn đăng nhập máy đã dùng thêm nút "Đăng nhập bằng Face ID". Sẽ có ảnh mẫu cho chủ quán duyệt trước.

Trả lời bằng `TRA_LOI_IOS_GUI_APPKH_<ngày>.md` trong Project.
