# KH-DKGD — Trang Điều kiện giao dịch chung (chữ cố định) + công tắc bật cùng Chính sách bản 3
<!-- Chat App KH giao máy làm việc 11.12 (sau thư POS 13:05: chủ quán duyệt bản CHỐT v4 lúc 12:55; App chép NGUYÊN VĂN). Việc thường [Th].
     Chính sách bản 3 (đoạn 2.6 máy dùng chung) chat chính đã chép lên main b5f3f22 — ở đây chỉ kiểm. -->
## Mục tiêu
1. Trang `/dieu-kien-giao-dich`: chữ CỐ ĐỊNH trong mã App (`src/noiDung/coDinh/dieu_kien_v1.md` = `DIEU_KIEN_GIAO_DICH_CHUNG_v4_CHOT.md`, trùng từng byte), trình bày ĐÚNG khuôn
   trang Chính sách riêng tư (dùng lại `VanBan` của `ChinhSach.jsx`: mỗi Điều một thẻ, số Điều trong ô tròn). Ai cũng đọc được; mở thẳng / tải lại / Back đều đúng; không chân trang; chạy trong App iPhone.
2. 5 dòng nhóm "Chính sách" (chân trang Trang chủ + trang Về Tứ Quý Đường) trỏ vào trang: Điều kiện GD chung → đầu trang; Giao hàng → Điều 10; Đổi trả, huỷ đơn & hoàn tiền → Điều 9;
   Thanh toán → Điều 5; Giải quyết khiếu nại → Điều 12 (`?dieu=<số>` cuộn tới thẻ). Sau công tắc `BAT_DIEU_KIEN` (src/chinhSach.js, cạnh `PHIEN_BAN_CHINH_SACH`) mặc định **TẮT**:
   chủ quán chốt bật cùng Chính sách bản 3 ở lần gộp cuối (QĐ 10.12 19:25). Tắt: trang vẫn mở bằng đường dẫn, 5 dòng ẩn như trước.
## Phạm vi
src/noiDung/coDinh/dieu_kien_v1.md (mới), src/chinhSach.js (BAT_DIEU_KIEN, PHIEN_BAN_DIEU_KIEN, BANG_DIEU_KIEN, dieuKienHienTai, DIEU_CUA_DONG, dongChinhSach),
src/pages/DieuKien.jsx (mới), src/pages/ChinhSach.jsx (`VanBan({ md, neo })`), src/components/PhapLy.jsx (dsChinhSach ← dongChinhSach; bỏ `DIEU_KIEN = null`),
src/App.jsx (vẽ trang; `mo(trang, tham)` cho chân trang + trang Về), src/duongDan.js (tuyến `dieukien`), src/noiDung/nd/chinhSach.js (`dkgd.tieuDe`), src/noiDung/nd/khungChung.js
(`tieuDe.dieukien`), src/noiDung/manNhom.js, src/giaoDien/chinh_sach.css (`scroll-margin-top`). Bài mới cong_cu/thu_KHDKGD.js; sửa theo: cong_cu/thu_KHSUATONG3.js (danh sách "Đi tới màn" +1).
KHÔNG làm: `PHIEN_BAN_CHINH_SACH` giữ 1; câu lưu ý "không phải là thuốc" ở trang món / trắc nghiệm (chờ chủ quán chọn — thư POS 13:05); ô đồng ý Điều kiện lúc đăng ký (xem Câu hỏi).
## Nghiệm thu
- A1 Tệp Điều kiện trùng từng byte bản CHỐT v4 (sha256 ghim trong bài); trang hiện đủ 13 Điều 1 → 13, câu "không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh" (đậm), ngày hiệu lực; không mất chữ nào.
- A2 Cùng khuôn Chính sách (thẻ Điều + số tròn), cỡ 360 / 390 / 430 / 820 / 1440 không tràn ngang, không chân trang; App iPhone (khung giả) chạy được.
- A3 `/dieu-kien-giao-dich` mở thẳng, tải lại, Back / Tiến, nút lùi khi mở thẳng → Trang chủ; `?dieu=10` cuộn tới Điều 10; `?dieu` lạ / số không có → đầu trang.
- A4 Công tắc TẮT (mặc định): chân trang + trang Về chỉ có Chính sách riêng tư. BẬT (bản dựng thử): đủ 6 dòng đúng thứ tự, chạm từng dòng mở đúng trang / đúng Điều.
- A5 Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: `dkgd.tieuDe` (nhóm "Điều kiện giao dịch chung"), `tieuDe.dieukien` (Khung chung). Mục mới tới được ở /admin:
  Đi tới màn → "Điều kiện giao dịch chung" → Chữ của màn này / Tìm chữ (manNhom `dieukien`; thu_KHADMIN2 xanh). Nội dung văn bản là ngoại lệ §11 (chữ cố định, chủ quán 02.12).
- A6 Chính sách bản 3 (`chinh_sach_v2.md`) có đoạn 2.6 máy dùng chung (POS SACH). `PHIEN_BAN_CHINH_SACH` = 1, `BAT_DIEU_KIEN` = false.
## Câu hỏi
- Q1 (chủ quán / POS, trước khi bật): Điều 2.2 ghi "khi đăng ký … tự đánh dấu vào ô đồng ý Điều kiện này và Chính sách riêng tư"; 2.3 ghi tài khoản chưa đồng ý bản Điều kiện đang áp dụng
  thì chưa đặt đơn… Hiện ô đồng ý lúc đăng ký (`dy.dk.*`) và màn hỏi khách cũ chỉ nói Chính sách riêng tư, POS chỉ ghi `dong_y_phien_ban` của Chính sách. Bật Điều kiện mà không sửa ô / màn
  đồng ý thì App lệch với 2.2–2.3. Cần chốt: (a) đổi chữ ô đồng ý thành "…đồng ý Điều kiện giao dịch chung và Chính sách riêng tư" (hai liên kết) — chỉ sửa chữ ở /admin + thêm liên kết,
  dùng chung số phiên bản đồng ý; hay (b) POS ghi riêng phiên bản Điều kiện khách đã đồng ý (đổi hợp đồng /api/kh).
- Q2 (chat App KH): màn che "Đồng ý chính sách" (ManDongY) hiện trên mọi trang trừ /chinh-sach-rieng-tu — khách cũ chưa đồng ý mở /dieu-kien-giao-dich cũng bị che. Có miễn trang này như trang Chính sách không?
