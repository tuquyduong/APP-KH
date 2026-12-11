# KH-SAN-SALE — trạng thái
- Máy làm việc của chat App KH, 11.12 tối, nhánh `viec/KH-SAN-SALE` (kho /home/claude/w-v51). Làm từ main ab45491; chat rebase lên main **f5970b0** (soát vòng 1) — gốc của cổng nay là f5970b0. Không push.
## Đã làm
1. `src/api.js`: `layMaSanSale` = `GET /ma-san-sale`, cửa công khai (không token). `src/maSanSale.js` (mới): `docMaSanSale` (đúng 4 trường, bỏ phần tử hỏng / mã sai dạng / trùng;
   `het_han` không đúng `YYYY-MM-DD` → null, `con_luot` không phải số nguyên ≥ 0 → null), `ngayHan` (dd/mm từ chuỗi, không dựng Date), `timMa`, kho `khoSanSale` +
   `taiSanSale(ep)` — MỘT lần hỏi dùng chung cho Ưu đãi và chạm tin (lượt đang bay dùng chung, giữ 60 giây; chạm tin luôn hỏi lại). 404 → [] (không mã); lỗi khác → null (ẩn khối).
2. Ưu đãi (`UuDai.jsx`): khối "Mã săn sale" sau "Chương trình đặc biệt", cho cả khách vãng lai; thẻ `.voucher.vc-ss` (khuôn demo, như voucher KH-VC-2): `mo_ta` nguyên văn,
   mã nét đứt `.vc-ma`, "Hạn đến dd/mm" / "Còn N lượt" chỉ khi POS gửi, nút `.use` "Dùng mã". Rỗng / lỗi / 404 → không khối. CSS 2 lớp mới (`.vc-ss-phu`, `.vc-noi`) chỉ biến màu demo.
3. App.jsx: "Dùng mã" → `datMaGiam(mã)` (ô mã giảm của giỏ — cách "Dùng ngay" của mã khách mới) + Giỏ hàng; giỏ trống → báo `ud.ss.gioRong` + Menu, mã giữ trong bộ nhớ trang
   (vào giỏ sau thì ô mã đã điền). App không tính tiền: báo giá / đặt đơn gửi `ma_giam`, POS kiểm (lỗi mã như cũ).
4. `mo: "ma:<MÃ>"` (`moTin.js` thêm `ma` vào chỗ mở có mã; sw.js / App iPhone chuyển nguyên `mo`): App.jsx `moMaSanSale` hỏi lại /ma-san-sale → còn mã → Ưu đãi, thẻ nổi
   (`vc-noi`) + cuộn tới (bỏ nổi khi rời Ưu đãi); không còn / 404 → "Mã đã hết" (`tin.maHet`) + Trang chủ; lỗi mạng → Trang chủ không báo; khối tắt ở /admin → Ưu đãi.
5. POS giả: `GET /ma-san-sale` chuyển lên nhóm KHÔNG token (trước nằm sau kiểm token và trả `ok([])` = không có `data`); `tinh.sanSale` false (mặc định, `data: []`) · true (3 mã mẫu)
   · 404 (POS cũ).
## Khoá danh mục mới (sửa được ở /admin)
- Nhóm "Ưu đãi" (tuyến /uudai): `hien.uudai.sanSale` (bật / tắt khối), `ud.ss.tieuDe`, `ud.ss.han` {ngay}, `ud.ss.luot` {so}, `ud.ss.nut`, `ud.ss.gioRong` {ma} (thông báo nổi),
  `ud.ss.pos` (khoá 🔒 POS › Mã giảm giá — mã, mô tả, hạn, lượt).
- Nhóm "Hộp tin" (tuyến /trangchu, /thongbao): `tin.maHet` "Mã đã hết".
- Tới được ở /admin: Đi tới màn Ưu đãi / Trang chủ → Chữ của màn này; Tìm chữ "san sale". K10 không tăng (src/maSanSale.js 0 chữ cứng).
## Kiểm (máy làm việc)
- Chromium (NODE_PATH=$(npm root -g)), từng bài: thu_KHSANSALE 57/0 (sau soát vòng 1; trước 46/0) · thu_KHTHONGBAO 85/0 · thu_KHVC2 103/0 · thu_KHND3c 80/0.
- Không trình duyệt: thu_KHSANSALE 20/0 · thu_KHTHONGBAO 47/0 · thu_KHND3c 43/0.
- Ảnh (so_anh/): uudai_ma_san_sale_390 / _360 / _430 · uudai_ma_dai_360 · uudai_mo_tu_tin_390 · gio_ma_san_sale_390 · gio_ma_san_sale_vang_lai_390 · ma_het_trangchu_390 · demo_the_voucher_{360,390,430} ↔
  app_the_ma_san_sale_{360,390,430} + lech_the_{360,390,430} (kiểu đo bằng getComputedStyle trùng demo — xem doi_chieu_demo.md).
## Thử tay (chủ quán, điện thoại)
1. POS › Mã giảm giá bật "Hiện trên App" cho một mã → mở tuquyduong.com/uudai (chưa đăng nhập cũng được): thấy khối "Mã săn sale" với câu, mã, hạn / lượt.
2. Có món trong giỏ → bấm "Dùng mã" → Giỏ hàng, ô mã giảm đã điền, POS báo giảm (hoặc lời lỗi mã của POS).
3. POS gửi tin "Mã săn sale" → chạm tin: mở Ưu đãi, thẻ mã đó có viền; tắt mã ở POS rồi chạm lại → "Mã đã hết", về Trang chủ.
## Phát hiện (không làm trong việc này)
- `/kiemkhop` (`src/kiemKhop/canTuPos.js`) chưa có dòng cho `GET /ma-san-sale` (v53) — thêm khi chat chép bảng đối chiếu (bài thu_KHKHOP1 canh danh sách cửa GET).
- Mã giảm (`maGiam`, App.jsx) sống trong bộ nhớ trang: tải lại trang / mở lại App thì ô mã trống (như mã khách mới "Dùng ngay" từ trước) — khách bấm "Dùng mã" lại.
## Soát độc lập vòng 1 (chat App KH) — KHÔNG ĐẠT 4/5 → đã sửa
- Hỏng: ảnh `demo_the_voucher_*` chụp nhầm dải nền màn mở của demo (lech đỏ gần kín, doi_chieu_demo.md mô tả sai). Sửa: đóng màn mở (`dismissSplash()`), chụp lại thẻ `.voucher`
  màn Ưu đãi của demo ở 360 / 390 / 430, mở từng ảnh xem; ảnh lệch nay chỉ đỏ ở chữ (≈ 12–13 %); viết lại đầu doi_chieu_demo.md. Thêm ảnh 430 (demo + App + lệch + cả màn).
- Nhỏ: `.vc-ma` `overflow-wrap:anywhere` (mã 64 ký tự xuống dòng ở 360 — ca C9 + ảnh uudai_ma_dai_360); ô mã ở Giỏ `maxLength` 30 → `MA_TOI_DA` 64; `moMaSanSale` bỏ lời
  /ma-san-sale về muộn khi khách đã sang màn khác hoặc quá `CHO_MO_MS` 8 giây (ca C8 Chromium; đối chứng bỏ dòng chặn → C8 đỏ). POS giả thêm `tinh.chamSanSale`.
- Kiểm lại: thu_KHSANSALE không trình duyệt 20/0 · Chromium 57/0; `--day-du` 147 đạt · 0 hỏng.
## Cổng
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 147 đạt · 0 hỏng (sau soát vòng 1).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . f5970b0 HEAD viec/KH-SAN-SALE` (HEAD 6127a23): ✓ CỔNG CHẠY ĐẠT (không xin miễn A11); `cong.js tinh`: ✓ CỔNG TĨNH ĐẠT.
HEAD ĐÃ KIỂM: 43d5ecd

## Chat App KH so ảnh lần cuối + soát lại phần sửa vòng 1 (11.12 ~23:15) — ĐẠT
Ảnh demo chụp lại đúng thẻ `.voucher` (đóng màn mở), đủ 360/390/430; ảnh màn Ưu đãi 390 đúng khuôn thẻ voucher của demo. Phần sửa code vòng 1 (overflow-wrap mã dài, ô mã 64,
không kéo khách khi lời về muộn / đã sang màn khác) đọc diff 97a1772..7caa83d — đúng, gọn. Gộp.
