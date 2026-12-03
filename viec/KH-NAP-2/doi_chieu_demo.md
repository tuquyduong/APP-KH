# KH-NAP-2 — đối chiếu demo (CLAUDE.md §5)

Demo `thiet_ke/app_kh_demo.html` (patch39) KHÔNG có khối "Nạp tiền" ở Menu: khối này MỚI hoàn toàn, chủ quán yêu cầu ngày 01.12 và duyệt qua phiếu KH-NAP-2 (02.12, "làm luôn").
Vì vậy không có cặp ảnh demo ↔ app cho khối này; phần còn lại của Menu KHÔNG đổi (bằng chứng: thu_KHNHOM1, thu_KHTHE1, thu_KHSUA1, thu_KHND3b/3c xanh — xem trang_thai.md).

## Màn Menu (`/menu`, `/menu/nap-tien`)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| Hàng ô nhóm `.cat-tiles` (`.ct`, biểu tượng + tên) | Thêm MỘT ô "Nạp tiền" sau ô "Thẻ thành viên", trước "Tất cả"; dùng nguyên lớp `.ct` / `.ct.on` | Ô thêm theo yêu cầu chủ quán. Biểu tượng = ví nét đơn `IcoVe wallet` (bộ tranh men `En` chỉ có 8 hình, không có ví) — màu `--pink-dark` của demo. Lý do (a)/phiếu: khối ngoài demo do chủ quán duyệt |
| Hàng ô nhỏ `.cat-mini` (`.cm`) | Thêm ô nhỏ tương ứng (cùng nguồn `oChon`) | như trên |
| Tiêu đề nhóm `.cat-title` | Dùng nguyên lớp, biểu tượng ví 22px | như trên |
| (không có) Dòng phụ dưới tiêu đề | `.mn-nap-phu` — 12.5px, `--muted` | chữ mới theo phiếu A3, màu / cỡ lấy từ lớp có sẵn (`.vt-goi-so`) |
| (không có) Thẻ gói | `.vt-goi` + `-chu / -ten / -so / -thuong / -nho` DÙNG LẠI từ `vi_tien.css` (đã duyệt ở KH-NAP-1); thêm `.mn-nap-nut` (nền `--pink-dark`, chữ `--white`, bo tròn như nút Ví) | không ô chọn (radio) — mỗi thẻ một nút (phiếu A3); nút cao 44px cho ngón tay |

Ảnh minh hoạ (không phải cặp demo): `so_anh/menu_nap_tat_ca_390.png`, `menu_nap_chon_390.png`, `menu_nap_360.png`, `menu_nap_768.png`, `menu_nap_1280.png`.
Mọi màu trong `menu_nap.css` đều có trong demo (bộ kiểm K9 xanh). Chuyển động, âm thanh: không thêm.
