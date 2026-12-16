# KH-GIO-HN — trạng thái
- Lỗi do chat Thông báo website bắt 14.12: POS trả `hom_nay.mo/dong` dạng giờ đầy đủ → /ve-tu-quy-duong hiện "Hôm nay 2026-12-14T07:00:00 – …".
  Sửa ở `dungGioHomNay` (PhapLy.jsx, dùng chung chân trang + Về Tứ Quý Đường): lấy HH:mm bằng `gioPhut` (src/gioVang.js); không đọc được → ẩn.
- Kèm: mô tả công tắc /admin `hien.vt.nap` nhắc khối Nạp ở Ưu đãi + Menu.
- `KHONG_TRINH_DUYET=1 npm test` 172/0; `--day-du` 175/0. Chromium: thu_KHGIOHN 26/0 (giờ đầy đủ, qua nửa đêm, HH:mm, rác; 390 + 1280), KHPHAPLY1 13/0, KHCHANTRANG3 123/0.
- Thử tay: tuquyduong.com/ve-tu-quy-duong → "Hôm nay 07:00 – 18:00".

## Cổng
- Clone mới /tmp/cong_giohn_13113 (npm ci thật), base f802d77, trên f3e7842 → ✓ CỔNG CHẠY ĐẠT.
HEAD ĐÃ KIỂM: f3e7842
