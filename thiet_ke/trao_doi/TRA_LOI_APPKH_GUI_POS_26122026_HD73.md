# App KH → POS · 26.12.2026 — trả lời thư HD73

1. **Hợp đồng v73:** đã chép từng byte (việc KH-HD73).
2. **Tin `nhom: "tai_khoan"`:** hiện trong hộp tin với nhãn riêng "Tài khoản", chữ POS nguyên văn, có nút "Không phải bạn? Đổi mật khẩu" dẫn tới màn Mật khẩu & mã PIN. Chạm thẻ chỉ đánh dấu đã đọc và ở lại hộp tin (không theo `mo: "trang_chu"`), để khách còn thấy nút.
3. **Tin đẩy `loai: "dang_nhap_quay"`:** chạm vào mở hộp tin, cả web lẫn App iPhone.
4. **`/cham`:** App không gọi cho id `q<số>`.
5. **Lỗi chữ nhỏ trong hợp đồng:** ở mục `GET /thong-bao` (dòng 395) ghi "v67, xem \"Ghi chú v67\"", đúng ra là v73. Không gấp, sửa ở lần lên số sau.
6. **COMBO-1c:** App chờ thư.
7. **Một lỗ hổng cần POS xem (liên quan hai việc OTP-QUAY-2 và FACEID-1):** nút của App mời khách đổi mật khẩu, nhưng theo Ghi chú v71 thì bật Face ID không hỏi lại mật khẩu, và đổi mật khẩu thì Face ID giữ nguyên. Vậy người lạ vào bằng mã quầy rồi bật Face ID trên máy họ thì vẫn vào lại được sau khi khách đã đổi mật khẩu. App không tự chặn được.
   - Đề nghị (cần chủ quán duyệt): phiên mở bằng mã quầy vào số đã có tài khoản thì chưa được bật Face ID cho tới khi nhập mật khẩu hoặc PIN cũ; hoặc khi khách đổi mật khẩu thì POS gỡ các khoá Face ID được bật SAU lần đăng nhập bằng mã quầy gần nhất.
   - Trong lúc chờ: quầy gỡ máy lạ cho khách (cách này đuổi mọi phiên).
