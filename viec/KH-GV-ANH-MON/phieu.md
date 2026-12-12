# KH-GV-ANH-MON — khối Giờ vàng (tab Ưu đãi): ảnh 4 món ghép sẵn (Canva) MỜ bên phải + đồng hồ vàng góc phải trên — hai hình riêng, thay / tắt riêng ở /admin
<!-- Chat App KH giao máy làm việc 12.12. Việc thường [Th] — giao diện. Nối đuôi viec/KH-UUDAI-GON (mốc 09a3fc5, đang soát cuối, gộp nguyên như vậy).
     15:53 chủ quán chọn 4 món minh hoạ (Trà Minh Mục, Đào giao, Cà phê muối, Tàu hũ bát bảo); 16:07 chê bố cục nhiều ảnh tròn → ảnh ghép sẵn bằng Canva;
     16:37 CHỐT: ảnh Canva MỜ + đồng hồ vàng E3 góc phải trên (mẫu /home/claude/demo_uudai/canva/mock4.html khối E3). Sổ thiet_ke/QUYET_DINH_APPKH.md mục 12.12. -->

## Mục tiêu
Khối Giờ vàng hồng ở tab Ưu đãi có HAI hình riêng, đặt thẳng trong `.rw-ban` (không lớp bọc tạo isolation):
(1) ảnh 4 món chủ quán chọn, ghép sẵn nền trắng (`public/anh/gio_vang_mac_dinh.png`), hiện MỜ sát góc phải dưới, nền trắng hoà vào nền hồng (multiply), mép trái tan mềm;
(2) đồng hồ vàng E3 (`public/anh/dong_ho_gv.svg`) 34 × 34 góc phải trên, không mờ.
/admin bỏ / sửa được từng hình: `ud.gv.anh` (danh sách ảnh — App lấy ảnh ĐẦU; macDinh = ảnh món; xoá hết = không vẽ) + công tắc `hien.ud.gv.anh`; `ud.gv.dongho` (ảnh, macDinh = đồng hồ)
+ công tắc RIÊNG `hien.ud.gv.dongho`. Gỡ phần ghép ảnh món POS (luật nhóm trà / topping / tàu phớ 14:51, lớp nhiều ảnh tròn `.gv-mh*`) cho gọn.

## Nghiệm thu
- A1 Bản cài đặt sẵn: ảnh món `/anh/gio_vang_mac_dinh.png` + đồng hồ `/anh/dong_ho_gv.svg`. /admin thay ảnh món → ảnh ĐẦU danh sách; thay đồng hồ → ảnh mới; /admin xoá hết ảnh món →
  KHÔNG vẽ ảnh món (không rơi về ảnh khác), đồng hồ vẫn có.
- A2 Tắt `hien.ud.gv.anh` → không ảnh món, đồng hồ vẫn có; tắt `hien.ud.gv.dongho` → không đồng hồ, ảnh món vẫn có. Hình lỗi (không tải được) → bỏ hình, khối không vỡ.
- A3 Gỡ hết: `NHOM_MINH_HOA_GV`, `laMonMinhHoaGv`, `anhMinhHoaGv` (menuLoc.js), lớp `.gv-mh*` (CSS), ghép ảnh món theo nhóm ở UuDai.jsx; không có `ud.gv.mon`.
- B1 Đúng mẫu mock4 E3: ảnh món absolute right 2px, bottom −4px, cao 96%, rộng ≤ 60%, multiply, opacity .45, blur(.6px) saturate(.85), mặt nạ ngang 0 → 30% (cả -webkit-), không nhận chạm;
  đồng hồ absolute right 12px, top 10px, 34 × 34, z-index 2, không mờ, không nhận chạm; `.rw-in` vẫn z-index 2.
- B2 Chromium 360 / 390 / 430 / 820 / 1280: hai hình tải được; ảnh món nửa phải (mép trái ≥ 40% bề ngang khối), nền trắng hoà nền (không thấy ô trắng); đồng hồ không chạm chữ;
  không đè chữ / nút; tương phản "10:00 – 12:00", "giảm 30%", chữ nút ≥ 4,5:1 trên nền thật; trang không tràn ngang.
- C1 Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: `ud.gv.anh` (đổi tên + macDinh 1 ảnh), `ud.gv.dongho` (mới), `hien.ud.gv.dongho` (mới), `hien.ud.gv.anh` (đổi tên);
  kiemDanhMuc sạch; K9 / K10 xanh. Hai hình có trong bản dựng (dist/anh/).
- C2 Mục mới tới được ở /admin: Đi tới màn Ưu đãi → Chữ của màn này / Tìm chữ; Chế độ sửa có bút ✎ `ud.gv.anh` và `ud.gv.dongho` trên khối Giờ vàng, KHÔNG chồng nhau
  (CheDoSua: CHỈ bút của lớp nền `data-nd-nen` sát nhau mới dời xuống), chạm → đúng bảng sửa. Soát vòng 1: số bút + toạ độ bút mọi chỗ khác (Trang chủ 390, Ưu đãi 390 / 1280,
  Menu 1280) KHÔNG đổi so với cách đặt của gốc 09a3fc5.
- C3 (soát vòng 1) Tải ảnh lên /admin: `ud.gv.anh` tiLe "tự do" — ảnh ghép 4:3 giữ 4:3 (không cắt vuông); trình duyệt không xuất WebP (Safari): ảnh có vùng trong suốt → PNG giữ
  trong suốt (không JPEG ô đen), ảnh kín → JPEG (nenAnh, CheDoSuaBang.jsx); thử qua đường tải ảnh thật.
- E1 (soát vòng 1) Dọn phần chết của luật 14:51: `ganAnhMonMau` / `ANH_MON_MAU` / ảnh `anh_mau/mon-*.jpg` (pos_gia.js), tuỳ chọn `anhMau` / `anhMon` của thu_KHUUDAIGON, ca F1 phần ảnh món.
- D1 Ảnh chụp /home/claude/demo_uudai/anh_gv_mon/ + so_anh/ (360 / 390 / 430 / 820 / 1280).

## Phạm vi
- viec/KH-GV-ANH-MON/**
- public/anh/gio_vang_mac_dinh.png
- public/anh/dong_ho_gv.svg
- src/menuLoc.js
- src/pages/UuDai.jsx
- src/giaoDien/uu_dai_gon.css
- src/components/CheDoSua.jsx
- src/components/CheDoSuaBang.jsx
- src/noiDung/nd/taiKhoan.js
- cong_cu/thu_KHGVANHMON.js
- cong_cu/thu_KHUUDAIGON.js
- cong_cu/no_chu_cung.txt
- thiet_ke/QUYET_DINH_APPKH.md
- viec/KH-THU-TONG-1/pos_gia.js
- viec/KH-THU-TONG-1/anh_mau/mon-tra-chen.jpg
- viec/KH-THU-TONG-1/anh_mau/mon-tra-am.jpg
- viec/KH-THU-TONG-1/anh_mau/mon-tra-khay.jpg
- viec/KH-THU-TONG-1/anh_mau/mon-tau-hu.jpg
- viec/KH-THU-TONG-1/anh_mau/mon-topping-tao-do.jpg

## Bài thử cũ đổi theo luật mới
- thu_KHUUDAIGON: ca C3 lớp ảnh (14:51 — ảnh món tự lấy nhóm trà / topping / tàu phớ, cụm ảnh tròn, CSS .gv-mh, tên `ud.gv.anh` "1/2/3 … tự lấy …", ca Chromium luật nhóm) và
  C4 (BannerGioVang không còn nhận `menu`), F1 (ảnh món mẫu đã gỡ) đổi theo luật 16:37. Đỏ trên gốc → ghi SỐ CA ở bang_chung_do.txt (không ghi mục "Bài thử cũ sửa" vì CỐ Ý đổi luật).

## Ngân sách
~40 dòng code (bớt nhiều hơn thêm) + ~220 dòng thử.
**Phương án đơn giản nhất đã xét:** ảnh ghép sẵn một tệp (không ghép ở máy khách), một khuôn `<img>` dùng cho cả hai hình + 2 luật CSS; `ud.gv.anh` giữ dạng danh sách đã có (lấy ảnh
đầu; trống = không vẽ) để bản /admin cũ không hỏng.

## Đổi cấu trúc DB
không
