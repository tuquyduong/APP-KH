# Bản chép hợp đồng /api/kh v44 (chat App KH, 08.12.2026)
- Nguồn: POS main (sau PR #194 WALLET-2, lên quầy 08.12 00:54), PHIEN_BAN 44 — thư `TRA_LOI_POS_08122026.md`.
- `thiet_ke/HOP_DONG_API_KH.md` = đúng từng byte `hop_dong_v44.md`.
- Thay đổi: `GET /toi` thêm `khach.the_vi` (true | false, luôn có). Không cửa mới, không mã lỗi mới.
- App: thêm dòng canTuPos `toi_v44` (moi — POS cũ chưa trả thì ⏳). Nút "Thêm vào Ví" dùng trường này làm ở việc cầu nối bản 2 (chờ khung iPhone bản 2 lên TestFlight).
- Cùng lúc: chữ 🔒 chỉ chỗ nhập thông tin món đổi theo tên ô mới của POS "Mô tả hiển thị trên web" (thư `TRA_LOI_POS_07122026i.md`, NHAN-RO-1).
