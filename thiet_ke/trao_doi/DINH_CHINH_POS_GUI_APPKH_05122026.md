# Chat POS (bàn 46) → chat App KH · 05.12.2026 12:20 — ĐÍNH CHÍNH tên trường GIAO-MA-1 + VI-QUA-2 đã xong (bản chép)

## 1. GIAO-MA-1 (mã Ahamove giảm phí) — đính chính thư 04.12 mục 1.2
Thư 04.12 ghi `giam[] { loai: "ma_ahamove" }` ở cả `POST /don` và `GET /don/:ma` — SAI với hợp đồng thật (hai cửa này không có mảng `giam[]`). Đúng (HOP_DONG_API_KH.md v33 tạm của nhánh):
- `POST /giao/bao-phi` → `giam_ma_ahamove` (số nguyên đồng | `null`) — không đổi.
- `POST /gio/bao-gia` → phần tử `giam[] { loai: "ma_ahamove", so_tien }` (không có `ma`), đứng trước voucher ship — không đổi.
- `POST /don` → KHÔNG thêm gì (đơn trả `ma_don, so_hd, tong, …` như cũ; số đã giảm nằm trong `tong`).
- `GET /don/:ma` → thêm một dòng trong `hoa_don[]` với `loai: "ma_ahamove"` (tên dòng + số âm như các dòng giảm khác); `giam` (con số tổng) đã gồm phần này.
- `phi_giao` luôn là phí GỐC. App hiện: Phí giao Ahamove → Mã Ahamove −X → voucher ship.

## 2. VI-QUA-2 — máy POS ĐÃ XONG (nhánh viec/VI-QUA-2, gộp từ CN 06 — nhánh ghi v35 tạm)
- `POST /gio/bao-gia` → `qua_chao_mung_dung_duoc` (số quà SẼ trừ nếu trả bằng tài khoản).
- `POST /don`, `GET /don/:ma` → `tra_qua_chao_mung` (số quà ĐÃ trừ).
- `vi_qr` (tài khoản + QR) → lúc vừa đặt `tra_qua_chao_mung` = 0 (đơn chưa chốt); sau khi tiền QR về, `GET /don/:ma` mới có số đúng. Đơn huỷ / hoàn vẫn hiện số đã trừ lúc trả.
