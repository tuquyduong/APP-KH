# KH-VOUCHER-3 — Voucher không dùng được: MỜ + lý do POS, không cho chọn (hợp đồng v51)
<!-- Chat App KH giao máy làm việc 11.12 tối (thư POS 11.12d 17:55; hợp đồng main e4e3c47 "Ghi chú v51"). Việc thường [Th] — App không tính tiền, POS vẫn là chốt chặn. -->
## Mục tiêu
1. `POST /gio/bao-gia` trả `vouchers_xet[] { ma, dung_duoc, ly_do }` (MỌI voucher của khách, xét theo đúng giỏ). Giỏ hàng: voucher `dung_duoc: false` vẽ MỜ, KHÔNG chạm được,
   `ly_do` (câu POS, App hiện nguyên, gắn `data-nd-khoa`) ngay dưới voucher — thay câu đỏ / nhãn "Dùng khi đặt giao hàng" của App.
2. Thanh toán: khối "Voucher chưa dùng được" = các mã ĐÃ GỬI mà POS xét không dùng được, lời = `ly_do` (chữ xám — luật, không phải lỗi).
3. Mã mới `VOUCHER_KHONG_GIAM` trong `voucher_loi[]` — App hiện nguyên lời POS như mọi mã voucher khác.
4. POS cũ (không trả `vouchers_xet`) → như hiện nay.
## Phạm vi
src/datDon.js (`docVouchersXet`, `docBaoGia.vouchersXet`), src/voucherGio.js (`xetVoucher`, `dsChuaDung`), src/pages/GioHang.jsx (VoucherGio), src/pages/ThanhToan.jsx (khối voucher chưa dùng được),
src/giaoDien/voucher.css (`.vc-ly` — chỉ biến màu demo), src/noiDung/nd/donHang.js (mục khoá `gio.vc.lyDo`), viec/KH-THU-TONG-1/pos_gia.js (v51 bật bằng `P.tinh.vcXet`; mặc định tắt = POS cũ,
bài khác không đổi). Bài mới cong_cu/thu_KHVOUCHER3.js; sửa theo: cong_cu/thu_KHSUA2.js (B15 nguồn: `disabled` thêm `khongDung`).
KHÔNG làm: App vẫn tự chọn sẵn và gửi mọi voucher như KH-VC-2 (POS là chốt chặn, voucher không dùng được không bị tiêu); không tự dựng lý do.
## Nghiệm thu
- A1 POS trả vouchers_xet: voucher dung_duoc:false MỜ (opacity < 1), disabled, không tích, ly_do POS nguyên văn ngay dưới (360/390/430); không câu đỏ / nhãn ship cũ chồng.
- A2 Chạm voucher mờ không làm gì (không gọi báo giá). Bỏ một voucher → POS xét lại → danh sách mờ / rõ đổi theo POS (tối đa N, chỗ trống).
- A3 Thanh toán: khối "Voucher chưa dùng được" theo vouchers_xet, chỉ mã đã gửi, chữ xám, khoá `gio.vc.lyDo`; không tràn ngang 360/390/430.
- A4 POS cũ: Giỏ / Thanh toán như trước (bài cũ KHVC2, KHGIAO2, KHMUA2, KHNHANH2, KHSUA2 xanh Chromium).
- A5 Mọi thứ mới khách thấy có khoá + data-nd: chỉ có `gio.vc.lyDo` (nhóm A — 🔒 "POS › Voucher — câu máy chủ dựng", nhóm Giỏ hàng, tới được ở /admin › Đi tới màn Giỏ hàng / Thanh toán
  → Chữ của màn này / Tìm chữ). Không chữ App mới.
## Bài thử cũ đổi theo luật mới (ĐỎ trên gốc — không xin miễn)
- thu_KHSUA2.js: B15 nguồn — nút voucher `disabled={ship || theoMa || khongDung}`.
## Phát hiện
- App tự chọn sẵn MỌI voucher (KH-VC-2) nên khi khách bỏ một voucher, voucher kế tiếp tự vào chỗ trống; nếu đã đủ N thì voucher vừa bỏ hiện mờ "Mỗi đơn dùng tối đa N voucher"
  (đúng luật v51). Muốn lấy lại phải bỏ voucher đang thế chỗ trước (2 chạm — ca B2). Nếu chủ quán muốn "chạm voucher mờ để đổi chỗ" thì là việc khác (App đổi cách chọn) — chưa làm.
