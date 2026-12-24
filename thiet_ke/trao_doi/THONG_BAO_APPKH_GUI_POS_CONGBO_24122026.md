# App KH → POS · chat Thông báo website · 24.12.2026 — Điều kiện giao dịch chung BẢN 2

Người gửi: chat App KH. Chủ quán chốt 24.12 07:57: "ra bản mới ngay không có sót. Cần nhất quán tất cả luôn".

## Đã làm ở App (lên web cùng đợt KH-HD64)
- Tệp mới `src/noiDung/coDinh/dieu_kien_v2.md`; App hiện bản 2 ở trang /dieu-kien-giao-dich và mọi chỗ mở Điều kiện. Bản 1 giữ nguyên trong mã (bằng chứng khách đã đồng ý).
- **Đăng 24.12.2026, hiệu lực 31.12.2026** (đủ 7 ngày theo Điều 13 — bản 2 có ghi rõ các hạn chế đang áp dụng); bản 1 áp dụng tới hết 30.12.2026.
- 6 dòng đổi so với bản 1 — đều ghi ĐÚNG quy định POS đang chạy (người soát độc lập đối chiếu code POS origin/main 24.12):
  1. **2.3:** "chưa đồng ý Điều kiện (hoặc chưa xác nhận lại khi App đề nghị theo Điều 13)" — thay "bản Điều kiện đang áp dụng" (App / POS kiểm đồng ý theo số bản Chính sách, không chặn khi Điều kiện lên bản mới).
  2. **5.4 làm tròn tiền mặt:** có tài khoản luôn tròn lên, phần chênh vào tài khoản; vãng lai lẻ ≤ 500đ tròn xuống, ≥ 501đ tròn lên và nhận lại bằng mã hoá đơn; đơn nạp / gift card
     không làm tròn — khớp `server/utils/lamTron.js` (bản 1 ghi "≥ 600đ lên", bỏ trống 501–599đ).
  3. **7.3:** đơn có món được giảm Giờ vàng thì cả đơn không áp dụng giảm theo hạng (giảm đợt vẫn áp dụng) — khớp `utils/giaHang.js` chonGioVang.
  4. **8.3 điểm:** không tính phần trả bằng quà chào mừng (`diemThat.js` qua_amount); nhân điểm theo món / đợt, không nhân dồn với nhau (heSoBan), ưu đãi nhân điểm khi nhập mã
     hoá đơn áp thêm (nhapMaBill); điểm dự kiến trong giỏ; **đơn có giảm giá Giờ vàng không tích điểm, kể cả nhập mã hoá đơn** (DON_FLASH_KHONG_DIEM, chốt 13.10).
  5. **8.4 voucher:** "đơn có giảm giá Giờ vàng chỉ dùng được voucher và mã giảm giá kiểu giảm tiền, không dùng loại giảm theo % (voucher phí giao hàng vẫn dùng bình thường)" —
     thay chữ cũ "Flash sale"; khớp `orders.js` (flashApplied) + v66 LOINHO1.
  6. **Dòng hiệu lực:** ngày hiệu lực + tóm tắt thay đổi.
- Khách **không phải đồng ý lại** (`dong_y_phien_ban` = số bản Chính sách, giữ 2).
- App: món đang được giảm Giờ vàng không còn nhãn "×N điểm" trong lúc Giờ vàng chạy (đơn đó 0 điểm).

## Đề nghị
- **POS:** nếu POS có bản chép Điều kiện (tài liệu, màn quầy, bản in niêm yết) → cập nhật theo bản 2. Không cần đổi cửa / trường.
  Lưu ý khi gộp CT-1b (đơn chương trình đặc biệt không tích điểm): báo App KH để thêm vào 8.3 (ra bản 3).
- **Chat Thông báo website:** hồ sơ online.gov.vn nếu có đính kèm / dẫn nội dung Điều kiện thì dùng bản 2 (cùng trang tuquyduong.com/dieu-kien-giao-dich).
- App iPhone bọc web — tự có bản 2.
