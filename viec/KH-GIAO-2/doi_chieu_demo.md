# KH-GIAO-2 — đối chiếu demo (patch39)

Việc chỉ THÊM một loại dòng vào bảng tiền sẵn có — dùng nguyên lớp `.summary-row.discount` của dòng "Giảm phí giao" (không CSS mới, không màu / phông mới → bộ kiểm K9 không đổi).

| Màn | Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|---|
| Thanh toán (giao tận nơi) — bảng tiền | `.summary-row` Tiền hàng · dòng giảm (`.discount`, "−x") · Phí giao · Tổng | giữ đủ khối; dòng giảm tiền món đứng TRƯỚC Phí giao; "Mã Ahamove −5.000đ" và "Giảm phí giao −10.000đ" đứng SAU Phí giao (đúng mảng POS) | (a) dữ liệu POS: `giam[]` `ma_ahamove` là BẢN HẸN POS GIAO-MA-1 (chưa vào hợp đồng); không có phần tử → không vẽ dòng. `voucher_ship` nay đứng sau Phí giao (hôm nay đứng trước) — theo mục 3 / A1 của phiếu |
| Giỏ hàng | cùng `BangTien` | như Thanh toán (giỏ nhận tại quầy không có Phí giao / dòng phí) | không khác |
| Theo dõi đơn, Chi tiết đơn (không có tờ hoá đơn POS) | thẻ tổng: "Phí giao" · "Tổng" | "Phí giao" = `phi_giao` GỐC, rồi dòng Mã Ahamove / Giảm phí giao; không có `ma_ahamove` hoặc không có `phi_giao` → y như cũ ("Phí giao" = `giao.phi`) | (a) trường POS chưa chắc có → ẩn, không đoán |
| Báo phí (hộp `.gh-phi`) — dòng nhỏ "Mã Ahamove của quán giảm X" | — | CHƯA LÀM | `KhoiGiao.jsx` / `giaoHang.js` ngoài Phạm vi — xem `trang_thai.md` › Câu hỏi |

Ảnh so: `so_anh/` — Thanh toán 360 · 390 · 430 có / không mã, Theo dõi đơn có mã (chụp bằng `LUU_ANH_DIR`, cùng dữ liệu mẫu của bài thử). Demo không có dòng "Mã Ahamove" nên không có ảnh demo để chồng; so bằng mắt với dòng "Giảm phí giao" cạnh nó (cùng lớp, cùng cỡ chữ / màu).
