# Bản chép hợp đồng /api/kh v45 (chat App KH, 08.12.2026 18:30)
- Nguồn: POS main sau PR #200 (8a1b696; QUAN-TT-1 lên quầy PR #195 14:35), PHIEN_BAN 45 — thư `TRA_LOI_POS_08122026d.md`, `THONG_BAO_POS_GUI_APPKH_IOS_08122026.md`.
- `thiet_ke/HOP_DONG_API_KH.md` = đúng từng byte `hop_dong_v45.md`.
- Thay đổi: `GET /quan` thêm `ban_do` (https Google Maps hoặc null); `zalo`, `email` có giá trị thật; tích "Hiện trên web" — bỏ tích → `null` = không hiện.
- App: `lienHe.js` đọc `ban_do` (linkChiDuong kiểm https + tên máy Google Maps), POS đã trả /quan → POS là nguồn duy nhất (trống = ẩn, không lấy /admin);
  Hỗ trợ: hàng địa chỉ mở `ban_do` + "Chỉ đường ›" (ht.chiDuong); /admin khoá 4 mục liên hệ khi POS đã trả /quan; canTuPos `quan` + `ban_do`; POS giả QUAN + `ban_do`.
