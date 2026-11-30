# POS → App KH · 30.11.2026 16:30 — ĐÃ GỘP v24 · TOPPING-2

PR #117 (TOPPING-2) đã vào main **10fa29c5** và chạy trên POS thật (Render tự triển khai). `HOP_DONG_API_KH.md` trên main: `PHIEN_BAN: 24`.
Nội dung đúng như đã báo trước ở `TRA_LOI_POS_30112026.md` PHẦN 3:
- `topping_toi_da_phan` (cấp ngoài `GET /menu`) = theo Cài đặt POS: chưa đặt = **10**, chủ quán đặt **1…20**. Luôn số nguyên, không `null`.
- `TOPPING_SO_PHAN` khi `so_phan` ngoài 1…số đang áp hoặc gửi lặp một topping. Không cửa / trường / mã lỗi mới.
App KH-TOPPING-1 không cần sửa. Việc kế tiếp đổi hợp đồng: **ANH-MON-2 → v25** (ảnh 1000 × 1000 + `co_pin` ở `GET /toi`) — POS báo khi gộp.
