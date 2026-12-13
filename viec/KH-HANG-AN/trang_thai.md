# KH-HANG-AN — trạng thái
- Nhánh viec/KH-HANG-AN từ main 99cdaec (KH-QUA-DA-DOI). Máy w-hangan. Không push, không gộp.
- `KHONG_TRINH_DUYET=1 npm test`: 161 đạt · 0 hỏng. `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 164 đạt · 0 hỏng (K9 màu / phông chỉ từ demo, K10 chữ cứng không tăng).
- thu_KHHANGAN (mới): gốc 7/16 → nhánh 23/0 (Chromium: gốc 23/24 → nhánh 47/0).

## Từng mục
1. src/giaHang.js: hàm thuần `hangMo(ds, hangToiId)` — giữ hạng `chi_cap === true` HOẶC `goiBan(h).length > 0` (cùng luật gói hợp lệ sẵn có) HOẶC `id === hangToiId`;
   giữ thứ tự POS, không sửa mảng POS; không phải mảng (/hang chưa về / lỗi) → trả nguyên (null = chưa biết — TheHangLon, PhuToi vẫn chờ như cũ).
2. src/heThong.js `dungNguCanhGia`: `dsHang = useMemo(() => hangMo(dsHangPos, toiId), [dsHangPos, toiId])` (toiId = id hạng khách từ /toi) — chỗ DUY NHẤT danh sách hạng
   đi vào màn (`khoHang` chỉ đọc ở heThong.js; mọi màn đọc `dungGia().dsHang`; bài E2 canh). Màn tự theo, không sửa màn nào:
   - HangThanhVien.jsx (`hangCoGiam(dsHang)` → So sánh nhanh, chọn hạng `?h=`, nút mua): TEST ẩn; `?h=7` → về hạng bán được.
   - BangLoaiThe.jsx / Menu.jsx (`hangMenuThe`): TEST vốn đã ẩn (không gói, không chỉ cấp) — nay thêm lớp chung.
   - MonO.jsx (Menu, Trang chủ — cả màn rộng), TrangMon.jsx (`bacThang(dsHang, …)`): bậc giá không TEST; khách giữ TEST — `bacThang` vẫn thêm hạng khách như cũ.
   - TheHangLon.jsx, UuDai.jsx (`trangThaiTheUuDai`), TrangChu.jsx (`nhacGiaHan`), TheHoiVien.jsx (`anhHang`): đọc hạng CỦA KHÁCH — hạng khách luôn được giữ nên như cũ.
   - ThanhToan.jsx / gio.js `trangThaiDong`, `tenDongThe`: hạng đã tắt vốn không bán được (không gói) — dòng thẻ của hạng đó vẫn "không còn bán" như cũ.
   - TheoDoiDon.jsx `hangCuaDon`: xem Phát hiện.
3. Sổ quyết định thiet_ke/QUYET_DINH_APPKH.md: mục 13.12.2026, dòng 15:06.
4. Không thêm chữ / ảnh / khối cho khách → không khoá danh mục mới. Đối chiếu: doi_chieu_demo.md + so_anh/ (trước / sau So sánh nhanh 360 / 390 / 430, Menu + Trang chủ 1280,
   thẻ món demo ↔ App ↔ tô lệch 360 / 390 / 430).

## Chromium (từng bài một, máy 2 nhân, có máy khác chạy song song) trên nhánh
KHHANGAN 47/0 · KHUUDAIGON 161/0 · KHTHEANH1 40/0 · KHTHEANH2 26/0 · KHMENUHL2 46/0 · KHHD56 35/0 · KHTHE1 91/0 · KHTHE2 157/0 · KHTHE3 105/0 · KHHANG2 68/0 · KHCT1 89/0 ·
KHDOTCO 138/0 · KHHD43 68/0 · KHIOSWEB5 373/0 (lần đầu 250/123 — page.goto hết giờ vì máy bận; chạy lại xanh) · KHMUA1 130/0 · KHMUA1b 261/0 · KHND3b 39/0 · KHND3c 81/0 ·
KHSUANHO4 49/0 · KHSUATONG3 31/0 · KHTN3 63/0 · KHUI3a 86/0 · KHUI3b 176/0 · KHUI3c 52/0 · KHUI3d 178/0 · KHUI4 143/0 · KHVC2 103/0 · KHVI2 100/0 · KHKHOP1 90/0 · KHTHANHDUOI1 52/0.
Bài cũ sửa: KHUI3a trước khi sửa POS giả 82/3 (D2, D4: Vàng / Kim cương không `goi` bị ẩn), KHUI3b 174/2 (E3) — POS giả trước v10; thêm `chi_cap` + `goi` thì xanh.
Gốc 99cdaec + bài nhánh: KHHANGAN 23/24 (F1 ×3, F2, F4 Menu + Trang chủ 1280 "THƯỜNG · TEST · BẠC · VÀNG", F5, F6).

## Thử tay (chủ quán)
1. Điện thoại, chưa đăng nhập: Ưu đãi › Hạng thành viên — So sánh nhanh chỉ còn Vàng · Kim Cương (không TEST, không "Chưa mở bán").
2. Máy tính: Menu / Trang chủ — thẻ món "THƯỜNG · VÀNG · KIM CƯƠNG" (không TEST); mở một món — bậc giá không TEST.
3. (Nếu có) khách đang giữ TEST còn hạn đăng nhập: vẫn thấy cột TEST của mình ở So sánh nhanh và ô sáng TEST trên thẻ món.

## Phát hiện
- Theo dõi đơn (TheoDoiDon.jsx `hangCuaDon`): đơn MUA THẺ của hạng vừa bị tắt (khách chưa có hạng đó trong /toi) không còn tra được tên / % hạng → câu "Chào mừng hội viên …"
  dùng bản chung (không nói mức giảm). Hiếm (POS tắt gói đúng lúc khách đang trả); sau khi POS ghi thẻ, /toi có hạng → hiện lại. Giữ, ghi để biết.
- POS giả cũ (trước hợp đồng v10, /hang không `goi`): hạng sẽ bị ẩn vì App coi "không gói bán" = đã tắt (đúng hợp đồng: `goi` luôn có, `[]` khi tắt). Hai bài cũ đã sửa
  POS giả (KHUI3a, KHUI3b); các bài khác còn POS giả thiếu `goi` (KHIOSWEB5, KHKHOP1, KHMUA1, KHMUA1b, KHTHANHDUOI1, KHUI3c) vẫn xanh vì không đọc phần hạng ẩn.
- Nếu muốn mềm hơn với POS cũ: coi hạng THIẾU khoá `goi` (không phải mảng) là "chưa biết → giữ". Không làm vì trái câu chốt ("theo goiBan()") — chờ chat chọn.
- Dải "Chưa mở bán" (`tier.cmp.chuaBan`, `tier.mo.chuaBan`) nay chỉ còn hiện cho khách đang giữ hạng đã tắt (xem hạng mình) — giữ danh mục, không xoá.

## Cổng
- Cổng: clone mới /tmp/cong_hangan_16902 (npm ci thật), base 99cdaec, trên a8adfe0: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 99cdaec HEAD viec/KH-HANG-AN` → ✓ CỔNG CHẠY ĐẠT
  (KHHANGAN đỏ hợp lệ trên gốc; miễn A11 bài cũ sửa: thu_KHUI3a, thu_KHUI3b).
HEAD ĐÃ KIỂM: a8adfe0

## Cổng sau rebase lên main b9047a9 (KH-NAP-UUDAI)
- npm test 164/0; Chromium KHHANGAN 47/0 · KHNAPUUDAI 92/0 · KHUUDAIGON 161/0.
- Clone mới /tmp/cong_ha2_16908: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . b9047a9 HEAD viec/KH-HANG-AN` → ✓ CỔNG CHẠY ĐẠT.
HEAD ĐÃ KIỂM: d791e2a
