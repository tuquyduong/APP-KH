# KH-VOUCHER-3 — trạng thái
- Máy làm việc của chat App KH, 11.12 tối, nhánh `viec/KH-VOUCHER-3` từ main e4e3c47, rebase lên 3b45ee7 (clone /home/claude/w-v51).
## Kiểm (máy làm việc)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 138 đạt · 0 hỏng.
- Chromium (NODE_PATH=$(npm root -g)): thu_KHVOUCHER3 44/0 · KHSUA2 93/0 · KHVC2 103/0 · KHGIAO2 96/0 · KHMUA2 214/0 · KHNHANH2 72/0.
## Thử tay (chủ quán, điện thoại — sau khi POS v51 chạy)
1. Tài khoản có voucher "đơn từ 100.000đ" → giỏ 1 ly → Giỏ hàng: voucher đó MỜ, dưới ghi "Đơn chưa đủ tối thiểu…", chạm không được.
2. Thêm món cho đủ 100.000đ → voucher hết mờ, tự tích.
3. Bấm Tiếp tục → Thanh toán: khối "Voucher chưa dùng được" (nếu còn) ghi lý do chữ xám.
## Cổng
- Cổng `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 3b45ee7 HEAD viec/KH-VOUCHER-3` (HEAD a28eb4f): ✓ CỔNG CHẠY ĐẠT.

## Soát vòng 1 (chat chính, 11.12) — KHÔNG ĐẠT (không lỗi tiền) → đã sửa
Báo cáo soát (chép):
1. LỖI K4 GioHang.jsx:124-127 + voucherGio.js dsChuaDung + ThanhToan.jsx:135 — mã voucher khách gõ ở ô mã (ma_giam) bị thanBaoGia bỏ khỏi vouchers; khi đủ N voucher khác, POS xét nó
   dung_duoc:false "tối đa N" → ô voucher hiện MỜ + lý do trong khi bảng tiền vẫn có dòng "Mã giảm" của chính mã đó; Thanh toán liệt kê nó trong "Voucher chưa dùng được". Sửa: số POS đã
   tính thắng lời xét; dsChuaDung bỏ mã đang ở ô mã. Ca thử (POS giả cho gõ mã voucher vào ô mã). Ghi câu hỏi POS.
2. Trải nghiệm (bước lùi so với KH-VC-2): App tự chọn sẵn mọi voucher → khách bỏ A thì D, E… tự vào chỗ, muốn lấy lại A phải bỏ thêm. Sửa gọn: chỉ tự chọn sẵn lúc đầu; khách đã tự bỏ
   một voucher thì KHÔNG tự lấp chỗ trống → chạm lại A là lấy lại ngay (1 chạm). Ca Chromium với N+2 voucher dùng được trở lên. Sửa Phát hiện trong phiếu.
3. Nhẹ: voucher khongDung mà POS không gửi ly_do → lời voucher_loi làm dự phòng; POS giả: thẻ / nạp trả MA_KHONG_AP_MON_THUONG; thêm ca Chromium ĐẶT ĐƠN khi POS trả vouchers_xet.
Đã sửa (phieu.md "Soát vòng 1"): 1 → GioHang `khongDung` chỉ khi `tt !== 'dung'`, `dsChuaDung(bg, gui, maGiam)`; ca A3 + B5 (đối chứng gỡ vá: 57/4). 2 → `chamVoucher(…, dangTichDs)` + `coDinh`
   trong `dsGui`; ca A7 ×4 + B2 (5 voucher dùng được: bỏ VC20K → không tự lấp; chạm lại → tích ngay; đổi VC5K ↔ VC3K). Hình dạng lựa chọn cũ giữ (`coDinh` chỉ có khi true) → thu_KHVC2 không sửa.
   3 → lời voucher_loi dự phòng (ca B6), POS giả MA_KHONG_AP_MON_THUONG, ca B7 đặt đơn (một POST /don, tong_da_xem 35.000đ = tổng đang hiện).
Kiểm sau sửa: thu_KHVOUCHER3 19/0 · Chromium 61/0 · KHSUA2 55/0 · Chromium 93/0 · KHVC2 29/0 · Chromium 103/0 · KHGIAO2 Chromium 96/0 · KHMUA2 Chromium 214/0 · KHNHANH2 Chromium 72/0.
- Sau rebase lên main 43637f0 (KH-DONG-Y-2): thu_KHVOUCHER3 19/0 · Chromium 61/0 · KHSUA2 55/0 · Chromium 93/0 · KHVC2 29/0 · Chromium 103/0; `--day-du` 140 đạt · 0 hỏng.
- Cổng `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 43637f0 HEAD viec/KH-VOUCHER-3`: ✓ CỔNG CHẠY ĐẠT.

## Soát độc lập vòng 2 (11.12): ĐẠT (cho gộp) — 2 lỗi trải nghiệm, chat chính sửa ngay trước khi gộp
1. Đặt đơn xong, App thôi tự chọn voucher cho đơn sau (coDinh sống cả phiên) → `xongDatDon` đặt lại `datChonVc(CHON_RONG)` (ca A8).
2. Bỏ một voucher làm mất voucher khách đã tự chọn mà đang mờ / báo giá cũ → `chamVoucher` GỘP chonTay cũ với dangTichDs (ca A8).
Nghi ngờ (để sau): Thanh toán vẽ lời dự phòng voucher_loi bằng vc-loi (đỏ), Giỏ vc-ly (xám).
thu_KHVOUCHER3: 21/0 (Node).
