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
### B — KH-IOS-KEU-DOI (thôi kêu đôi khi App đang mở)
- `src/tiengNhac.js`: hàm MỘT chỗ `phatTrongTrang(tieng) = !(tieng && tiengLamChuongMay() && tiengCoTrenMay(tieng.id))` — đúng điều kiện `dungKeHoach.dongBoNhac` dùng để gắn
  `am_thanh` cho nhắc trên máy (`tiengLamChuongMay() ? tiengCoTrenMay : null`), nên "không phát trong trang" ⇔ "nhắc trên máy có am_thanh" (bài thử A7 kiểm bất biến).
- `src/components/DaiNhacViec.jsx` (`phatTiengViec`): sau `dsTieng()` (nạp lại tập id) + nhánh thiếu tiếng, `if (!phatTrongTrang(tieng)) return;` trước `docTieng` / `phatTieng`.
  Dải nhắc + rung vẫn như cũ. "Nghe thử" (TiengNhac.jsx, khách tự bấm) và màn mở (ManDau) không đổi.
- Cầu nối 2 ↔ 3: `daBietKhungV3()` đọc số KHUNG báo (`thongTin().cau_noi >= 3`, iphone.js `cauNoiKhung`), không đọc `CAU_NOI_PHIEN_BAN` của gói web → gói `cau_noi: 2` hiện tại
  chạy đúng với khung v3 (bỏ phát) lẫn v2 (phát); khi gộp đổi 2 → 3 không phải sửa gì. Không đổi `nhacMay.js`, `iphone.js`, hợp đồng cầu nối, POS.
- `thiet_ke/QUYET_DINH_APPKH.md` mục 12.12: dòng 11:32 (huy hiệu) + 11:00 (câu 4, dặn 11:43).

## Kết quả kiểm
- `cong_cu/thu_KHVIHUYHIEU.js` (MỚI): KHONG_TRINH_DUYET=1 18 đạt · 0 hỏng · có Chromium 43 đạt · 0 hỏng. Trên gốc ebaae28: 4 đạt · 14 hỏng.
- `cong_cu/thu_KHIOSKEUDOI.js` (MỚI): KHONG_TRINH_DUYET=1 13 đạt · 0 hỏng · có Chromium 19 đạt · 0 hỏng. Trên gốc ebaae28: 1 đạt · 12 hỏng (Node); Chromium gốc: ca (a)
  ĐỎ — khung v3 + tiếng: App web phát 3 lần trong khi 3 nhắc trên máy mang `sound` (kêu đôi); (b) (c) (d) xanh như cũ.
- Bài cũ (KHÔNG sửa bài nào): KHTBIOS 49/0 · KHIOSGHIAM 49/0 (Chromium 74/0) · KHNHAC2 38/0 (Chromium 81/0) · KHADMIN2 30/0 · KHND3c 44/0 · KHIOSWEB1 47/0 · KHDOI2 36/0.
- Chromium chạy TỪNG bài một.
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 155 đạt · 0 hỏng (K9, K10, K12 xanh; dựng app được).
- Ảnh (`so_anh/`, Chromium, Capacitor giả khung v2 + `the_vi`): `ma-thanh-vien-huy-hieu_375/390/430.png`, `…-dang_390.png`, `…-xong_390.png`; đối chiếu ở `doi_chieu_demo.md`.

## Thử tay (chủ quán, iPhone thật — TestFlight)
1. Mã thành viên (quán đã bật thẻ Ví) → thấy huy hiệu đen "Thêm vào Ví Apple" của Apple, giữa màn, không viền / nền quanh.
2. Chạm huy hiệu → dòng "Đang tải thẻ hội viên…" (huy hiệu không mờ) → bảng thêm thẻ của iPhone; Thêm → "Đã thêm thẻ hội viên vào Ví của iPhone."
3. (khung v3) Kế hoạch: việc có tiếng ghi, để App MỞ tới giờ nhắc → chỉ nghe tiếng của thông báo iPhone (không kêu đôi), dải nhắc trong App vẫn hiện.

## Phát hiện (không làm trong việc này)
- `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` mục 2c chưa ghi hành vi App web "khung v3 + am_thanh → không phát trong trang" (KH-IOS-KEU-DOI) — chỉ là ghi chú của App web, không đổi hàm /
  số cầu nối; có thể thêm một dòng khi gộp v3 (2 → 3).

## Cổng
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . ebaae28 HEAD viec/KH-IOS-NHO` (head 5038263): ✓ CỔNG CHẠY ĐẠT — chạy trên bản clone `/tmp/cong_nho` của nhánh
  (cổng tự `npm ci`; không chạy `npm ci` trong kho làm việc để giữ node_modules thật).
- `node tu_chay/cong.js tinh . ebaae28 HEAD viec/KH-IOS-NHO` (sau dòng HEAD ĐÃ KIỂM): ✓ CỔNG TĨNH ĐẠT.

HEAD ĐÃ KIỂM: 503826325eba37d0a0cb90a5dc6c74356b182d78
