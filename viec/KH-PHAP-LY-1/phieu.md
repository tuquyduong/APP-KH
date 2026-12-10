# KH-PHAP-LY-1 — Thông tin bắt buộc theo Luật TMĐT: chân trang web + trang "Về Tứ Quý Đường & chính sách"
<!-- Theo thư POS YEU_CAU_POS_GUI_APPKH_10122026.md + …b.md (chủ quán duyệt chân trang + mục App 09.12 17:08; bỏ dòng đồng ý ở Thanh toán 14:44).
     Việc thường [Th], chat làm. Phiếu viết bù sau khi gộp (soát độc lập 10.12 nhắc thiếu). -->
## Mục tiêu
Mọi trang web có chân trang 3 tầng (hộ kinh doanh · liên hệ · chính sách · hỗ trợ); App iPhone có trang "Về Tứ Quý Đường & chính sách" thay chân trang.
## Phạm vi
src/components/PhapLy.jsx, src/pages/VeTuQuyDuong.jsx, src/giaoDien/phap_ly.css, src/noiDung/nd/phapLy.js, src/noiDung/lienHe.js (6 trường HKD + linkBct),
src/App.jsx, src/pages/TaiKhoan.jsx, src/pages/TrangChu.jsx (lối vào trong App iPhone), src/duongDan.js, manNhom.js, khungChung.js, chinhSach.js (li2) + chinh_sach_v2.md (chưa bật).
## Nghiệm thu
- A1 Chân trang mọi trang, mọi cỡ màn; không trong App iPhone, không ở /admin; dòng cuối nằm trên thanh tab / thanh sửa (360 · 390 · 430 · 1440).
- A2 Điện thoại: Hộ kinh doanh luôn mở, 3 nhóm gập; ≥ 1024: 4 cột.
- A3 Trường POS trống → dòng ẩn; ngày cấp DD/MM/YYYY; Điều kiện giao dịch chung chưa đăng → chỉ Chính sách riêng tư.
- A4 Trang /ve-tu-quy-duong ai cũng xem được, khuôn của App (thẻ thương hiệu, nhóm như Tài khoản, dòng › ); Tài khoản thay dòng Chính sách bằng dòng này; App iPhone có lối ở Trang chủ.
- A5 Khẩu hiệu tầng trên chỉ "Đông Y Dưỡng Thể" (chủ quán 15:19).
- A6 Biểu tượng "Đã thông báo Bộ Công Thương" làm sẵn: chỉ hiện khi dán link online.gov.vn ở /admin; link / ảnh khác miền bị chặn.
- A7 Mọi chữ mới có khoá + data-nd, tới được ở /admin (nhóm Chân trang ở mọi màn; nhóm Về Tứ Quý Đường).
