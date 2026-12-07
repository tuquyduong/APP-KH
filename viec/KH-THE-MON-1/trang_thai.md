# KH-THE-MON-1 — mô tả trên thẻ món (Mẫu A) + nút ▶ trên thẻ + nút 🔊 Nghe giới thiệu (chat App KH tự làm, 07.12.2026 17:45)
Chủ quán 17:15 chọn **Mẫu A** (ảnh thử "Mau A - 2 cot co mo ta.png": giữ 2 cột, 2 dòng mô tả dưới tên). Nút ▶ trên thẻ và 🔊 là phần của demo App còn thiếu (demo vCard dòng 4487, sayDesc dòng 4439).

## Đã làm
- `MonO.jsx`: prop `moTa` (chỉ Menu bật) → `<div class="prod-mt">` 2 dòng mô tả POS (`mo_ta`, 🔒 mon.thongTin), tắt được ở /admin `hien.menu.moTa`.
  Nhóm có ít nhất một món có mô tả → mọi thẻ chừa 2 dòng (giá thẳng hàng); nhóm không món nào có mô tả → như cũ (CSS `:has`).
- Nút ▶ `.v-card` (CSS chép demo) trên ảnh thẻ món có link YouTube (Menu, Trang chủ, gợi ý); bấm = lớp phủ video tại chỗ; "Đặt món này" = đóng + vào Trang món (demo openVideo); ✕ ở lại.
  Lớp phủ vẽ qua portal → bọc chặn sự kiện React nổi lên thẻ (đột biến bỏ chặn: bài ĐỎ). Ẩn khi Chế độ sửa.
- `src/docTo.js` (demo sayDesc): đọc "tên. mô tả. Thành phần: …", giọng vi nếu có, 0,95; bấm lần nữa = dừng. Máy không có speechSynthesis → ẨN nút (demo báo chữ — App bớt một câu báo).
  Nút `.v-say` (CSS chép demo) dưới mô tả, Trang món; ẩn khi Chế độ sửa; tắt được `hien.mon.nghe`.
- `monPos.linkVideoMon` — MỘT chỗ đọc link video (Trang món + thẻ). Khi POS v42 (THONG-TIN-MON-1) gộp: đổi sang `mon.youtube` tại hàm này.
- `VideoYT.jsx`: prop `bamNut` (nút dưới; mặc định = đóng).
- Danh mục mới: `video.theMon`, `hien.menu.moTa`, `mon.nghe`, `hien.mon.nghe` — tới được ở /admin (Menu / Trang món › Chữ của màn này; Tìm chữ).

## Kiểm
- Tĩnh 116 đạt · 0 hỏng; build đạt. `thu_KHUI5a` bundler: thêm loader `.css: empty` (MonO giờ nạp VideoYT có import CSS).
- Bài mới `thu_KHTHEMON1.js`: 32 đạt (KHONG_TRINH_DUYET=1: 6). SỐ CA thu_KHTHEMON1: 6.
- Chromium: KHMENUDEU1 115 · KHND2 151 · KHND3b 39 · KHNHUCAU2 109 · KHNHOM1 76 · KHTN3 61 · KHUI3a 87 · KHADMIN1 183 · KHADMIN2 75 · KHSUATONG1 51 · KHMUA1b 261 · KHVC2 103 · KHTOPPING1 158 · KHTONG1 56 · KHUI5a 356.

## Thử tay (chủ quán)
1. Menu: món có mô tả ở POS hiện 2 dòng chữ xám dưới tên (POS chưa có ô nhập → chờ THONG-TIN-MON-1).
2. Món có link video: nút ▶ tròn góc ảnh → bấm xem video ngay ở Menu.
3. Trang món có mô tả: bấm "🔊 Nghe giới thiệu" → điện thoại đọc to.
