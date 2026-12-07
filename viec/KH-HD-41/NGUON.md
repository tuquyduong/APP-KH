# Bản chép hợp đồng /api/kh v41 (chat App KH, 07.12.2026 18:10)
- Nguồn: POS main `7842b1f` (PR #185 WALLET-1), PHIEN_BAN 41 — thư `TRA_LOI_POS_07122026d.md`.
- `thiet_ke/HOP_DONG_API_KH.md` = đúng từng byte tệp này.
- Thêm `GET /the-vi` (tệp .pkpass, thẻ hội viên trong Ví Apple) + mã `THE_VI_CHUA_CAI`. App web CHƯA gọi cửa này (nút "Thêm vào Ví" chỉ có trong App iPhone — việc riêng
  khi chat iPhone sẵn hàm 11 cầu nối). Mã mới vào danh sách "App tự xử lý" (ẩn nút, không ô loiQuay); POS giả trả 404 (công tắc tắt).
