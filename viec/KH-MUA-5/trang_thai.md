# KH-MUA-5 — Plus Code đặt ĐẦU địa chỉ giao (chat App KH tự làm, 07.12.2026 15:55)
Theo thư `claude/YEU_CAU_THU_AHAMOVE_GUI_APPKH_POS_07122026.md` (chat thử Ahamove, bản thử): mã ở CUỐI bị Ahamove bỏ qua với địa chỉ "ngách … ngõ …" (2/2); mã ở ĐẦU được theo 3/3.

## Đã làm
- `src/diaChiGiao.js` `ghepDiaChi` → `"<mã>, <đường>[, Phường|Xã <tên>], Hà Nội"` (không mã → như cũ). Tổng vẫn ≤ 200 (bài B3).
- `tachDiaChi` / `boMa` (thay `boMaCuoi`) nhận mã ở ĐẦU (`MA_PLUS_DAU`, src/plusCode.js) và vẫn nhận mã ở CUỐI (địa chỉ lưu trước 07.12). Chip địa chỉ cũ → tách → ghép lại mã ĐẦU trước khi báo phí.
- Chi tiết / Lịch sử đơn, chip (nhanChip) và hộp "Ahamove hiểu là" ẩn mã ở cả hai vị trí.
- `toa_do` luôn null ở bản thử: giữ nguyên code C5 (không chạy khi null, không hại). "Xem vị trí trên bản đồ" vẫn theo `gps` vừa lấy.

## Kiểm
- Tĩnh: 116 đạt · 0 hỏng; build đạt.
- thu_KHMUA3 185 đạt (B3 mã ĐẦU; B6 mới: tách mã đầu + mã cuối, ghép lại mã đầu; mã dính chữ / mã ngắn không nhận; trình duyệt: chip cũ mã cuối → gửi mã đầu, C3, B5) ·
  thu_KHMUA4 58 đạt (boMa hai vị trí) · thu_KHGIAO2 96 · thu_KHMUA2 214 · thu_KHTONG1 56.
- Đột biến "mã đặt cuối" (ghepDiaChi cũ): B3 + C3 + B5 + chip ĐỎ (đã thấy trước khi sửa bài).

## Sau gộp
Chat thử Ahamove báo phí lại ca #3–#5 theo dạng mới ở quầy (5 phút). Chủ quán thử: Giỏ › Giao tận nơi › "Lấy vị trí của tôi" → Tính phí.
