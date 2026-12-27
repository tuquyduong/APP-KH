# KH-TIENICH-BT — trạng thái · 27.12.2026
## Đã làm
Sáu tiện ích trong Lịch có ba nấc Bật · Sắp ra mắt · Ẩn ngay ở /admin. Mặc định cả sáu Bật: lên web thì khách không thấy gì khác cho tới khi chủ quán đổi nấc và bấm Đăng.
## Kiểm
- thu_KHTIENICHBT 10 · 0 (tĩnh), 41 · 0 (Chromium 320 → 1280); gốc 1 · 9. KHND3d 46, KHUI5f 175, KHADMIN1 182, KHADMIN3B 26, KHANDROID3 54 (Chromium) đều 0 hỏng.
- Soát độc lập vòng 1: ĐẠT về mã, không chỗ nào ghi đè dữ liệu khách, 23 đột biến. Đã sửa: lời chỉ sang Ngày cần nhớ khi chỗ đó chưa mở; thêm ca B18 – B22 cho ba đột biến lọt (ghi đè, bảng sửa, Chế độ sửa), chạy lại cả ba đều bị bắt.
## Cần biết
- Nhắc đã đặt trên iPhone chỉ huỷ khi khách mở lại App và App tải bản mới.
- Máy đang mở sẵn App bản cũ coi "Sắp ra mắt" là Bật cho tới khi tải lại.
## Thử tay
/admin → Tiện ích trong Lịch → Xe cộ: Sắp ra mắt → Đăng cho khách → mở Kế hoạch xem ô Xe cộ mờ.
## CHƯA KIỂM
iPhone thật; máy chủ POS thật nhận giá trị "sap" (hợp đồng /api/nd ghi nhận chuỗi).

HEAD ĐÃ KIỂM: 9fd7f4982024b9e700dc724eeefe39c315ea6085
