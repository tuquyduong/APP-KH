# KH-SAN-SALE — trạng thái
- Máy làm việc của chat App KH, 11.12 tối, nhánh `viec/KH-SAN-SALE` từ main ab45491 (kho /home/claude/w-v51). Không push.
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
- Chromium (NODE_PATH=$(npm root -g)), từng bài: thu_KHSANSALE 46/0 · thu_KHTHONGBAO 85/0 · thu_KHVC2 103/0 · thu_KHND3c 80/0.
- Không trình duyệt: thu_KHSANSALE 18/0 · thu_KHTHONGBAO 47/0 · thu_KHND3c 43/0.
- Ảnh (so_anh/): uudai_ma_san_sale_390 / _360 · uudai_mo_tu_tin_390 · gio_ma_san_sale_390 · gio_ma_san_sale_vang_lai_390 · ma_het_trangchu_390 · demo_the_voucher_{360,390} ↔
  app_the_ma_san_sale_{360,390} + lech_the_{360,390} (kiểu đo bằng getComputedStyle trùng demo — xem doi_chieu_demo.md).
## Thử tay (chủ quán, điện thoại)
1. POS › Mã giảm giá bật "Hiện trên App" cho một mã → mở tuquyduong.com/uudai (chưa đăng nhập cũng được): thấy khối "Mã săn sale" với câu, mã, hạn / lượt.
2. Có món trong giỏ → bấm "Dùng mã" → Giỏ hàng, ô mã giảm đã điền, POS báo giảm (hoặc lời lỗi mã của POS).
3. POS gửi tin "Mã săn sale" → chạm tin: mở Ưu đãi, thẻ mã đó có viền; tắt mã ở POS rồi chạm lại → "Mã đã hết", về Trang chủ.
## Phát hiện (không làm trong việc này)
- `/kiemkhop` (`src/kiemKhop/canTuPos.js`) chưa có dòng cho `GET /ma-san-sale` (v53) — thêm khi chat chép bảng đối chiếu (bài thu_KHKHOP1 canh danh sách cửa GET).
- Mã giảm (`maGiam`, App.jsx) sống trong bộ nhớ trang: tải lại trang / mở lại App thì ô mã trống (như mã khách mới "Dùng ngay" từ trước) — khách bấm "Dùng mã" lại.
## Cổng
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 146 đạt · 0 hỏng (cây code = f51435c; commit được xếp lại để phiếu đi riêng commit PHIEU — A7).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . ab45491 HEAD viec/KH-SAN-SALE` (HEAD 07d945b): ✓ CỔNG CHẠY ĐẠT (không xin miễn A11); `cong.js tinh`: ✓ CỔNG TĨNH ĐẠT.
- Chưa chạy: soát độc lập `/ra-soat` (chat App KH làm khi gộp).
HEAD ĐÃ KIỂM: f51435c
