# KH-QUA-DA-DOI — dòng "Quà đã đổi ›" ở Tài khoản (xem lại phiếu quà lúc nào cũng được) + làm mới kho quà khi POS tắt Đổi quà

## Mục tiêu
Chủ quán đồng ý 22:53 12.12: thêm dòng **"Quà đã đổi ›"** ở tab Tài khoản (khách đã đăng nhập) để LÚC NÀO cũng xem lại được phiếu quà đã đổi (mã phiếu chờ nhận ở
quầy, voucher đã đổi) — kể cả khi POS tắt hết quà / tắt Đổi quà (khi đó lối "Đổi quà ›" ở thanh Điểm ẩn và Kho quà không vào được, theo KH-DQ-LOI 21:46).
Trước việc này màn Quà đã đổi chỉ vào được từ ô trong Kho quà (DoiQua.jsx `dq-cua`) hoặc gõ /uudai/qua.
Sửa kèm (soát KH-DQ-LOI): đổi quà bị 403 `DOI_QUA_TAT` → làm mới kho quà (cửa `cuaKhoQua` + danh sách màn) để danh sách và lối vào ẩn đúng; kho quà làm mới khi
khách quay lại App (visibilitychange) nếu bản đã cũ ≥ 5 phút.

## Nghiệm thu
- A Tài khoản (đã đăng nhập): dòng "Quà đã đổi ›" (huy hiệu quà `#m-gift` của demo, khuôn `.menu-item.acc-it` như các dòng Tài khoản, K9) ngay dưới dòng
  "Điểm, ví và voucher" (nhóm Của tôi — gần điểm / ưu đãi). Chạm → /uudai/qua (Quà đã đổi). Hiện khi công tắc /admin `hien.dq` bật (mặc định bật) và
  `hien.tk.quaDaDoi` bật (mặc định bật) — KHÔNG phụ thuộc POS có quà hay không, Tài khoản KHÔNG gọi /qua. Khách vãng lai (Tài khoản rút gọn) không thấy.
- A danh mục /admin: MỚI `tk.quaDaDoi` "Quà đã đổi", `tk.quaDaDoi.phu` "Mã phiếu chờ nhận, voucher đã đổi", `hien.tk.quaDaDoi` (battat, mặc định bật) — nhóm
  "Tài khoản" (manNhom đã gắn cho taikhoan). Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin (kiemDanhMuc sạch).
  Mục mới tới được ở /admin: Đi tới màn Tài khoản → Chữ của màn này / Tìm chữ "Quà đã đổi".
- B /uudai/qua và /uudai/qua/<mã> KHÔNG bị đá về khi POS không có quà (chỉ khi `hien.dq` tắt). Nút lùi của Quà đã đổi: vào từ Tài khoản → về Tài khoản; vào từ
  Kho quà → về Kho quà (lịch sử trong App); mở thẳng (không lịch sử) → về /taikhoan (chỗ luôn có lối vào — trước: /uudai/doi-qua, bị đá tiếp về /uudai khi POS không quà).
- C Kho quà: đổi bị 403 `DOI_QUA_TAT` → đóng hộp, báo "Quán đang tạm dừng đổi quà." (lời POS nếu có) bằng dải báo của App, lấy lại `cuaKhoQua` + danh sách màn
  → POS trả rỗng thì App đưa về Ưu đãi và lối "Đổi quà ›" ẩn (luật KH-DQ-LOI); lỗi đổi khác giữ như cũ (báo trong hộp).
- C kho quà (`cuaKhoQua`) làm mới khi khách quay lại App (visibilitychange) nếu bản cũ ≥ 5 phút — dùng `napNeuCu` sẵn có ở duLieuKhach.js, chỉ khi công tắc bật
  (cùng hàm `dungCoQuaDoi(bat)`; tắt / vãng lai → không gọi /qua).
- Luồng hợp lệ không đổi (K5): Kho quà, đổi voucher, Quà đã đổi, Phiếu quà như KH-DOI-2 / KH-DQ-LOI; các dòng Tài khoản khác giữ thứ tự. K9 màu / phông chỉ của demo;
  K10 chữ cứng không tăng.

## Phạm vi
- viec/KH-QUA-DA-DOI/phieu.md
- viec/KH-QUA-DA-DOI/bang_chung_do.txt
- viec/KH-QUA-DA-DOI/trang_thai.md
- viec/KH-QUA-DA-DOI/doi_chieu_demo.md
- viec/KH-QUA-DA-DOI/so_anh/*.png
- src/pages/TaiKhoan.jsx
- src/App.jsx
- src/duongDan.js
- src/pages/DoiQua.jsx
- src/duLieuKhach.js
- src/noiDung/nd/taiKhoan.js
- thiet_ke/QUYET_DINH_APPKH.md
- cong_cu/thu_KHQUADADOI.js
- cong_cu/thu_KHDQLOI.js
- cong_cu/no_chu_cung.txt

## Bài cũ đổi theo luật mới
KHÔNG miễn — bản sửa đỏ trên gốc (C1 đọc nguồn), là bài đỏ hợp lệ, có SỐ CA trong bang_chung_do.txt:
cong_cu/thu_KHDQLOI.js — C1: `dungCoQuaDoi` nay thêm bộ nghe visibilitychange (làm mới kho quà ≥ 5 phút) nên mẫu câu cũ đổi; D9 (Chromium): 403 `DOI_QUA_TAT`
nay đóng hộp, báo bằng dải báo của App và lấy lại kho quà (trước: báo trong hộp).

## Ngân sách
~25 dòng src + ~250 dòng thử.
**Phương án đơn giản nhất đã xét:** một dòng `DongMenu` có sẵn ở TaiKhoan.jsx (không thành phần mới, không gọi POS); lùi dùng `lui(r.cha)` có sẵn — chỉ đổi `cha`
của tuyến quatoi sang /taikhoan; làm mới khi quay lại App gắn vào `dungCoQuaDoi(bat)` có sẵn bằng `napNeuCu` (mặc định 5 phút) — không cửa mới, không thư viện.
