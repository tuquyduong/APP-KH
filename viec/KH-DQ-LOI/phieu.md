# KH-DQ-LOI — lối vào Đổi quà ở Ưu đãi (kiểu A: "Đổi quà ›" trên thanh Điểm) hiện theo quà đang bật ở POS

## Mục tiêu
Chủ quán thấy "chưa có phần đổi điểm": công tắc /admin `hien.dq` mặc định TẮT và ở màn Ưu đãi mới (KH-UUDAI-GON) lối vào chỉ là bấm thanh "Điểm ›", không có chữ
"Đổi quà". Chủ quán xem demo hai kiểu, chọn B lúc ~21:40 rồi ĐỔI Ý 21:46 chọn KIỂU A ("cho nhanh"): thanh Điểm ghi "120 điểm" + chữ nhỏ "Đổi quà ›" thay dấu ›, KHÔNG nút riêng.
Lối vào hiện khi POS có ≥ 1 quà đang bật (GET /qua `data[]` không rỗng) — chủ quán bật / tắt ở POS (thư POS: công tắc tắt → `data: []`, POST đổi 403 mã dự kiến
`DOI_QUA_TAT`; App không đọc trường mới); `hien.dq` giữ làm công tắc ẩn khẩn cấp, mặc định BẬT. Quyết định ghi ở thiet_ke/QUYET_DINH_APPKH.md (12.12 21:46).

## Nghiệm thu
- A danh mục /admin: `hien.dq` battat mặc định BẬT; chữ trên thanh qua danh mục — `dq.ud.nut` "Đổi quà ›" (đã có), MỚI `dq.ud.diem` "điểm" (nhãn ngắn khi có lối),
  MỚI `dq.loi.DOI_QUA_TAT` "Quán đang tạm dừng đổi quà." (POS tắt Đổi quà lúc khách đang ở Kho quà, POS không gửi lời) — nhóm "Ưu đãi" / "Kho quà"; kiểu B bỏ hẳn
  (không hằng chọn kiểu, không nút / CSS / mục riêng của B). Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin (kiemDanhMuc sạch).
  Mục mới tới được ở /admin: Đi tới màn Ưu đãi → Chữ của màn này (nhóm "Ưu đãi") / Tìm chữ "Đổi quà"; Đi tới màn Kho quà → Chữ của màn này / Tìm chữ "tạm dừng đổi quà".
- B lối vào (khách đã đăng nhập, màn Ưu đãi): POS có ≥ 1 quà đang bật → thanh Điểm "120 điểm" + chữ nhỏ "Đổi quà ›" (thay dấu ›), gọn trong thanh, một dòng,
  nhãn không bị cắt (360 / 390 / 430 / 820 không vỡ, không tràn); chạm chữ hay cả thanh → Kho quà (/uudai/doi-qua). Không nút riêng.
- B phải ẩn "Đổi quà ›" (thanh Điểm như cũ "Điểm tích lũy ›"): POS không quà (`data[]` rỗng) · /qua lỗi / 404 · /qua chưa về · /admin tắt `hien.dq` (khi tắt KHÔNG gọi /qua) · khách vãng lai (KHÔNG gọi /qua).
  Không có lối vào → thanh Điểm cuộn tới Lịch sử điểm như cũ.
- C mở thẳng /uudai/doi-qua khi POS không có quà đang bật → về /uudai (như khi công tắc tắt). Quà đã đổi / Phiếu quà vẫn mở (khách xem phiếu cũ).
- D POS vừa tắt Đổi quà lúc khách đang ở Kho quà: POST /qua/:id/doi trả 403 `DOI_QUA_TAT` không kèm lời → hộp báo "Quán đang tạm dừng đổi quà."; POS gửi lời → lời POS nguyên văn (như mọi mã đổi quà).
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
- src/pages/DoiQua.jsx
- src/duLieuKhach.js
- src/pages/UuDai.jsx
- src/noiDung/nd/doiQua.js
- src/giaoDien/uu_dai_gon.css
- thiet_ke/QUYET_DINH_APPKH.md
- cong_cu/thu_KHDQLOI.js
- cong_cu/thu_KHDOI1.js
- cong_cu/thu_KHDOI2.js
- cong_cu/thu_KHUUDAIGON.js
- cong_cu/thu_KHUI3d.js

## Bài thử cũ sửa
- cong_cu/thu_KHUUDAIGON.js — chỉ ca Chromium: 390 không cần bản /admin bật `hien.dq` (mặc định bật từ việc này) và nhãn thanh Điểm khi có lối Đổi quà là "điểm"; 360 đặt bản /admin TẮT `hien.dq` để vẫn canh "thanh Điểm cuộn tới Lịch sử điểm".

- cong_cu/thu_KHUI3d.js — chỉ ca Chromium B4: danh sách cửa Ưu đãi (đã đăng nhập) gọi thêm `/qua` (≤ 1 lần) — lối Đổi quà hỏi POS có quà đang bật không.

## Bài cũ đổi theo luật mới
KHÔNG miễn — bản sửa đỏ trên gốc, là bài đỏ hợp lệ, có SỐ CA trong bang_chung_do.txt: thu_KHDOI1 (B8) và thu_KHDOI2 (A8; ca Chromium "công tắc TẮT" nay đặt bản /admin ghi `hien.dq` false) — `hien.dq` mặc định BẬT thay vì TẮT (quyết định 12.12 21:46).

## Ngân sách
~30 dòng src + ~200 dòng thử.
**Phương án đơn giản nhất đã xét:** dùng lại kho dùng chung `taoCua` (cửa Kho quà, ngoài nhóm làm mới ngầm) + MỘT hàm `dungCoQuaDoi(bat)` cho cả Ưu đãi lẫn App.jsx;
chữ "Đổi quà ›" là con của thanh Điểm (chỗ dấu ›, màu nút đổi quà của demo); không cửa POS mới, không thư viện, không đổi bố cục khác.

## Đổi cấu trúc DB
không

## Câu hỏi
(không)

## Phát hiện
(máy ghi ở trang_thai.md)
