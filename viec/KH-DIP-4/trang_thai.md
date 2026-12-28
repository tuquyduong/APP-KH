# KH-DIP-4 — trạng thái
- Bảng điều khiển Áo App ở `/admin/ao` (chủ quán duyệt mẫu 28.12 12:46; 13:17 thêm nút "Xem chạy thật"). Gộp SAU KH-DIP-3.
- App KH cần áp `viec/KH-DIP-4/noi_vao_admin.patch` (tuyến `/admin/ao` + ô vào trang); đã thử áp, bài thử vẫn xanh.
- Áo không chứa giá; mọi chữ sửa ở `src/noiDung/aoApp.js`; ghi qua kho nội dung sẵn có (nháp → đăng / hẹn giờ).

## Soát độc lập
- Lượt 1 KHÔNG ĐẠT (2 nặng, 7 vừa) → đã sửa. Lượt 2 KHÔNG ĐẠT (4 vừa) → đã sửa. Lượt 3 (`0876ddd3`) ĐẠT, 2 nhẹ → đã sửa ở `2c9d1b95`.
- `2c9d1b95` còn sửa một khai báo thiếu ở bảng sửa dịp cũ (`DipSua.jsx`, bài KHDIPLE bắt được). Phần này sửa sau lượt 3, chỉ kiểm bằng bài thử.

- Sau lượt 3, cổng đỏ A11 vì mục phiếu của hai bài cũ ghi sai chỗ: bỏ miễn; `thu_KHIOSWEB4.js` thêm một ca canh riêng `quan_tri_ao.css`. Chưa ai soát lại chỗ này ngoài chat Áo dịp lễ.

## Để lại, cần biết
- Máy khách còn bản App cũ sẽ bỏ qua `dip.ds` có trường mới: chỉ đăng áo làm bằng bảng này sau khi bản mới đã lên web và khách đã mở lại App.
- KHUI4 A3 (2 ca) đỏ sẵn trên main, không do việc này.
- Chưa thử: iPhone / Safari / Zalo thật, ảnh HEIC, câu lệnh "cả bộ" trên Gemini / ChatGPT.

## Kết quả
- Tĩnh: xem `bang_chung_do.txt`. Chromium: KHDIP4 97/0, KHDIPLE 137/0 (trên `2c9d1b95`); KHDIP3 220/0, KHTET1 42/0, KHADMIN1 182/0, KHADMIN2 75/0, KHADMIN3B 26/0, KHHEN1 63/0 (trên `0876ddd3`).
- Thử tay: /admin/ao → chạm một áo → "Xem chạy thật"; → "Thêm áo mới" → chọn ảnh → "Xem".

HEAD ĐÃ KIỂM: 05c004a1e7cc067f8648aea24368f31f023a1e06

## 28.12.2026 — App KH ghép main `f136d501`, nối vào /admin để gộp
- Đã áp `noi_vao_admin.patch`; thêm ca D5, E0, E0b (đi từ /admin thật, tải lại, chưa đăng nhập thì không thấy bảng).
- App KH đọc lại phần sửa sau soát lượt 3 (AoHinh, DipSua, QuanTriAo, KHIOSWEB4): đạt. Dò 40 ngày từ 28/12: khách thấy y như KH-DIP-3.
- `--day-du` 206 · 0; Chromium: KHDIP4 100/0, KHDIP3 220/0, KHDIPLE 137/0, KHTET1 42/0, KHADMIN1 182/0, 2 75/0, 3A 26/0, 3B 26/0, KHHEN1 63/0, KHIOSWEB4 90/0, KHCOMBO1 45/0.

HEAD ĐÃ KIỂM: f255d2bb607bf71889f58493f2fa5be74207fe3e

- Ghép thêm chín ảnh nháp `viec/KH-DIP-5` (chat Áo dịp lễ 17:20), không đổi mã App.

HEAD ĐÃ KIỂM: 8811038b58cd4c48dfbfd662a0ab72011815231a
