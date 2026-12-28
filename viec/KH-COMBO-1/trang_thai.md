# KH-COMBO-1 — trạng thái · 28.12.2026
HEAD ĐÃ KIỂM: 8262e9b7c41122b598eee7d6e603f67d8b1cc957
## Đã làm
Combo ở đầu Menu, màn chọn món, giỏ (sửa món), thanh toán, theo dõi, chi tiết đơn, đặt lại, khối ở Ưu đãi. Ảnh món trọn khung, không cắt góc.
## Đã kiểm
- `--day-du` 204 · 0. KHCOMBO1: tĩnh 28 · 0 (gốc 0 · 28), Chromium 45 · 0 (320 / 360 / 390 / 1180).
- Bài cũ có Chromium: KHMUA1 130, MUA1b 261, MUA1c 113, MENUHL 44, UUDAIGON 161, TOPPING1 158, CTDON 146, HD64 86, HD56 36, NHANMON 43, THEMON1 32, ADMIN2 75, DAUMAN1 41, đều 0 hỏng.
- Soát độc lập: vòng 1 KHÔNG ĐẠT (9 lỗi) → sửa; vòng 2 ĐẠT (tại 99a25e52), còn hai góp ý nhẹ: câu báo hết khi chỉ thiếu số lượng (đã sửa), thiếu ca khối "chưa rõ" (đã thêm E4f).
- POS coi `co` trống và "thuong" là một (`server/utils/combo.js` chuanCo).
## Phát hiện (nhẹ, chưa sửa)
- Đơn chưa rõ mà quầy tắt hẳn combo: khối báo hiện mã thay tên (món lẻ ngừng bán cũng vậy, có sẵn).
- KHUI4 A3, KHCT1, KHVC2 đỏ sẵn trên gốc khi chạy có Chromium.
## CHƯA KIỂM
- Quầy thật với combo đang bán, iPhone / Zalo thật.
## Chủ quán thử
Quầy bật một combo bán trên App → mở Menu, chạm combo, chọn món, Giỏ, Thanh toán.
