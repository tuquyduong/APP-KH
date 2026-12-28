# KH-HEN-1 — trạng thái
- Bài thử: KHHEN1 tĩnh 16 · 0, Chromium 63 · 0 (có ca hai máy, máy chủ hỏng / bận, đóng trang giữa chừng, quyền, bấm đúp). KHADMIN1 182 · 0, KHADMIN3B 26 · 0, KHTIENICHBT 41 · 0, KHKHOP2 23 · 0.
- Soát độc lập: vòng 1 KHÔNG ĐẠT (lộ sớm ở bảng Xem lại, đè bản máy khác, mất nháp khi máy chủ hỏng…) → sửa; vòng 2 KHÔNG ĐẠT vì một lỗi vừa (máy chủ bận 409 thì xoá mất nháp đang cất) → sửa, thêm A12–A14, E12.
- Chủ quán thử: tuquyduong.com/admin › đổi một công tắc › tích "Hẹn giờ đăng" › chọn giờ › "Hẹn đăng 1 thay đổi" › xem khối "Đang hẹn giờ" › Huỷ lịch.
- Soát độc lập vòng 3: ĐẠT. Đã sửa thêm hai góp ý nhẹ (câu báo hai dấu chấm; mở thẳng Chế độ sửa cũng báo còn nháp đang cất).
## Phát hiện (nhẹ, chưa sửa)
- Máy chủ bận đúng ba lần liền rồi hết: khối trên của /admin có thể chưa hiện nháp vừa lấy lại cho tới lần bấm kế; không mất gì.
- Nháp cất nhiều ngày có thể cũ hơn bản đang chạy; có hiện trong danh sách chờ đăng, không tự đăng.
- Tab khác mở /admin đúng lúc tab này đang đăng sẽ thấy câu "lần đăng bị dở".
## CHƯA KIỂM
- Máy chủ thật (chỉ đọc mã POS và kho giả theo hợp đồng v2); Safari iPhone thật (ô chọn giờ).
- Khe vài trăm mili giây giữa lúc đọc lại và lúc máy chủ nhận: muốn kín thì POS cho `cap-nhat` nhận danh sách khoá (viết thư).

HEAD ĐÃ KIỂM: 9542e00c2abbfd6990602d3dbd46e6d890faeff4
