# Bản chép hợp đồng /api/kh v40 (chat App KH, 07.12.2026 15:10)
- Nguồn: POS main `b121eae` (PR #178 XOA-TK-1), PHIEN_BAN 40 — thư `TRA_LOI_POS_07122026b.md`.
- `thiet_ke/HOP_DONG_API_KH.md` = đúng từng byte tệp này.
- App đã làm sẵn ở KH-IOS-WEB-2 (đúng tên trường / mã lỗi): `GET /toi/truoc-khi-xoa`, `POST /toi/xoa-tai-khoan`. Gỡ 2 cửa khỏi `DA_HEN_POS` (giờ rỗng); canTuPos co:true; KiemKhop gọi thử GET;
  POS giả (`viec/KH-THU-TONG-1/pos_gia.js`) có 2 cửa. Nút Xoá tài khoản chạy thật (công tắc POS mặc định BẬT; tắt → 404 → App hiện "tạm đóng").
