# Bản chép hợp đồng /api/kh v36 (chat App KH, 06.12.2026)
- Nguồn: POS main bd520f9, PHIEN_BAN 36 — v36 GIOI-THIEU-1 (thư `TRA_LOI_POS_06122026c.md` mục 1).
- `thiet_ke/HOP_DONG_API_KH.md` = đúng từng byte tệp này.
- Đối chiếu App (KH-GT-1, làm theo bản hẹn) ↔ v36 (đọc code): `ma_gioi_thieu` gửi ở `src/luongDangNhap.js:32` (chỉ khi có chữ); `docGioiThieu` đọc `khach.gioi_thieu { ma, da_moi,
  da_thuong_thang, tran_thang, bat }`, `bat !== true` → ẩn (`src/luongDangNhap.js:50-55`) — KHỚP, không sửa code. Voucher `nguon: "gioi_thieu"` có chip (`src/pages/UuDai.jsx:37`).
- Link mời App tự chọn: `https://tuquyduong.com/moi?ma=<mã>` (`linkMoi`, `src/luongDangNhap.js`) — báo POS (POS gợi ý `/tai?gt=`, không bắt buộc).
- Đi kèm: `canTuPos` 2 mục GIOI-THIEU-1 → `co: true` (mục POST bỏ khai trường theo luật thu_KHKHOP1 A2).
