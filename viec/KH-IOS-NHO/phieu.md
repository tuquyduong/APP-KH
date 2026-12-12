# KH-IOS-NHO — hai việc nhỏ của App iPhone: huy hiệu Ví Apple (A) + thôi kêu đôi khi App đang mở (B)

<!-- Việc thường [Th] — giao diện + một điều kiện phát tiếng, không đụng tiền / POS / cầu nối. Chạy thẳng tới hết, không chờ duyệt kế hoạch.
     A — KH-VI-HUY-HIEU: thư chat iPhone 12.12 11:45; chủ quán 11:32 gửi bộ huy hiệu Apple, chốt bản TIẾNG VIỆT; gộp trước 20:00.
     B — KH-IOS-KEU-DOI: thư chat iPhone 12.12 11:00 (trả lời câu 4 của KH-IOS-GHIAM, CHỐT): khung v3 kêu `sound` của nhắc cục bộ cả khi App đang mở
         (plugin @capacitor/local-notifications 8.3.1) → App web thôi phát tiếng trong trang khi nhắc đã mang tiếng khách ghi. Chủ quán dặn 11:43 làm và gộp trước 20:00. -->

## Mục tiêu
A. Màn Mã thành viên (App iPhone khung v2, `/toi` `the_vi === true`, công tắc `hien.ip.vi`): nút chữ "Thêm vào Ví Apple" thay bằng HUY HIỆU GỐC tiếng Việt của Apple
   (`public/huy_hieu/them_vao_vi_apple_vi.svg`, không sửa byte nào) — đúng luật dùng huy hiệu Apple Wallet để qua duyệt App Store.
B. Trong App iPhone khung v3, tới giờ nhắc của việc có tiếng khách ghi ĐÃ giao khung làm chuông (nhắc trên máy mang `am_thanh`), khung tự hiện banner + kêu tiếng đó cả khi App
   đang mở → App web KHÔNG phát tiếng trong trang nữa (khỏi kêu đôi). Dải nhắc trong trang vẫn hiện. Mọi trường hợp khác giữ y nguyên.

## Nghiệm thu
- A1 `ManQR.jsx` nút Ví: bên trong là `<img src="/huy_hieu/them_vao_vi_apple_vi.svg">`, KHÔNG còn chữ trần; `alt` của ảnh + `aria-label` của nút = chữ /admin `ip.vi.nut`
  ("Thêm vào Ví Apple"); giữ `onClick={bam}`, `disabled={dang}`, `ndDau('ip.vi.nut')`, điều kiện hiện (khung v2 + `the_vi === true` + `hien.ip.vi`), dòng báo `bao` bên dưới.
- A2 Tệp huy hiệu ĐÚNG bản gốc: 20127 byte, sha256 aa0e77ffd634c95e916b2f5f3e50e4c0e5e9ff990c28e9eb3879bc78cd2e0276, khung 88,387 × 34,794.
- A3 Luật Apple: ảnh cao 44 px, rộng tự theo tỉ lệ (≈ 111,8 px); không filter / opacity / bóng / viền / xoay / chuyển động trên ảnh; khoảng trống quanh ≥ 6 px (≥ 0,1 × cao);
  nút bọc TRONG SUỐT (không nền, không viền, không bóng, không kiểu `checkout-btn`), căn giữa. Đang xử lý (`dang`): ảnh + nút KHÔNG mờ (opacity 1) — báo bằng dòng `bao` (câu MỚI `ip.vi.dang` "Đang tải thẻ hội viên…"; Huỷ → xoá câu, im lặng như cũ).
- A4 Mục /admin `ip.vi.nut` giữ khoá, đổi tên mô tả "Mã thành viên · chữ đọc cho người khiếm thị (huy hiệu Ví Apple)"; mọi thứ mới có khoá + `data-nd`, sửa được ở /admin
  — khoá mới: `ip.vi.dang` (nhóm "App iPhone", gắn `data-nd` qua `<Chu>`); ảnh là tài sản Apple bắt buộc nguyên bản, KHÔNG phải mục ảnh sửa được;
  mục tới được ở /admin: Đi tới màn Mã thành viên → Chữ của màn này / Tìm chữ.
- A5 K9 không quét `public/` (chỉ `src/`, `index.html`, `public/manifest.webmanifest`) → KHÔNG thêm ngoại lệ; K9, K10 xanh. Web ngoài App iPhone không thấy nút (như cũ).
- A6 Chromium (Capacitor giả khung v2 + `the_vi: true`): ảnh hiện đủ, đúng cỡ, nút trong suốt; bấm → `TQDKhung.themTheVi` một lần; đang chờ → không mờ; xong → câu `ip.vi.xong`;
  khung v1 / web / `the_vi` false → không có nút. Ảnh 375 / 390 / 430 ở `so_anh/`.
- B1 MỘT hàm `phatTrongTrang(tieng)` ở `src/tiengNhac.js` quyết định có phát tiếng trong trang khi tới giờ: false CHỈ khi App iPhone khung v3 + công tắc `hien.ip.ghiAm` +
  tiếng có trên máy (đúng điều kiện `dongBoNhac` gắn `am_thanh` cho nhắc trên máy); `DaiNhacViec.jsx` hỏi hàm này trước khi `phatTieng`, không rải điều kiện chỗ khác.
- B2 (a) khung v3 + việc có tiếng (nhắc mang `am_thanh`) → KHÔNG gọi phát (đếm `HTMLMediaElement.play` = 0), dải nhắc vẫn hiện;
  (b) khung v3 nhưng nhắc KHÔNG mang `am_thanh` (công tắc `hien.ip.ghiAm` tắt) → phát như cũ; (c) khung v2 + việc có tiếng → phát; (d) ngoài App iPhone → phát.
  Bất biến: với mọi loại khung, "không phát trong trang" ⇔ nhắc trên máy (`dsNhacMay` như `dongBoNhac`) có `am_thanh`.
- B3 Cầu nối 2 (`public/cau_noi.json`) và khi đổi lên 3: điều kiện đọc số khung báo (`thongTin().cau_noi >= 3`), không đọc số của gói web → đúng ở cả hai trạng thái.
- C Bài `thu_KHVIHUYHIEU.js`, `thu_KHIOSKEUDOI.js` đỏ trên gốc ebaae28, xanh sau; bài cũ KH-TB-IOS / KH-IOS-GHIAM / KH-NHAC-2 xanh; `--day-du` + cổng ĐẠT.

## Phạm vi
- viec/KH-IOS-NHO/phieu.md
- viec/KH-IOS-NHO/bang_chung_do.txt
- viec/KH-IOS-NHO/trang_thai.md
- viec/KH-IOS-NHO/doi_chieu_demo.md
- viec/KH-IOS-NHO/so_anh/**
- public/huy_hieu/them_vao_vi_apple_vi.svg
- src/pages/ManQR.jsx
- src/giaoDien/giaoDien.css
- src/noiDung/nd/iphone.js
- src/tiengNhac.js
- src/nhacMay.js
- src/iphone.js
- src/App.jsx
- cong_cu/thu_KHIOSWEB1.js
- src/components/DaiNhacViec.jsx
- cong_cu/thu_KHVIHUYHIEU.js
- cong_cu/thu_KHIOSKEUDOI.js
- cong_cu/thu_KHTBIOS.js
- cong_cu/thu_KHIOSGHIAM.js
- cong_cu/thu_KHNHAC2.js
- cong_cu/no_chu_cung.txt
- thiet_ke/QUYET_DINH_APPKH.md

## Soát vòng 1 (điều phối chuyển, 12.12) — THẮNG mục B ở trên nếu lệch
- B1' Một nguồn sự thật: `src/iphone.js` nhớ tập nhắc của lần `schedule` gần nhất THÀNH CÔNG có `sound` (id nhắc + `luc` + `sound`); lần đồng bộ mới bắt đầu → xoá tập NGAY
  (trước khi huỷ nhắc cũ); lỗi / TU_CHOI / quá hạn / bị lần mới thay → tập rỗng. `phatTrongTrang(x)` (x = mốc nhắc { v, j, moc }) chỉ "không phát" khi MỌI lần kêu của chính
  mốc đó (đúng id + đúng `luc` + đúng chuông của tiếng) có trong tập; còn lại (không chắc) → PHÁT trong trang (thà kêu đôi còn hơn câm). Hàm đặt ở `src/nhacMay.js` cạnh chỗ dựng nhắc.
- B2' Ca phải PHÁT trong trang: quyền thông báo `denied` / `prompt`, `schedule` ném lỗi / treo quá hạn, nhắc ngoài 60 nhắc gần nhất, công tắc `hien.ip.ghiAm` tắt giữa phiên.
- B3' Công tắc `hien.ip.ghiAm` đổi giữa phiên (bản nội dung mới) → đồng bộ lại nhắc ở MỘT chỗ (hiệu ứng đồng bộ sẵn có của App.jsx).
- A3' `.qr-vi-nut` thêm `-webkit-tap-highlight-color: transparent` (không lớp xám khi chạm lên huy hiệu Apple).

## Cách làm
- A: `NutVi` giữ nguyên logic (`bam`, `dang`, `bao`, `an`); nút đổi lớp `checkout-btn giua qr-vi-nut` → chỉ `qr-vi-nut`; CSS ở `giaoDien.css` (khối `.qr-vi` sẵn có):
  nút `background:none; border:0; box-shadow:none; padding:8px` (khoảng trống ≥ 6 px), `:disabled{opacity:1}` (đè `button:disabled{opacity:.45}` chung); ảnh
  `height:44px; width:auto; display:block`. Không thêm token màu / phông (K9). Đường dẫn ảnh viết một hằng trong ManQR.jsx.
- B: `tiengNhac.js` thêm `phatTrongTrang(tieng) = !(tieng && tiengLamChuongMay() && tiengCoTrenMay(tieng.id))` — cùng điều kiện `dungKeHoach.dongBoNhac` dùng
  (`tiengLamChuongMay() ? tiengCoTrenMay : null` → `nhacMay` gắn `am_thanh`). `DaiNhacViec.phatTiengViec`: sau `dsTieng()` (nạp lại tập id trên máy) nếu
  `!phatTrongTrang(tieng)` thì thôi (dải vẫn hiện). Không đổi `nhacMay.js`, `iphone.js`, hợp đồng cầu nối, POS.

## Bài thử cũ sửa
<không dự kiến — bài cũ không soi chữ trong nút Ví (thu_KHTBIOS F1 chỉ soi điều kiện hiện). Nếu phải đổi: ghi "Bài thử cũ đổi theo luật mới" ở trang_thai.md.>

## Ngân sách
~15 dòng code + ~10 dòng CSS + ~350 dòng thử.
**Phương án đơn giản nhất đã xét:** A — chỉ thay nội dung nút + vài dòng CSS trong khối `.qr-vi` sẵn có (không thành phần mới). B — một hàm điều kiện cạnh
`tiengLamChuongMay` và một dòng chặn trong `DaiNhacViec`; không đổi lịch nhắc, không thêm cờ.

## Đổi cấu trúc DB
không

## Thư viện mới
không
