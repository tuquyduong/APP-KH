# KH-SAN-SALE — đối chiếu demo (thiet_ke/app_kh_demo.html patch39)

Demo KHÔNG có khối "Mã săn sale" (dữ liệu mới của POS v53 — lý do a). Thẻ dùng khuôn `.voucher` của demo (Màn Ưu đãi › "Ví voucher") như thẻ voucher có câu POS (KH-VC-2).
Ảnh (so_anh/) — soát vòng 1: chụp lại sau khi đóng màn mở của demo (`dismissSplash()`), mở từng ảnh ra xem trước khi ghi:
- `demo_the_voucher_{360,390,430}.png` = thẻ đầu "Ví voucher" ở màn Ưu đãi của demo ("Giảm 50% 1 món" · "Hạn dùng: còn 22 giờ" · "Dùng ngay").
- `app_the_ma_san_sale_{360,390,430}.png` = thẻ SALE10 của App.
- `lech_the_{360,390,430}.png` = hai ảnh chồng cùng góc trái-trên, điểm khác tô đỏ (≈ 12–13 % điểm ảnh): CHỈ ở chữ (câu POS dài hơn, dòng mã nét đứt + hạn / lượt, chữ nút
  "Dùng mã") và phần thẻ App cao hơn khi câu POS xuống dòng (360 / 390: 86 px so với 54 px; 430: 69 px). Nền, bo góc, dải trái, vị trí nút trùng.
- Cả màn: `uudai_ma_san_sale_{360,390,430}.png`, `uudai_ma_dai_360.png` (mã 64 ký tự xuống dòng trong khung), `uudai_mo_tu_tin_390.png` (thẻ TRA_MOI nổi khi mở từ tin),
  `gio_ma_san_sale_390.png` (đã đăng nhập: ô mã giảm = FREESHIP), `gio_ma_san_sale_vang_lai_390.png`, `ma_het_trangchu_390.png` ("Mã đã hết").
Đo bằng getComputedStyle (360 / 390 / 430, demo = App): bo 12px · bóng `rgba(26,54,93,.08) 0 1px 4px` · nền trắng · `.t` 12.5px/600 `rgb(58,34,48)` · dòng phụ 10.5px `rgb(139,104,119)` ·
nút `.use` 11px/600 `rgb(200,48,108)` nền `rgb(255,249,246)` bo 8px đệm 6px 12px.

## Ưu đãi — khối "Mã săn sale"
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| (không có) | Khối mới sau "Chương trình đặc biệt", tiêu đề `.sec-head h2` "Mã săn sale" (`ud.ss.tieuDe`) | (a) dữ liệu POS v53; rỗng / lỗi / POS cũ 404 → không khối; ẩn được ở /admin (`hien.uudai.sanSale`) |
| `.voucher` › `.strip` + `.body` › `.t` / `.s` / `.use` "Dùng ngay" | `.voucher.vc-ss` › `.strip` + `.body.vc-body` › `.t` = `mo_ta` nguyên văn · dòng `.vc-dong`: mã nét đứt `.vc-ma` (như voucher KH-VC-2; mã dài xuống dòng — `overflow-wrap:anywhere`) + "Hạn đến dd/mm" / "Còn N lượt" (`.vc-ss-phu` = cỡ / màu `.s` của demo) · nút `.use` "Dùng mã" | (a) dòng mã + hạn / lượt là trường POS; hạn / lượt chỉ hiện khi POS gửi (không số bịa). Chữ nút "Dùng mã" (QĐ: "bấm là điền vào ô mã giảm") |
| (không có) | Thẻ mở từ tin `mo: "ma:<MÃ>"`: viền `box-shadow:0 0 0 2px var(--forest)` (như thẻ voucher đang chọn ở Giỏ `.vc-chon.vc-co`) + cuộn tới | (a) QĐ 08.12 "chạm tin mở đúng việc"; không màu mới (K9) |
