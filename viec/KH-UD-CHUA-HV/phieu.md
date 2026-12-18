# KH-UD-CHUA-HV — Ưu đãi: thẻ của khách CHƯA là hội viên hiện mờ + "Chưa là hội viên", chạm → mua thẻ; "Nhập mã hoá đơn" chuyển sang Tài khoản
<!-- Việc thường [Th] (giao diện). Chủ quán 18.12 19:22 (ảnh khoanh thẻ đầu Ưu đãi): "Khách chưa là thành viên thì nên hiển thị kiểu khác ví dụ mờ đi và có chữ gì đó".
     19:25 (ảnh Tài khoản sau đăng nhập lần đầu + ảnh khoanh khối Nhập mã ở Ưu đãi): "nên chuyển phần nhập hoá đơn từ tab ưu đãi về đây để khách đăng nhập là thấy ngay". -->
## Mục tiêu
1. Đầu Ưu đãi (DaiHang): khách ĐÃ đăng nhập, /toi đã về, không có hạng còn hạn (chưa hạng / hết hạn — cùng hàm trangThaiTheUuDai) → thẻ "Thẻ hội viên" MỜ đi, đè chữ
   "Chưa là hội viên" + dòng nhỏ mời mua thẻ; chạm thẻ → màn Hạng thành viên (/uudai/hang) thay Tài khoản. Nút mã thành viên (QR) giữ rõ, bấm được như cũ.
2. Khách có hạng: không đổi. /toi lỗi (không biết hạng) → thẻ chung như cũ, KHÔNG mờ (không nói sai "chưa là hội viên").
3. Sửa được ở /admin (§11): chữ `ud.the.chuaHv`, `ud.the.chuaHv.p`; công tắc `hien.ud.the.mo` (tắt → thẻ như cũ, chạm → Tài khoản).
4. Tài khoản: hàng "Nhập mã hoá đơn" (HangNhapMa, cùng khuôn hàng) là hàng ĐẦU mục "Của tôi", ngay dưới thẻ hội viên; công tắc `hien.tk.nhapMa` (bật sẵn).
   Ưu đãi: khối "Nhập mã trên hoá đơn" mặc định ẨN (`hien.ud.nhapMa` macDinh false — bật lại được ở /admin). Trang chủ / Ví giữ hàng như cũ.
   manNhom: tuyến taikhoan gắn nhóm "Nhập mã hoá đơn" (Chữ của màn này).
## Phạm vi
viec/KH-UD-CHUA-HV/phieu.md
viec/KH-UD-CHUA-HV/bang_chung_do.txt
viec/KH-UD-CHUA-HV/trang_thai.md
viec/KH-UD-CHUA-HV/doi_chieu_demo.md
viec/KH-UD-CHUA-HV/so_anh/
src/pages/UuDai.jsx
src/pages/TaiKhoan.jsx
src/App.jsx
src/noiDung/nd/nhapMa.js
src/noiDung/manNhom.js
cong_cu/thu_KHND3c.js
cong_cu/thu_KHUUDAIGON.js
cong_cu/thu_KHNHAPMA2.js
cong_cu/thu_KHUI3d.js
src/giaoDien/uu_dai_gon.css
src/noiDung/nd/taiKhoan.js
cong_cu/thu_KHUDCHUAHV.js
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: mỗi bản sửa ĐỎ trên gốc 570e9c6, xanh trên nhánh. -->
- cong_cu/thu_KHUUDAIGON.js — B2 chạm thẻ: chưa hội viên → moHang(), có hạng → moTaiKhoan.
- cong_cu/thu_KHND3c.js — KHONG_GAN thêm công tắc hien.ud.the.mo (ndHien, không phần tử riêng).
- cong_cu/thu_KHNHAPMA.js — A5 bốn chỗ mở /nhapma (thêm Tài khoản).
## Bài thử cũ sửa
<!-- Sửa CHỈ ở phần Chromium (cổng chạy KHONG_TRINH_DUYET=1 → bản gốc vẫn xanh trên mã nhánh); phần trình duyệt chạy thật ở máy làm việc, ghi trong trang_thai.md. -->
- cong_cu/thu_KHNHAPMA2.js — B6 Chromium: Ưu đãi không còn hàng nhập mã; Tài khoản có hàng đầu mục Của tôi → /nhapma.
- cong_cu/thu_KHUI3d.js — B2 Chromium (đã đăng nhập): Ưu đãi không còn hàng nhập mã.
## Nghiệm thu
- A1 chưa hạng / hết hạn: thẻ có lớp mờ + 2 dòng chữ có data-nd; chạm → /uudai/hang; QR mở mã thành viên.
- A2 có hạng: thẻ hạng, không mờ, chạm → Tài khoản. /toi lỗi: không mờ.
- A3 công tắc hien.ud.the.mo tắt → như cũ. Mục mới có khoá + data-nd, tới được ở /admin: Đi tới màn → "Ưu đãi" → Chữ của màn này / Tìm chữ.
- A4 Chromium 360 / 390 / 430 không tràn, chữ không tràn khỏi thẻ; ảnh so_anh/.
- A5 Tài khoản: hàng Nhập mã hoá đơn đầu mục Của tôi, chạm → /nhapma; Ưu đãi mặc định không còn khối nhập mã; bật hien.ud.nhapMa → hiện lại.
- A6 npm test + cổng ĐẠT.
## Thao tác chủ quán thử tay
1. Đăng nhập tài khoản thử (chưa mua thẻ) → Ưu đãi: thẻ trái mờ, có chữ "Chưa là hội viên".
2. Chạm thẻ → ra màn Hạng thành viên.
3. Tài khoản: hàng "Nhập mã hoá đơn" ngay dưới thẻ; Ưu đãi không còn khối nhập mã.
