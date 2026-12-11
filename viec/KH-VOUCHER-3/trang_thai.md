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
