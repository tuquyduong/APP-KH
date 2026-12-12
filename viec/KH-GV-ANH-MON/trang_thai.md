# KH-GV-ANH-MON — trạng thái
- Máy làm việc của chat App KH, 12.12, nhánh `viec/KH-GV-ANH-MON` (kho /home/claude/w-dongy), rebase lên main 8e9b16f (KH-UUDAI-GON đã gộp; mốc so mới — code giống hệt ba43331 đã kiểm, chỉ khác hồ sơ viec/KH-UUDAI-GON). Lịch sử dựng lại theo luật chốt 16:37:
  PHIEU → bài thử → code → hồ sơ (các bản 15:53 / PA-A–PA-B 16:07 không giữ trong lịch sử — chưa push). CHƯA push. CHƯA gộp: chờ chủ quán duyệt ảnh.
- Việc (sổ 12.12 dòng 16:37): khối Giờ vàng có hai hình RIÊNG đặt thẳng trong `.rw-ban`: ảnh 4 món ghép sẵn (Canva, `public/anh/gio_vang_mac_dinh.png`) MỜ sát góc phải dưới
  (multiply, opacity .45, blur .6px saturate .85, mặt nạ 0 → 30%) + đồng hồ vàng E3 (`public/anh/dong_ho_gv.svg`) 34 × 34 góc phải trên, không mờ. /admin: `ud.gv.anh`
  (danh sách, App lấy ảnh đầu; xoá hết = không vẽ) + `hien.ud.gv.anh`; `ud.gv.dongho` (ảnh 1:1) + công tắc riêng `hien.ud.gv.dongho`. Gỡ ghép ảnh món POS (NHOM_MINH_HOA_GV,
  laMonMinhHoaGv, anhMinhHoaGv — thêm ở KH-UUDAI-GON), lớp `.gv-mh`. CheDoSua.quetBut: CHỈ bút của lớp nền (`data-nd-nen`) sát nhau (< 26 px) mới dời xuống (ảnh món + đồng hồ).
- Gỡ đụng bài thử cũ: chỉ thu_KHUUDAIGON (ca C3 lớp ảnh 14:51, C4 `<BannerGioVang mo={moGioVang} />` không còn `menu`, F1 ảnh món mẫu) — đổi theo luật mới, ghi ở phiếu.
- Soát độc lập vòng 1 (KHÔNG ĐẠT) → sửa vòng 2: (1) luật dời bút chỉ còn giữa lớp nền — bút mọi chỗ khác giữ đúng chỗ của gốc (ca Chromium Trang chủ 390 / Ưu đãi 390 + 1280 /
  Menu 1280 so từng bút); (2) `ud.gv.anh` tiLe "tự do"; nenAnh (CheDoSuaBang.jsx) trình duyệt không xuất WebP → ảnh có vùng trong suốt ép PNG, ảnh kín JPEG; tên tệp theo loại
  thật — thử qua đường tải ảnh thật ở /admin (ảnh 4:3 giữ 4:3; ảnh trong suốt giữ trong suốt); (3) dọn `ganAnhMonMau` / `ANH_MON_MAU` / 5 ảnh `anh_mau/mon-*.jpg` (pos_gia.js),
  tuỳ chọn `anhMau` / `anhMon` của thu_KHUUDAIGON. Đột biến kiểm tay (trả luật dời bút chung / JPEG / bỏ tiLe) → thu_KHGVANHMON đỏ 10 ca, trả lại → xanh.

## Kiểm (máy làm việc, sau rebase lên ba43331 → 8e9b16f — cây code giống hệt)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 157 đạt · 0 hỏng (K9 / K10 xanh, dựng thử xanh; dist/anh/ có gio_vang_mac_dinh.png + dong_ho_gv.svg).
  `KHONG_TRINH_DUYET=1 npm test`: 154 đạt · 0 hỏng.
- Bằng chứng đỏ: bang_chung_do.txt (gốc 8e9b16f; thu_KHGVANHMON 0/14 → 14/0; thu_KHUUDAIGON 29/8 → 37/0; SỐ CA với KHONG_TRINH_DUYET=1).
- Chromium (NODE_PATH=$(npm root -g), từng bài một) trên nhánh: KHGVANHMON 71/0 · KHUUDAIGON 161/0 · KHADMIN1 182/0 · KHADMIN2 75/0 · KHGD1 211/0 · KHSUATONG3 31/0 · KHUI4 143/0.
  Trước rebase (cùng code App): KHND3c 81/0 · KHUI3d 178/0 · KHTONG1 58/0 (lúc máy bận chạy song song có lần đỏ ca L2 / L3 chờ hết 15 s; máy rảnh 58/0 hai lần liền) ·
  KHMENUHL 42/2 — ĐỎ SẴN trên gốc (cùng hai ca B4 / B8b), không do việc này.
- thu_KHGVANHMON (Chromium) ở 360 / 390 / 430 / 820 / 1280: hai hình tải được, con trực tiếp của .rw-ban; ảnh món multiply, opacity .45, blur .6px saturate .85, sát mép phải ≤ 3 px,
  cao ≈ 96%, rộng ≤ 60%, mép trái ≥ 40% bề ngang; nền trắng ảnh hoà nền (góc ảnh lệch ≤ 10 / kênh so với nền khi ẩn ảnh); đồng hồ 34 × 34 cách phải 12 / trên 10, không mờ, không
  chạm chữ; tương phản "10:00 – 12:00", "giảm 30%", chữ nút ≥ 4,5:1; không tràn ngang. /admin: thay ảnh món (ảnh đầu) + thay đồng hồ; xoá hết ảnh món → không vẽ, đồng hồ còn; tắt
  từng công tắc → hình kia còn; hình lỗi → bỏ hình; Chế độ sửa: hai bút ✎ Giờ vàng không chồng, chạm → đúng bảng sửa; bút mọi chỗ khác đúng chỗ của gốc (Trang chủ 390 32 bút,
  Ưu đãi 1280, Menu 1280 40 bút, Ưu đãi 390); tải ảnh /admin: 4:3 → WebP 4:3; không WebP: ảnh kín → JPEG 4:3, ảnh trong suốt → PNG giữ trong suốt.
- So ảnh: so_anh/cap_mau_E3_app_390_lech.png (mẫu mock4 E3 ↔ App 390 ↔ tô lệch) + so_anh/gv_*_khoi.png; doi_chieu_demo.md. Ảnh đủ cỡ: /home/claude/demo_uudai/anh_gv_mon/.

## Thử tay trên điện thoại (chủ quán)
1. Mở tuquyduong.com/uudai lúc Giờ vàng đang chạy → khối hồng: ảnh 4 món mờ bên phải, đồng hồ vàng góc phải trên; chữ / nút rõ.
2. /admin → Chế độ sửa → bút ✎ trên đồng hồ → thay ảnh; hoặc "Chữ của màn này" → tắt "Khối Giờ vàng · Hiện đồng hồ vàng" → Lưu → ảnh món vẫn còn.
3. Bút ✎ ảnh món → xoá ảnh trong danh sách → Lưu → khối chỉ còn chữ + đồng hồ.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8e9b16f HEAD viec/KH-GV-ANH-MON` (bản clone /tmp/cong_gv, `npm ci` trong clone, HEAD 13d6b5f): ✓ CỔNG CHẠY ĐẠT — clone đã xoá.
- `node tu_chay/cong.js tinh . 8e9b16f HEAD viec/KH-GV-ANH-MON`: chạy lại sau dòng HEAD ĐÃ KIỂM (kết quả trong báo cáo gửi chat App KH).



## Soát vòng 2 (12.12 18:35) — ĐẠT
Người soát độc lập: 3 lỗi vòng 1 sửa đúng; đo Chromium so bản gốc thật 8e9b16f — Trang chủ 390/1280, Menu 390/1280 bút không đổi; Ưu đãi chỉ thêm 2 bút Giờ vàng, không chồng.
Nghiệm thu 10/10. Ảnh so_anh/gv_390_che_do_sua.png chụp lại (Tỉ lệ tự do).
Rebase lên viec/KH-HD56 (6ec30b1, chờ gộp trước) — không xung đột; `KHONG_TRINH_DUYET=1 npm test` 155/0 trên bản rebase; cổng chạy lại với base 6ec30b1 (dòng dưới).
HEAD ĐÃ KIỂM: 1c4bc72
