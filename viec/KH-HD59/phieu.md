# KH-HD59 — chép hợp đồng /api/kh v59 (POS #242 LAM-TRON-1a, main 62fefec): làm tròn tiền mặt — tiền lẻ vào ví, dòng hoá đơn mới
<!-- Việc thường [Th]. Thư POS `THONG_BAO_POS_GUI_APPKH_17122026.md`. Không cửa mới, không mã lỗi mới: App cũ chạy nguyên; việc này cho App gọi đúng tên. -->
## Mục tiêu
1. thiet_ke/HOP_DONG_API_KH.md = bản POS v59 (trùng từng byte viec/KH-HD59/hop_dong_v59.md).
2. Lịch sử ví (`GET /vi`): `loai` `tien_le` có tên dòng riêng sửa được ở /admin (`vt.loai.tien_le`) — POS nhờ; trước đó dòng lạ hiện nguyên `ghi_chu` POS.
3. Tờ hoá đơn (`hoa_don[]`): xếp 5 loại dòng mới vào nhóm (`lam_tron`, `phai_tra` → tiền; `tien_le_vi`, `so_du_vi`, `tien_thua` → trả). Màn vẽ vẫn NGUYÊN `trai` / `phai` POS; `phai_tra` đậm theo `dam`.
4. Trang Kiểm khớp: thêm `vi_tien_le_v59` (GET /vi — dòng loai tien_le) và `hd_lam_tron_v59` (GET /don/:ma — dòng hoá đơn lam_tron / phai_tra / tien_le_vi / so_du_vi / tien_thua).
## Phạm vi
viec/KH-HD59/phieu.md
viec/KH-HD59/hop_dong_v59.md
viec/KH-HD59/bang_chung_do.txt
viec/KH-HD59/trang_thai.md
thiet_ke/HOP_DONG_API_KH.md
src/hoaDon.js
src/viTien.js
src/noiDung/nd/viTien.js
src/kiemKhop/canTuPos.js
cong_cu/thu_KHHD59.js
cong_cu/thu_KHHD58.js
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: bản sửa ĐỎ trên gốc, xanh trên nhánh. -->
- cong_cu/thu_KHHD58.js — A1 "hợp đồng = bản chép v58 từng byte, phien_ban 58" → bản chép v58 còn nguyên + hợp đồng PHIEN_BAN ≥ 59 (như KH-HD58 đã làm với KHHD57).
## Nghiệm thu
- Mọi thứ mới khách thấy có khoá + `data-nd`, sửa được ở /admin: `vt.loai.tien_le` (nhóm Ví — tới được qua Đi tới màn → Ví → Chữ của màn này / Tìm chữ).
- Thử tay (sau khi POS có đơn tiền mặt làm tròn): mở Ví → Lịch sử thấy dòng "Tiền lẻ làm tròn"; mở hoá đơn đơn đó thấy "Làm tròn (tiền mặt)", "THANH TOÁN" đậm, "Tiền lẻ cộng vào ví".
