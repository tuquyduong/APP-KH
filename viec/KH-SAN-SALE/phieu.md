# KH-SAN-SALE — Mã săn sale ở Ưu đãi + chạm tin `mo: "ma:<MÃ>"` (hợp đồng POS v53, THONG-BAO-KM-2 bước 3–4)
<!-- Chat App KH giao máy làm việc 11.12 tối. Việc thường [Th] (giao diện — App không tính tiền: mã chỉ là chữ điền vào ô mã giảm, POS kiểm lại khi báo giá / đặt đơn).
     Quyết định: QUYET_DINH_APPKH 08.12 18:25–19:02 ("mã săn sale bấm là điền vào ô mã giảm", chạm tin mở đúng việc). Hợp đồng: thiet_ke/HOP_DONG_API_KH.md "Ghi chú v53"
     + "Ghi chú v49" (`mo`). Bước 3–4 đã hẹn ở viec/KH-THONG-BAO/phieu.md. -->
## Mục tiêu
1. `GET /ma-san-sale` (không token, qua src/api.js) → khối "Mã săn sale" ở màn Ưu đãi (mở cho khách vãng lai): mỗi mã một thẻ (khuôn `.voucher` của demo, như thẻ voucher
   KH-VC-2): chữ mã (`vc-ma`), `mo_ta` nguyên văn, "Hạn đến dd/mm" khi có `het_han` (đọc chuỗi `YYYY-MM-DD`, không `new Date`), "Còn N lượt" khi `con_luot` là số;
   nút "Dùng mã" (`.use` như "Dùng ngay") → điền mã vào ô mã giảm của giỏ (`maGiam` của App.jsx — như mã khách mới ở Ví voucher) và mở Giỏ hàng; giỏ trống → báo nhẹ
   + mở Menu, mã vẫn giữ để dùng khi đặt. Rỗng / lỗi / POS cũ 404 → ẩn cả khối. Công tắc /admin `hien.uudai.sanSale`.
2. `mo` = `ma:<MÃ>` (hộp tin + tin đẩy, chỗ App đang mở theo `mo` — `src/moTin.js` `dichCuaMo` + App.jsx): hỏi lại `/ma-san-sale` → có mã → mở Ưu đãi, cuộn tới
   + làm nổi thẻ mã đó; không còn mã (hoặc 404) → báo "Mã đã hết" + mở Trang chủ; lỗi mạng → Trang chủ (như `mo` lạ, không báo bịa). Khối đang tắt ở /admin → mở Ưu đãi.
   `gio_vang` và các chỗ mở khác như cũ.
3. POS giả `viec/KH-THU-TONG-1/pos_gia.js`: `GET /ma-san-sale` trả đúng dạng `{ data: [] }` (trước trả `ok([])` — không có `data`); cờ `P.tinh.sanSale`
   (true → vài mã mẫu, 404 → POS cũ); mặc định [] như cũ.
## Phạm vi
- viec/KH-SAN-SALE/**
- src/api.js
- src/maSanSale.js
- src/moTin.js
- src/App.jsx
- src/pages/UuDai.jsx
- src/pages/GioHang.jsx
- src/giaoDien/voucher.css
- src/noiDung/nd/taiKhoan.js
- src/noiDung/nd/thongBao.js
- cong_cu/thu_KHSANSALE.js
- cong_cu/thu_KHTHONGBAO.js
- cong_cu/thu_KHND3c.js
- cong_cu/no_chu_cung.txt
- viec/KH-THU-TONG-1/pos_gia.js
## Nghiệm thu
- A1 Ưu đãi (đăng nhập hay chưa): POS trả mã → khối "Mã săn sale", mỗi thẻ đúng 4 trường (mã · mo_ta nguyên văn · "Hạn đến dd/mm" khi có hạn · "Còn N lượt" khi là số);
  `het_han` null / `con_luot` null → không dòng đó. Rỗng / lỗi / 404 → không khối, không chữ mẫu, không số bịa.
- A2 "Dùng mã" → Giỏ hàng có mã trong ô mã giảm; lần báo giá kế gửi `ma_giam` = mã đó. Giỏ trống → báo nhẹ + Menu; thêm món rồi vào giỏ → ô mã đã có mã.
- A3 `mo: "ma:X"` (hộp tin / `?mo=` tin đẩy) → Ưu đãi, thẻ X nổi + cuộn tới; X không còn → "Mã đã hết" + Trang chủ; `/cham` như mọi tin.
- A4 Mọi chữ mới có khoá danh mục + `data-nd`, sửa được ở /admin (nhóm "Ưu đãi" / "Hộp tin" — tới được: Đi tới màn → Chữ của màn này / Tìm chữ); khối có `hien.uudai.sanSale`;
  phần POS là mục khoá 🔒 `ud.ss.pos`. Không màu / phông mới (K9), K10 không tăng. Không chữ "nợ".
## Bài thử cũ đổi theo luật mới (ĐỎ trên gốc — không xin miễn)
- cong_cu/thu_KHTHONGBAO.js — `ma:SALE10` không còn là `mo` lạ (v53): Phần 1 thêm `ma:` vào 9 chỗ mở; Phần 4 App iPhone `mo: "ma:SALE"` giữ nguyên `mo`; B5 Chromium:
  `ma:SALE10` không có trong /ma-san-sale → Trang chủ + "Mã đã hết" (đường dẫn, xoá ?mo, /cham như cũ).
- cong_cu/thu_KHND3c.js — D1: thêm hai khoá mới vào `KHONG_GAN` (như `hien.ud.the`, `app.daThem`): `hien.uudai.sanSale` (bật / tắt khối, không phải chữ) và `ud.ss.gioRong`
  (thông báo nổi) — trên gốc ca "mọi khoá KHONG_GAN có thật trong danh mục" đỏ (hai khoá chưa có).
## Soát độc lập vòng 1 (KHÔNG ĐẠT 4/5 — sửa trong việc này)
- So ảnh: `demo_the_voucher_*` chụp nhầm dải nền màn mở của demo → chụp lại thẻ `.voucher` ở màn Ưu đãi của demo (đóng màn mở trước), tô lại chỗ lệch, sửa doi_chieu_demo.md; thêm cỡ 430.
- `.vc-ma` thêm `overflow-wrap:anywhere` (mã 64 ký tự không tràn ở 360). Ô mã ở Giỏ `maxLength` 30 → `MA_TOI_DA` = 64 (khớp bộ lọc mã — src/pages/GioHang.jsx).
- `moMaSanSale` (App.jsx): lời /ma-san-sale về muộn (> `CHO_MO_MS` = 8 giây) hoặc khách đã sang màn khác trong lúc chờ → không kéo khách đi. Ca C8 (Chromium) + ca nguồn.
