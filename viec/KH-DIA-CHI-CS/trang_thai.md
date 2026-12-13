# KH-DIA-CHI-CS — trạng thái
- Nhánh viec/KH-DIA-CHI-CS từ main 148b8f4. Làm ở /home/claude/app-kh (chat).
- `KHONG_TRINH_DUYET=1 npm test`: 165 đạt · 0 hỏng. `--day-du`: 168 đạt · 0 hỏng.
- Chromium: KHDKGD 115/0 (trang Điều kiện hiện đủ mọi dòng của tệp) · KHCS2BAT 3/0.
- Sửa đúng 1 dòng "Địa chỉ:" Điều 1 ở chinh_sach_v2.md và dieu_kien_v1.md. Phiên bản đồng ý giữ 2 / 1 (khách không phải đồng ý lại).

## Thử tay (chủ quán)
1. tuquyduong.com › Tài khoản › Chính sách bảo vệ dữ liệu cá nhân → Điều 1: "Nhà liền kề 4, ngõ 129D đường Trương Định, phường Tương Mai, thành phố Hà Nội".
2. Tài khoản › Điều kiện giao dịch chung → Điều 1: cùng địa chỉ.

## Phát hiện
- POS › Thông tin quán ô "Địa chỉ quán" đang là "LK4 - 129 Trương Định, Tương Mai, Hà Nội" (hiện ở chân trang, Hỗ trợ, hoá đơn) — chủ quán sửa ở POS cho khớp giấy ATTP.
- Mặc định /admin `ht.diaChi` (chỉ dùng khi POS chưa trả /quan) vẫn ghi địa chỉ cũ — không hiện khi POS có địa chỉ; để việc sau.

## Cổng
- Clone mới /tmp/cong_dccs_15940 (npm ci thật): `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 148b8f4 HEAD viec/KH-DIA-CHI-CS` → ✓ CỔNG CHẠY ĐẠT.
HEAD ĐÃ KIỂM: 6a263e0
