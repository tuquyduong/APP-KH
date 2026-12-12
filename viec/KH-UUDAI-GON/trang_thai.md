# KH-UUDAI-GON — trạng thái
- Máy làm việc của chat App KH, 12.12, nhánh `viec/KH-UUDAI-GON` (kho /home/claude/w-thongbao, từ main c6051be). Lịch sử dựng lại: PHIEU → bài thử → code → hồ sơ. CHƯA push.
- Chủ quán duyệt mọi phần (14:11 "BẢN CHỐT"); 14:33 + 14:51 sửa lớp ảnh khối Giờ vàng — làm trong việc này. Ảnh cuối: /home/claude/demo_uudai/anh_cuoi_v8/ (bản ½ ở so_anh/cuoi_v8_*).

## Kiểm (máy làm việc)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 156 đạt · 0 hỏng (K9 / K10 xanh, dựng thử xanh). `KHONG_TRINH_DUYET=1 npm test`: 153 đạt · 0 hỏng.
- Bằng chứng đỏ: bang_chung_do.txt (gốc c6051be; 14 bài đỏ trên gốc + SỐ CA; 9 bài "cũ sửa" miễn A11 — bản gốc xanh trên code nhánh).
- Chromium (NODE_PATH=$(npm root -g), từng bài một, máy 2 nhân) trên nhánh: KHUUDAIGON 166/0 · KHADMIN1 182/0 · KHADMIN2 75/0 · KHND3c 81/0 · KHHANG2 68/0 · KHTHEANH2 26/0 ·
  KHDOTCO 138/0 · KHPHIENTAB 55/0 · KHMK1 210/0 · KHSANSALE 57/0 · KHCT1 89/0 · KHUI3a 86/0 · KHUI3b 176/0 · KHUI3c 56/0 · KHMENUHL2 46/0 · KHND2 148/0 · KHNAP1 128/0 · KHVI2 100/0 ·
  KHTHE1 91/0 · KHTHE2 157/0 · KHTHE3 105/0 · KHVIHUYHIEU 44/0 · KHIOSKEUDOI 34/0 · KHCHANTRANG3 123/0 · KHGD1 211/0 · KHHD43 68/0 · KHNHANH1 231/0 · KHTONG1 58/0 · KHUI3d 178/0 ·
  KHUI4 143/0 · KHUI5a 356/0 · KHDOI2 97/1 — ca "hai tab: tab khác đăng nhập khách khác" ĐỎ SẴN trên gốc c6051be (bản gốc của bài chạy trên code gốc: 97/1, cùng lỗi), không do việc này.
- Lớp ảnh Giờ vàng (thu_KHUUDAIGON, Chromium): ảnh chỉ nhóm trà / tàu hũ / topping (nước ép, cà phê có ảnh vẫn không lấy), món Giờ vàng trước; ảnh /admin thắng; phủ 61% bề ngang khối
  ở 360 / 390 / 430 / 820 / 1280; món to 1,24 × cao (820: 1,46 — cỡ theo bề ngang cụm); tương phản nền thật nhỏ nhất: "10:00 – 12:00" 6,34–7,17 · "giảm 30%" 6,76–7,13 · chữ nút 8,71 (≥ 4,5);
  Chế độ sửa: bút ✎ `ud.gv.anh` trên khối, chạm → bảng sửa ảnh.
- So ảnh demo ↔ App: so_anh/cap_{uudai,taikhoan}_{390,360,430}.png + doi_chieu_demo.md (khác demo theo quyết định chủ quán 12.12).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . c6051be HEAD viec/KH-UUDAI-GON` (bản clone /tmp/cong_ud, `npm ci` trong clone, HEAD ae46ac3): ✓ CỔNG CHẠY ĐẠT — 14 bài đỏ hợp lệ trên gốc
  (SỐ CA khớp), 9 bài "cũ sửa" miễn A11. Cảnh báo A16 thu_KHADMIN1 (gốc 90 ca ≠ 91 ở head): trên gốc chưa có mục danh sách ảnh nên B3 đi nhánh "không có mục" (1 ca đỏ) thay cho 2 ca
  ghép gốc kho — không phải bằng chứng sai.
- `node tu_chay/cong.js tinh . c6051be HEAD viec/KH-UUDAI-GON`: chạy lại sau dòng HEAD ĐÃ KIỂM (kết quả trong báo cáo gửi chat App KH).

## Sửa sau soát vòng 1 (12.12 17:20 — người soát độc lập KHÔNG ĐẠT, 2 lỗi; vòng 2 xác nhận code đúng)
- Lỗi 1 src/heThong.js dungHoiKhiToiGio: pha "trước Giờ vàng" vẽ lại Trang chủ / Ưu đãi mỗi giây (hàng giờ) → nay chỉ vẽ lại khi pha đổi; pha "cho" vẫn hỏi lại mỗi giây. Ca G1 + D5 (đổi khuôn).
- Lỗi 2 src/noiDung/manNhom.js: "Chữ của màn này" thiếu nhóm — uudai thêm "Hạng thành viên" (BangLoaiThe tier.cmp.*), taikhoan thêm "Trang chủ" (thẻ hạng chưa có thẻ dùng home.logo / home.the.*). Ca E2 mở rộng.
- Sửa luôn: src/components/TheHangLon.jsx nút "Xem đặc quyền" tìm hạng trong mọi hạng POS (dsHang). Ca G2.
- Bài thử mới chạy trên 09a3fc5: 34 đạt · 4 hỏng (D5, E2, G1, G2 đỏ); trên nhánh 38/0; Chromium KHUUDAIGON 168/0, KHADMIN2 75/0, --day-du 156/0.
- Cổng sau sửa: `cong.js chay . c6051be 632f46c` (clone /tmp/cong_ud3, npm ci thật): ✓ CỔNG CHẠY ĐẠT. Chromium KHTONG1 58/0 (lần đầu 54/1 L2 hết 15s khi máy tải 26 — chạy lại lúc rảnh xanh). Soát vòng 2: code đúng; chỉ đỏ A7 (phiếu sửa ở commit thường) — đã viết lại commit, ghi sang đây.
- Phát hiện (không chặn khai trương): chớp thẻ chung khi /toi chưa về; nhãn tk.vi / tk.diem / tk.voucher không có bút riêng (vẫn sửa qua danh sách chữ); tab Giờ vàng khi đang chạy mà không ghép được món ghi "chưa có Giờ vàng"; chú thích cũ ở OGioVang.jsx / đầu UuDai.jsx; lớp phủ video MonO ở Ưu đãi dùng nhóm "Trang món" chưa có trong danh sách nhóm của uudai / menu / trangchu (vẫn tới được qua Tìm chữ).

## Thử tay (chủ quán, điện thoại)
1. Mở tab Ưu đãi lúc có Giờ vàng: khối hồng có cụm ảnh trà / tàu hũ tràn từ giữa sang mép phải, chữ "10:00 – 12:00" và nút vẫn rõ; chạm khối → món Giờ vàng.
2. /admin › Chế độ sửa › Ưu đãi: chạm bút ✎ ở góc phải khối Giờ vàng → tải 1–3 ảnh → Lưu → Cập nhật toàn bộ: khối hiện đúng ảnh đã tải theo thứ tự.
3. Tab Giờ vàng trước giờ: món mờ "Mở lúc HH:MM", chạm không mở.

HEAD ĐÃ KIỂM: 632f46c
