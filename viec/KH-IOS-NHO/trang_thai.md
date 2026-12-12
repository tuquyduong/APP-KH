# KH-IOS-NHO — trạng thái

## Đã làm
### A — KH-VI-HUY-HIEU (huy hiệu Ví Apple bản tiếng Việt)
- `public/huy_hieu/them_vao_vi_apple_vi.svg`: tệp GỐC Apple chép nguyên (20127 byte, sha256 aa0e77ff…2e0276, viewBox 88,387 × 34,794) — bài thử ghim; bản dựng `dist/huy_hieu/` cùng sha.
- `src/pages/ManQR.jsx` (`NutVi`): nút chỉ còn `<img src={HUY_HIEU_VI} alt={nd('ip.vi.nut')} />`, `aria-label={nd('ip.vi.nut')}`, giữ `onClick={bam}`, `disabled={dang}`, `ndDau('ip.vi.nut')`,
  điều kiện hiện (khung v2 + `the_vi === true` + `hien.ip.vi`), dòng `bao`. Bỏ lớp `checkout-btn giua` (nền / bóng của nút chính). Đang chờ: dòng `bao` hiện câu MỚI `ip.vi.dang`
  (huy hiệu không được làm mờ); Huỷ (HUY) / không kết quả → xoá câu (im lặng như cũ); xong / lỗi như cũ.
- `src/giaoDien/giaoDien.css` (khối `.qr-vi` sẵn có): nút `background:none; border:0; box-shadow:none; padding:8px; margin:0 auto`, flex căn giữa; `:disabled{opacity:1}` đè
  `button:disabled{opacity:.45}` chung; ảnh `height:44px; width:auto`. Không token màu / phông mới.
- `src/noiDung/nd/iphone.js`: `ip.vi.nut` giữ khoá, tên "Mã thành viên · chữ đọc cho người khiếm thị (huy hiệu Ví Apple)"; khoá MỚI **`ip.vi.dang`** "Đang tải thẻ hội viên…"
  (nhóm "App iPhone" — tuyến `qr` đã gắn nhóm này trong `manNhom.js`: Đi tới màn Mã thành viên → Chữ của màn này / Tìm chữ).
- K9: bộ kiểm chỉ quét `src/`, `index.html`, `public/manifest.webmanifest` (kiem_tra_truoc_khi_giao.js, dòng `const tepGiaoDien = quet('src')…`) → KHÔNG thêm ngoại lệ, không sửa file luật.
### B — KH-IOS-KEU-DOI (thôi kêu đôi khi App đang mở) — bản sau soát vòng 1
- Nguồn sự thật = nhắc khung ĐÃ NHẬN đặt: `src/iphone.js` giữ `daDatCoTieng` (id → "luc|sound") của lần `schedule` gần nhất THÀNH CÔNG, chỉ các nhắc có `sound`;
  `dongBoNhacMay` xoá tập NGAY khi một lần đồng bộ bắt đầu (trước hàng đợi / huỷ nhắc cũ); chỉ ghi lại sau `schedule` thành công và khi còn là lần mới nhất (`!hetHan()`).
  Lỗi / `TU_CHOI` (denied, prompt) / ném / treo quá 10 giây / bị lần mới thay → tập rỗng. Hàm đọc: `nhacDaDatCoTieng(id, luc, amThanh)`.
- `src/nhacMay.js`: `lanNhac(v, j, moc, giay, i)` — MỘT chỗ dựng khoá id + `luc` của từng lần kêu, `dsNhacMay` dùng lại (đầu ra y hệt cũ); `phatTrongTrang(mốc)` chỉ "không phát"
  khi MỌI lần kêu (`lichLap(lan)`) của chính mốc đó có trong tập với đúng id + `luc` + chuông `tenAmThanh(tieng.id)`; còn lại → PHÁT (thà kêu đôi còn hơn câm). Mốc ngoài 60 nhắc,
  tiếng không có trên máy, công tắc tắt, khung v1–v2, web → không có trong tập → phát. Id bị đẩy vì trùng băm → không khớp → phát (an toàn).
- `src/components/DaiNhacViec.jsx`: `phatTiengViec(mốc)` nhận cả mốc { v, j, moc }; sau `dsTieng()` + nhánh thiếu tiếng, `if (!phatTrongTrang(moc)) return;` trước `docTieng` / `phatTieng`.
- `src/App.jsx`: `const khung3 = biet3 && ndHien('hien.ip.ghiAm')` (biet3 = khung v3 đã trả lời) — bản nội dung mới đổi công tắc giữa phiên → App vẽ lại (banNoiDung) → khung3 đổi →
  hiệu ứng đồng bộ SẴN CÓ `[dangNhap, daBiet, khung3]` đặt lại nhắc (một chỗ, không thêm hiệu ứng).
- `src/tiengNhac.js`: trở lại y hệt gốc (hàm điều kiện cũ của vòng 0 đã bỏ). `src/giaoDien/giaoDien.css`: `.qr-vi-nut` thêm `-webkit-tap-highlight-color:transparent`.
- Cầu nối 2 ↔ 3: `daBietKhungV3()` / `khungV3()` đọc số KHUNG báo (`thongTin().cau_noi >= 3`), không đọc `CAU_NOI_PHIEN_BAN` → gói `cau_noi: 2` chạy đúng với khung v3 lẫn v2.
  Không đổi hợp đồng cầu nối, payload plugin, POS.
- `thiet_ke/QUYET_DINH_APPKH.md` mục 12.12: dòng 11:32 (huy hiệu) + 11:00 (câu 4, dặn 11:43).

## Kết quả kiểm (sau soát vòng 1, code 780a0e3)
- `cong_cu/thu_KHVIHUYHIEU.js` (MỚI): KHONG_TRINH_DUYET=1 19 đạt · 0 hỏng · có Chromium 44 đạt · 0 hỏng. Trên gốc ebaae28: 4 đạt · 15 hỏng.
- `cong_cu/thu_KHIOSKEUDOI.js` (MỚI, viết lại ở soát vòng 1): KHONG_TRINH_DUYET=1 20 đạt · 0 hỏng · có Chromium 34 đạt · 0 hỏng.
  Trên gốc ebaae28: 0 đạt · 20 hỏng (Node); Chromium gốc: C1 (a) kêu đôi (phát 3 lần, nhắc có sound) + C6 công tắc đổi giữa phiên không đồng bộ lại.
  Trên code vòng 0 (530e008): Chromium C5 ×3 CÂM — quyền denied / prompt / schedule ném lỗi → máy không đặt nhắc, App web phát 0 lần (lỗi người soát tìm ra) + C6.
  Ca mới: quyền denied, prompt, schedule ném / treo (đang chờ + hết 10 giây), ngoài 60 nhắc, lần đồng bộ mới vừa bắt đầu, công tắc tắt giữa phiên (Node + Chromium qua
  `/api/nd/ban-dang-chay` tới giữa phiên), tiếng không có trên máy; A7 = "không phát ⇔ mọi lần kêu của mốc đã đặt thành công với chuông".
- Bài cũ (KHÔNG sửa bài nào): KHTBIOS 49/0 · KHIOSGHIAM 49/0 (Chromium 74/0) · KHNHAC2 38/0 (Chromium 81/0) · KHIOSWEB1 47/0 (Chromium 165/0) · KHADMIN2 30/0 · KHUI5c 53/0 · KHLUU1 22/0 · KHMAYCHUNG 15/0.
- Chromium chạy TỪNG bài một: KHIOSKEUDOI, KHIOSGHIAM, KHNHAC2, KHIOSWEB1, KHVIHUYHIEU.
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 155 đạt · 0 hỏng.
- Ảnh (`so_anh/`, chụp lại sau soát vòng 1): `ma-thanh-vien-huy-hieu_375/390/430.png`, `…-dang_390.png`, `…-xong_390.png`; đối chiếu ở `doi_chieu_demo.md`.

## Soát độc lập vòng 1 — A ĐẠT, B KHÔNG ĐẠT → đã sửa
1. [NẶNG] Khách không nghe gì khi iPhone chưa cho / từ chối thông báo (hoặc đồng bộ lỗi / quá hạn, ghi Kế hoạch hỏng, mốc ngoài 60 nhắc): điều kiện vòng 0 chỉ xét khung v3 +
   công tắc + tiếng có trên máy, không biết nhắc có thật được đặt. Sửa: nguồn sự thật = tập nhắc đặt THÀNH CÔNG (iphone.js), so đúng id + luc + chuông từng lần kêu (nhacMay.js).
2. [VỪA] Công tắc `hien.ip.ghiAm` đổi giữa phiên không đồng bộ lại nhắc. Sửa: `khung3 = biet3 && ndHien('hien.ip.ghiAm')` trong hiệu ứng đồng bộ sẵn có của App.jsx.
3. [thấp] `.qr-vi-nut` thêm `-webkit-tap-highlight-color:transparent`.

## Thử tay (chủ quán, iPhone thật — TestFlight)
1. Mã thành viên (quán đã bật thẻ Ví) → thấy huy hiệu đen "Thêm vào Ví Apple" của Apple, giữa màn, không viền / nền quanh.
2. Chạm huy hiệu → dòng "Đang tải thẻ hội viên…" (huy hiệu không mờ) → bảng thêm thẻ của iPhone; Thêm → "Đã thêm thẻ hội viên vào Ví của iPhone."
3. (khung v3) Kế hoạch: việc có tiếng ghi, để App MỞ tới giờ nhắc → chỉ nghe tiếng của thông báo iPhone (không kêu đôi), dải nhắc trong App vẫn hiện.

## Phát hiện (không làm trong việc này)
- (a) iPhone để chế độ IM LẶNG: thông báo cục bộ không kêu, nhưng `<audio>` trong khung web có thể vẫn kêu — chưa kiểm trên máy thật; cũng vậy khi khách tắt riêng "Âm thanh"
  thông báo của App trong Cài đặt (khung vẫn nhận đặt nhắc có chuông → App web thôi phát → không kêu). Chủ quán quyết có cần xử lý.
- (b) Nút "Tắt" (✕) / "Xem" trên dải nhắc không huỷ lần kêu 2–3 đã đặt trên máy (có từ trước KH-IOS-GHIAM).
- (c) `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` mục 2c chưa ghi hành vi App web "nhắc đã đặt thành công với chuông → không phát trong trang" (KH-IOS-KEU-DOI) — để chat ghi khi đổi cau_noi 3.

## Cổng (sau soát vòng 1)
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . ebaae28 HEAD viec/KH-IOS-NHO` (head 6c1ca3b): ✓ CỔNG CHẠY ĐẠT — chạy trên bản clone MỚI `/tmp/cong_nho` của nhánh
  (cổng tự `npm ci` vào node_modules riêng của clone, không liên kết; không chạy `npm ci` trong kho làm việc).
- `node tu_chay/cong.js tinh . ebaae28 HEAD viec/KH-IOS-NHO` (sau dòng HEAD ĐÃ KIỂM): ✓ CỔNG TĨNH ĐẠT.

HEAD ĐÃ KIỂM: 6c1ca3b493412276cbdefba637c484e9d3c0d890
