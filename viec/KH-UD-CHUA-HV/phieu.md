# KH-UD-CHUA-HV — Ưu đãi: thẻ của khách CHƯA là hội viên hiện mờ + "Chưa là hội viên", chạm → mua thẻ
<!-- Việc thường [Th] (giao diện). Chủ quán 18.12 19:22 (ảnh khoanh thẻ đầu Ưu đãi): "Khách chưa là thành viên thì nên hiển thị kiểu khác ví dụ mờ đi và có chữ gì đó". -->
## Mục tiêu
1. Đầu Ưu đãi (DaiHang): khách ĐÃ đăng nhập, /toi đã về, không có hạng còn hạn (chưa hạng / hết hạn — cùng hàm trangThaiTheUuDai) → thẻ "Thẻ hội viên" MỜ đi, đè chữ
   "Chưa là hội viên" + dòng nhỏ mời mua thẻ; chạm thẻ → màn Hạng thành viên (/uudai/hang) thay Tài khoản. Nút mã thành viên (QR) giữ rõ, bấm được như cũ.
2. Khách có hạng: không đổi. /toi lỗi (không biết hạng) → thẻ chung như cũ, KHÔNG mờ (không nói sai "chưa là hội viên").
3. Sửa được ở /admin (§11): chữ `ud.the.chuaHv`, `ud.the.chuaHv.p`; công tắc `hien.ud.the.mo` (tắt → thẻ như cũ, chạm → Tài khoản).
## Phạm vi
viec/KH-UD-CHUA-HV/phieu.md
viec/KH-UD-CHUA-HV/bang_chung_do.txt
viec/KH-UD-CHUA-HV/trang_thai.md
viec/KH-UD-CHUA-HV/doi_chieu_demo.md
viec/KH-UD-CHUA-HV/so_anh/
src/pages/UuDai.jsx
src/giaoDien/uu_dai_gon.css
src/noiDung/nd/taiKhoan.js
cong_cu/thu_KHUDCHUAHV.js
## Nghiệm thu
- A1 chưa hạng / hết hạn: thẻ có lớp mờ + 2 dòng chữ có data-nd; chạm → /uudai/hang; QR mở mã thành viên.
- A2 có hạng: thẻ hạng, không mờ, chạm → Tài khoản. /toi lỗi: không mờ.
- A3 công tắc hien.ud.the.mo tắt → như cũ. Mục mới có khoá + data-nd, tới được ở /admin: Đi tới màn → "Ưu đãi" → Chữ của màn này / Tìm chữ.
- A4 Chromium 360 / 390 / 430 không tràn, chữ không tràn khỏi thẻ; ảnh so_anh/.
- A5 npm test + cổng ĐẠT.
## Thao tác chủ quán thử tay
1. Đăng nhập tài khoản thử (chưa mua thẻ) → Ưu đãi: thẻ trái mờ, có chữ "Chưa là hội viên".
2. Chạm thẻ → ra màn Hạng thành viên.
