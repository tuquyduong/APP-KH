# KH-DQ-LOI — lối vào Đổi quà ở Ưu đãi (kiểu B) hiện theo quà đang bật ở POS

## Mục tiêu
Chủ quán thấy "chưa có phần đổi điểm": công tắc /admin `hien.dq` mặc định TẮT và ở màn Ưu đãi mới (KH-UUDAI-GON) lối vào chỉ là bấm thanh "Điểm ›", không có chữ
"Đổi quà". Chủ quán xem demo hai kiểu (12.12 ~21:40) và chọn KIỂU B: nút rộng riêng "Đổi điểm lấy quà" dưới thẻ hội viên + 3 thanh. Lối vào hiện khi POS có ≥ 1 quà
đang bật (GET /qua `data[]` không rỗng) — chủ quán bật / tắt quà ở POS là đủ, POS không phải sửa gì; `hien.dq` giữ làm công tắc ẩn khẩn cấp, mặc định BẬT.
Quyết định ghi ở thiet_ke/QUYET_DINH_APPKH.md (12.12 ~21:40).

## Nghiệm thu
- A danh mục /admin: `hien.dq` battat mặc định BẬT; chữ mới của nút qua danh mục — `dq.ud.b.t` "Đổi điểm lấy quà", `dq.ud.b.p` "Dùng điểm đổi voucher, quà tặng"
  (nhóm "Ưu đãi"); kiểu A bỏ hẳn (không hằng chọn kiểu, không mục / CSS riêng của A). Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin (kiemDanhMuc sạch).
  Mục mới tới được ở /admin: Đi tới màn Ưu đãi → Chữ của màn này (nhóm "Ưu đãi") / Tìm chữ "Đổi điểm lấy quà".
- B lối vào (khách đã đăng nhập, màn Ưu đãi): POS có ≥ 1 quà đang bật → nút "Đổi điểm lấy quà" (biểu tượng quà + dòng phụ + ›) ngay dưới thẻ + 3 thanh, trải hết
  bề ngang khu thẻ (360 / 390 / 430 / 820 không vỡ, không tràn); bấm → Kho quà (/uudai/doi-qua). Thanh Điểm cũng mở Kho quà khi có lối vào.
- B phải ẩn: POS không quà (`data[]` rỗng) · /qua lỗi / 404 · /qua chưa về · /admin tắt `hien.dq` (khi tắt KHÔNG gọi /qua) · khách vãng lai (KHÔNG gọi /qua).
  Không có lối vào → thanh Điểm cuộn tới Lịch sử điểm như cũ.
- C mở thẳng /uudai/doi-qua khi POS không có quà đang bật → về /uudai (như khi công tắc tắt). Quà đã đổi / Phiếu quà vẫn mở (khách xem phiếu cũ).
- Luồng hợp lệ không đổi (K5): POS có quà mở thẳng Kho quà vẫn ở lại; Kho quà, đổi voucher, Quà đã đổi, Phiếu quà như KH-DOI-2; 3 thanh, thẻ hội viên, Giờ vàng,
  hàng tab như KH-UUDAI-GON. K9 màu / phông chỉ của demo; K10 chữ cứng không tăng.

## Phạm vi
- viec/KH-DQ-LOI/phieu.md
- viec/KH-DQ-LOI/bang_chung_do.txt
- viec/KH-DQ-LOI/trang_thai.md
- viec/KH-DQ-LOI/doi_chieu_demo.md
- viec/KH-DQ-LOI/so_anh/cap_uudai_360.png
- viec/KH-DQ-LOI/so_anh/cap_uudai_390.png
- viec/KH-DQ-LOI/so_anh/cap_uudai_430.png
- viec/KH-DQ-LOI/so_anh/truoc_sau_uudai_360.png
- viec/KH-DQ-LOI/so_anh/truoc_sau_uudai_390.png
- viec/KH-DQ-LOI/so_anh/truoc_sau_uudai_430.png
- viec/KH-DQ-LOI/so_anh/sau_uudai_820.png
- viec/KH-DQ-LOI/so_anh/kho_qua_390.png
- src/App.jsx
- src/duLieuKhach.js
- src/pages/UuDai.jsx
- src/noiDung/nd/doiQua.js
- src/giaoDien/uu_dai_gon.css
- thiet_ke/QUYET_DINH_APPKH.md
- cong_cu/thu_KHDQLOI.js
- cong_cu/thu_KHDOI1.js
- cong_cu/thu_KHDOI2.js
- cong_cu/thu_KHUUDAIGON.js

## Bài thử cũ sửa
- cong_cu/thu_KHUUDAIGON.js — chỉ ca Chromium: 390 không cần bản /admin bật `hien.dq` (mặc định bật từ việc này); 360 đặt bản /admin TẮT `hien.dq` để vẫn canh "thanh Điểm cuộn tới Lịch sử điểm".

## Bài cũ đổi theo luật mới
KHÔNG miễn — bản sửa đỏ trên gốc, là bài đỏ hợp lệ, có SỐ CA trong bang_chung_do.txt: thu_KHDOI1 (B8) và thu_KHDOI2 (A8) — `hien.dq` mặc định BẬT thay vì TẮT (quyết định 12.12 ~21:40).

## Ngân sách
~40 dòng src + ~200 dòng thử.
**Phương án đơn giản nhất đã xét:** dùng lại kho dùng chung `taoCua` (cửa Kho quà, ngoài nhóm làm mới ngầm) + MỘT hàm `dungCoQuaDoi(bat)` cho cả Ưu đãi lẫn App.jsx;
nút dùng khuôn `.support-row` của demo; không cửa POS mới, không thư viện, không đổi bố cục khác.

## Đổi cấu trúc DB
không

## Câu hỏi
(không)

## Phát hiện
(máy ghi ở trang_thai.md)
