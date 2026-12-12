# KH-GV-ANH-MON — trạng thái
- Máy làm việc của chat App KH, 12.12, nhánh `viec/KH-GV-ANH-MON` (kho /home/claude/w-dongy), nối đuôi viec/KH-UUDAI-GON head 09a3fc5 (mốc). Lịch sử dựng lại theo luật chốt 16:37:
  PHIEU → bài thử → code → hồ sơ (các bản 15:53 / PA-A–PA-B 16:07 không giữ trong lịch sử — chưa push). CHƯA push. CHƯA gộp: chờ chủ quán duyệt ảnh.
- Việc (sổ 12.12 dòng 16:37): khối Giờ vàng có hai hình RIÊNG đặt thẳng trong `.rw-ban`: ảnh 4 món ghép sẵn (Canva, `public/anh/gio_vang_mac_dinh.png`) MỜ sát góc phải dưới
  (multiply, opacity .45, blur .6px saturate .85, mặt nạ 0 → 30%) + đồng hồ vàng E3 (`public/anh/dong_ho_gv.svg`) 34 × 34 góc phải trên, không mờ. /admin: `ud.gv.anh`
  (danh sách, App lấy ảnh đầu; xoá hết = không vẽ) + `hien.ud.gv.anh`; `ud.gv.dongho` (ảnh 1:1) + công tắc riêng `hien.ud.gv.dongho`. Gỡ ghép ảnh món POS (NHOM_MINH_HOA_GV,
  laMonMinhHoaGv, anhMinhHoaGv — thêm ở KH-UUDAI-GON), lớp `.gv-mh`. CheDoSua.quetBut: bút ✎ sát bút trước (< 26 px) thì xuống dưới (ảnh món + đồng hồ không chồng bút).
- Gỡ đụng bài thử cũ: chỉ thu_KHUUDAIGON (ca C3 lớp ảnh 14:51 + C4 `<BannerGioVang mo={moGioVang} />` không còn `menu`) — đổi theo luật mới, ghi ở phiếu.
  `viec/KH-THU-TONG-1/pos_gia.js` KHÔNG đổi (hàm `ganAnhMonMau` + ảnh mẫu anh_mau/mon-*.jpg của KH-UUDAI-GON nay không bài nào gọi — để nguyên, dọn ở việc sau nếu muốn).

## Kiểm (máy làm việc)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 157 đạt · 0 hỏng (K9 / K10 xanh, dựng thử xanh; dist/anh/ có gio_vang_mac_dinh.png + dong_ho_gv.svg).
  `KHONG_TRINH_DUYET=1 npm test`: 154 đạt · 0 hỏng.
- Bằng chứng đỏ: bang_chung_do.txt (gốc 09a3fc5; thu_KHGVANHMON 0/12 → 12/0; thu_KHUUDAIGON 28/7 → 35/0; SỐ CA với KHONG_TRINH_DUYET=1).
- Chromium (NODE_PATH=$(npm root -g), từng bài một) trên nhánh: KHGVANHMON 53/0 · KHUUDAIGON 159/0 · KHADMIN1 182/0 · KHADMIN2 75/0 · KHGD1 211/0 · KHSUATONG3 31/0 ·
  KHUI4 143/0 · KHND3c 81/0 · KHUI3d 178/0 · KHTONG1 58/0 (hai lần liền; lúc máy bận chạy song song bài khác có lần đỏ ca L2 / L3 chờ hết 15 s — đổi CheDoSua về gốc vẫn
  58/0, chạy lại bản nhánh lúc máy rảnh 58/0 hai lần → do máy bận, không do việc này) · KHMENUHL 42/2 — ĐỎ SẴN trên gốc 09a3fc5 (cùng hai ca B4 / B8b), không do việc này.
- thu_KHGVANHMON (Chromium) ở 360 / 390 / 430 / 820 / 1280: hai hình tải được, con trực tiếp của .rw-ban; ảnh món multiply, opacity .45, blur .6px saturate .85, sát mép phải ≤ 3 px,
  cao ≈ 96%, rộng ≤ 60%, mép trái ≥ 40% bề ngang; nền trắng ảnh hoà nền (góc ảnh lệch ≤ 10 / kênh so với nền khi ẩn ảnh); đồng hồ 34 × 34 cách phải 12 / trên 10, không mờ, không
  chạm chữ; tương phản "10:00 – 12:00", "giảm 30%", chữ nút ≥ 4,5:1; không tràn ngang. /admin: thay ảnh món (ảnh đầu) + thay đồng hồ; xoá hết ảnh món → không vẽ, đồng hồ còn; tắt
  từng công tắc → hình kia còn; hình lỗi → bỏ hình; Chế độ sửa: hai bút ✎ không chồng, chạm → đúng bảng sửa.
- So ảnh: so_anh/cap_mau_E3_app_390_lech.png (mẫu mock4 E3 ↔ App 390 ↔ tô lệch) + so_anh/gv_*_khoi.png; doi_chieu_demo.md. Ảnh đủ cỡ: /home/claude/demo_uudai/anh_gv_mon/.

## Thử tay trên điện thoại (chủ quán)
1. Mở tuquyduong.com/uudai lúc Giờ vàng đang chạy → khối hồng: ảnh 4 món mờ bên phải, đồng hồ vàng góc phải trên; chữ / nút rõ.
2. /admin → Chế độ sửa → bút ✎ trên đồng hồ → thay ảnh; hoặc "Chữ của màn này" → tắt "Khối Giờ vàng · Hiện đồng hồ vàng" → Lưu → ảnh món vẫn còn.
3. Bút ✎ ảnh món → xoá ảnh trong danh sách → Lưu → khối chỉ còn chữ + đồng hồ.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 09a3fc5 HEAD viec/KH-GV-ANH-MON` (bản clone /tmp/cong_gv, `npm ci` trong clone, HEAD b32e689): ✓ CỔNG CHẠY ĐẠT — clone đã xoá.
- `node tu_chay/cong.js tinh . 09a3fc5 HEAD viec/KH-GV-ANH-MON`: chạy lại sau dòng HEAD ĐÃ KIỂM (kết quả trong báo cáo gửi chat App KH).

HEAD ĐÃ KIỂM: b32e689
