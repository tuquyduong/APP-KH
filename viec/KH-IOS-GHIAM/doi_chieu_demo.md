# KH-IOS-GHIAM — đối chiếu demo

Không màn mới, không khối mới ngoài demo: khối "Tiếng nhắc" (KH-NHAC-2, đã đối chiếu ở viec/KH-NHAC-2/doi_chieu_demo.md) nay hiện cả trong App iPhone khung v3.
Không thêm CSS, màu, phông (K9 xanh).

## Bảng ngày › Hẹn giờ nhắc › Tiếng nhắc
| Khối | Đã làm | Khác gì / lý do |
|---|---|---|
| Khối tiếng nhắc (web) | giữ nguyên | so ảnh trước (a2c1cd7) ↔ sau ở 360 / 390 / 430: **0 điểm ảnh lệch** (Kế hoạch + khung nhắc mở có khối tiếng) — `so_anh/web_*_390_{truoc,sau}.png` |
| Khối tiếng nhắc (App iPhone khung v3) | hiện như web | dòng giới hạn đổi sang `tieng.gioiHanIp` (đúng cho iPhone: tiếng là chuông thông báo, kêu khi App đóng) — chữ mới, mục danh mục; `so_anh/iphone_v3_tieng_390.png` |
| Báo lỗi khi iPhone không nhận tiếng | câu `tieng.loiMay` ở chỗ báo sẵn có (`role=status`, lớp `bn-loi`) | chữ mới, mục danh mục |
