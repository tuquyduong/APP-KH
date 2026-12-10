# KH-HD-47 — Chép hợp đồng v46 + v47 (XOA-TB-1, QUAN-TT-2): quà đổi điểm chờ nhận + 6 ô hộ kinh doanh
- Xem NGUON.md. Chat App KH tự làm 10.12 tối (lịch khai trương 14.12, thư `TRA_LOI_APPKH_GUI_POS_10122026b` mục #1). DA_HEN_POS không đổi (không cửa mới).
- Đổi code:
  - `src/noiDung/lienHe.js`: `HKD.ngayCap` trả NGUYÊN VĂN chữ POS (hợp đồng v47 "App hiện nguyên văn, KHÔNG đọc như ngày giờ"); bỏ `ngayVn` (trước đổi `YYYY-MM-DD` → `DD/MM/YYYY`).
  - `src/kiemKhop/canTuPos.js`: `quan` + 6 trường v47; `toi_truoc_khi_xoa` + `qua_hien_vat_cho_nhan` v46.
  - `src/pages/XoaTaiKhoan.jsx`: chỉ sửa ghi chú (dòng quà đổi điểm chờ nhận đã có từ KH-XOA-TB).
- Bài cũ sửa: thu_KHHD45 A1 (hợp đồng ≥ v45, bản chép v45 giữ nguyên) + A7 (danh sách trường `quan` có thêm sau `ban_do`); thu_KHPHAPLY1 A2 (ngày cấp nguyên văn);
  thu_KHIOSWEB5 A1 thêm tuyến `vetqd` vào danh sách quét — bài này ĐỎ trên main từ KH-PHAP-LY-1 (`/ve-tu-quy-duong` chưa có trong danh sách), không liên quan hợp đồng.
- Bài mới thu_KHHD47: gốc (main b9130c6) **4 đạt · 4 hỏng** (A1 hợp đồng, A2 ×2 kiểm khớp, A3 ngày cấp "2024-03-05" → "05/03/2024") → sau sửa **8 đạt · 0 hỏng**.
- Kiểm (Chromium): thu_KHHD47 8/0 · KHHD45 17/0 · KHPHAPLY1 13/0 · KHKHOP1 90/0 · KHHD43 68/0 · KHIOSWEB2 337/0 · KHIOSWEB5 355/0 (gốc 348/1).
  `--day-du` có trình duyệt chạy quá 25 phút ở máy chat (bị cắt giữa chừng; mọi bài đã chạy tới đó xanh trừ KHIOSWEB5 — đã sửa); `KHONG_TRINH_DUYET=1 --day-du` 132 đạt · 0 hỏng, build xanh.
- Thử tay: POS › Cài đặt › Thông tin quán › Thông tin pháp lý: gõ ngày cấp "05/03/2024", tích "Hiện trên web" → tuquyduong.com cuối trang (điện thoại: nhóm Hộ kinh doanh) hiện đúng "05/03/2024";
  bỏ tích một ô → dòng đó ẩn.
SỐ CA cong_cu/thu_KHHD47.js: 8
SỐ CA cong_cu/thu_KHHD45.js: 9
SỐ CA cong_cu/thu_KHPHAPLY1.js: 5
SỐ CA cong_cu/thu_KHIOSWEB5.js: 31
- Cổng `KHONG_TRINH_DUYET=1 cong.js chay`: ĐỎ A11 ×2 (thu_KHHD45, thu_KHIOSWEB5 — bài CŨ sửa theo, xanh trên gốc khi không trình duyệt; KHIOSWEB5 đỏ trên gốc khi có Chromium 348/1)
  — luật quy trình, không phải lỗi code; A16 đã thêm `bang_chung_do.txt`. `cong.js chay` có trình duyệt vượt 15 phút ở máy chat (bị cắt).
- Soát độc lập (agent, 10.12 ~21:40): **ĐẠT** — hợp đồng trùng từng byte (sha256 8f2e241d…), không còn chỗ đổi dạng ngày cấp, `vite build` xanh, kiemKhop coi trường `null` là có
  (POS trả null không báo oan). Ghi nhận: mục `quan` không gắn `moi` → nếu máy POS thật chưa chạy v47 thì /kiemkhop đỏ "Thiếu ten_ho_kd…" (POS đã gộp PR #205 nên không gắn).
