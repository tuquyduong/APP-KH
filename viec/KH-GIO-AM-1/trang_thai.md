# KH-GIO-AM-1 — Ngày giỗ luôn theo âm lịch (chủ quán 08.12 08:51, chat tự làm)
- `src/kehoach.js`: themNguoi / suaNguoi từ chối giỗ `cal: 'duong'` (hopLoaiLich). Dữ liệu giỗ dương cũ vẫn đọc + nhắc như trước.
- `src/components/NguoiThan.jsx`: giỗ → ẩn nút Dương / Âm, hiện `ngt.gioAm` "Ngày giỗ tính theo âm lịch"; đổi loại sang giỗ → cal am; mở giỗ dương cũ để sửa → `veAmNeuGio` đổi sang ngày âm của lần giỗ tới.
- Mục mới `ngt.gioAm` (Kế hoạch › Người thân) — tới được ở /admin như các mục ngt.*.
- Bài cũ sửa: thu_KHUI5e (B3 sửa / B2 danh sách / B4 nhắc dùng giỗ dương — đổi sang dữ liệu cũ dựng thẳng hoặc sinh nhật; B3 Chromium: chọn Ngày giỗ → không nút Dương), thu_KHIOSWEB1 (C1 giỗ âm).
- Kiểm: thu_KHGIOAM1 8/0 · KHUI5e 121/0 (Chromium) · KHIOSWEB1 165/0.
SỐ CA cong_cu/thu_KHGIOAM1.js: 8
