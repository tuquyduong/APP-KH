# KH-DOT-CO — vẽ hợp đồng POS v54 (đợt giảm giá theo món) và v55 (cỡ ly)
<!-- Chat App KH giao máy làm việc 11.12 tối. Cỡ ly đụng TIỀN (thân báo giá / đặt đơn) — chủ quán ĐÃ DUYỆT kế hoạch 22:10 11.12 (ke_hoach.md).
     Hợp đồng: thiet_ke/HOP_DONG_API_KH.md "Ghi chú v54", "Ghi chú v55" (bản chép main 5c0ce7d). Hạn: cổng ĐẠT trước 12:00 T7 12.12. -->
## Mục tiêu
Phần 1 — v54 (chỉ HIỂN THỊ; số tiền khách trả chỉ do `POST /gio/bao-gia` / `POST /don` quyết):
(a) Thẻ món (Menu, Trang chủ, gợi ý) và Trang món: món có `uu_dai` khác null → giá gốc gạch (`.old` của demo) + giá ưu đãi của khách
(`uu_dai.hang[]` theo hạng khách đăng nhập; vãng lai / không hạng / hạng không có dòng: `uu_dai.gia`) + nhãn "−pt%" (`.prod-tag` / `.detail-hero .tag` của demo).
Topping có `dot` → giá topping sau đợt (`gia_dot`; khách có hạng: `gia_hang` đã gồm đợt) — demo không có kiểu gạch giá ở ô topping nên không gạch.
(b) "Ưu đãi nhiều nhất" (tab Trang chủ, nhóm Menu Highlands, phần gợi ý) — CHỦ QUÁN CHỐT 22:10 11.12: CHỈ món có `uu_dai` (đợt hoặc Giờ vàng đang chạy),
xếp theo % giảm THẬT của khách đang đăng nhập (pt của hạng khách; vãng lai: `uu_dai.pt`) lớn → nhỏ; không món nào → ẩn tab / nhóm. Thay quy tắc
"vài món giảm nhiều nhất theo giá hạng" (KH-MENU-HL-2). Giữ trần số món /admin `home.uuDai.so`. Ghi vào thiet_ke/QUYET_DINH_APPKH.md (đầu mục 11.12.2026).
(c) Giỏ / Thanh toán: dòng `giam[]` loai "dot" → "Ưu đãi <tên đợt>" đứng ĐẦU các dòng giảm. Chi tiết đơn: `hoa_don[]` loai "uu_dai_dot" vẽ như dòng giảm của tờ hoá đơn.
Phần 2 — v55 cỡ ly (đụng tiền):
(d) Trang món: `co` là mảng ≥ 2 → hàng chọn cỡ (`.size-row` / `.size-opt` của demo): tên cỡ của POS + giá cỡ đó cho khách; mặc định phần tử đầu (Thường).
`co: null` / thiếu / < 2 → không vẽ hàng cỡ. Thẻ món ở Menu vẫn giá Thường.
(e) Giỏ: dòng món thêm `co` (mã cỡ) CHỈ khi khác cỡ Thường — cùng món khác cỡ = dòng riêng (khoá dòng gồm cỡ); tên dòng "Tên món (ten_ngan)".
Báo giá / đặt đơn gửi `co` cho dòng có cỡ, cỡ Thường bỏ trống (thân cũ, `khoa_gui` của thân không `co` không đổi); đọc `dong[].co` của báo giá.
(f) `CO_KHONG_BAN` (báo giá hoặc đặt đơn) → câu loiQuay.CO_KHONG_BAN (lời POS nếu ô trống) + tải lại /menu; dòng giỏ có cỡ không còn bán → cảnh báo, chặn đi tiếp,
nút "Chọn lại cỡ" CHỈ mở Trang món — dòng cũ giữ nguyên trong giỏ (mờ + cảnh báo), khách tự xoá bằng ✕ (không tự đổi cỡ, không tự xoá, không tự đặt). Giỏ cũ trên máy
(không `co`) = cỡ Thường. Bản ghi lần gửi (`kh_don_gui`) giữ `co` (gửi lại đúng thân, dọn giỏ đúng dòng). "Đặt lại" = cỡ Thường (GET /don/:ma chưa có mã cỡ — Câu hỏi 1).
(g) Soát vòng 1 (chat 11.12 ~22:45): giá luôn theo hạng khách (`uu_dai.hang[]` đã gồm luật chọn với Giờ vàng — bỏ luật D5 "Giờ vàng thì bỏ hạng" ở chỗ có `uu_dai`);
cỡ ≠ Thường khi món có Giờ vàng, hoặc có đợt mà khách không có dòng giá hạng của cỡ → App không có số đúng → ẩn số (ô cỡ chỉ tên + "−pt%"; nút / dòng giỏ không số);
Trang món Giờ vàng: nhãn ảnh "-x% Giờ vàng" như demo; cỡ đang chọn nhớ theo MÃ, Trang món key theo món.
## Nghiệm thu
- A1 Thẻ món có đợt: giá gạch = `gia` gốc, giá đậm = giá ưu đãi của khách (vãng lai `uu_dai.gia`; hạng 2 `uu_dai.hang[2].gia`), nhãn "−pt%" theo khách; món không `uu_dai` như cũ (bậc giá hạng).
- A2 Trang món có đợt: hàng giá gạch như demo (`.detail-price-row` now + old) + nhãn ảnh "−pt%"; topping trong đợt hiện giá sau đợt.
- A3 Ưu đãi nhiều nhất: chỉ món `uu_dai` khác null, xếp theo pt của khách (vãng lai: NEC 25 · TLB 20 · THH 15; hạng Vàng: TLB 28 · NEC 25 · THH 15); không món nào → tab / nhóm ẩn.
- A4 Giỏ / Thanh toán: dòng "Ưu đãi Khai trương" đứng đầu các dòng giảm, số POS; Chi tiết đơn: dòng `uu_dai_dot` màu giảm.
- B1 Trang món TLB: hàng cỡ "Thường" / "Lớn" (chữ POS), giá từng cỡ của khách, Thường chọn sẵn; chọn Lớn → nút Thêm vào giỏ theo giá Lớn; CFM (co null) không hàng cỡ.
- B2 Giỏ: TLB Thường + TLB Lớn = 2 dòng, dòng Lớn ghi "Trà Lục Bảo (L)"; thân báo giá có `co: "lon"` ở dòng Lớn, KHÔNG có `co` ở dòng Thường.
- B3 Đặt đơn gửi `co` đúng dòng; bản ghi `kh_don_gui` giữ `co`; đơn trả xong dọn đúng hai dòng.
- B4 `CO_KHONG_BAN`: quán ẩn cỡ Lớn → báo câu, tải lại /menu, dòng Lớn mờ + "Quán không còn bán cỡ này" + nút "Chọn lại cỡ" (mở Trang món, KHÔNG xoá dòng), nút đi tiếp khoá tới khi khách xoá dòng; dòng Thường không bị đánh dấu; không tự đổi sang Thường. Đặt đơn bị CO_KHONG_BAN → câu + tải lại /menu + "Về giỏ hàng".
- B5 Không số sai: cỡ ≠ Thường trong Giờ vàng / đợt (khách không có dòng giá hạng của cỡ) → ô cỡ chỉ tên + "−pt%", nút Thêm và dòng giỏ không số. Giờ vàng + khách có hạng → giá / % theo hạng (uu_dai.hang[]).
- K5 (không chặn oan): món một cỡ, POS cũ không `co` / `dot` / `uu_dai` (thân báo giá y như trước, giá như trước), giỏ cũ trên máy (không `co`) mở được = Thường, đặt được.
- C1 Mọi chữ mới có khoá danh mục + `data-nd`, sửa được ở /admin, tới được ở Đi tới màn → Chữ của màn này / Tìm chữ; giá / tên cỡ / % đợt gắn `data-nd-khoa`
  khoá chỉ đường "POS › Cài đặt › Cỡ ly" / "POS › Quản lý › Khuyến mãi › Đợt giảm giá"; khối mới có `hien.mon.co`. K9 / K10 xanh.
## Phạm vi
- viec/KH-DOT-CO/**
- src/giaHang.js
- src/gio.js
- src/datDon.js
- src/monPos.js
- src/menuLoc.js
- src/hoaDon.js
- src/App.jsx
- src/components/MonO.jsx
- src/components/GiaMon.jsx
- src/components/KhoiGoiYMon.jsx
- src/components/HoaDonKhach.jsx
- src/pages/TrangMon.jsx
- src/pages/GioHang.jsx
- src/pages/ThanhToan.jsx
- src/pages/TrangChu.jsx
- src/pages/Menu.jsx
- src/menuHL.js
- src/giaoDien/demo_dot.css
- src/giaoDien/gio_xoa.css
- src/pages/MonTheoDuong.jsx
- src/main.jsx
- src/noiDung/nd/menu.js
- src/noiDung/nd/donHang.js
- src/noiDung/nd/trangChu.js
- src/noiDung/manNhom.js
- cong_cu/no_chu_cung.txt
- cong_cu/thu_KHDOTCO.js
- cong_cu/thu_KHMENUHL2.js
- cong_cu/thu_KHND2.js
- cong_cu/thu_KHTN3.js
- viec/KH-THU-TONG-1/pos_gia.js
- thiet_ke/QUYET_DINH_APPKH.md
- thiet_ke/DOI_CHIEU_TINH_NANG.md
- thiet_ke/trao_doi/YEU_CAU_APPKH_GUI_POS_12122026.md
## Bài thử cũ đổi theo luật mới (ĐỎ trên gốc — không xin miễn)
- thu_KHMENUHL2, thu_KHND2, thu_KHTN3: "Ưu đãi nhiều nhất" theo `uu_dai` (quyết định 22:10 11.12) thay "giá hạng thấp hơn giá thường".
## Câu hỏi
(ghi ở trang_thai.md khi làm)
## Ngân sách
~250 dòng code + ~350 dòng thử + POS giả ~60 dòng.
**Phương án đơn giản nhất đã xét:** cỡ Thường không mang `co` trong giỏ / thân (giỏ cũ, khoá gửi, bài cũ không đổi); giá cỡ chỉ TRA bảng POS (`co[].gia_hang`), không tự nhân %.
## Đổi cấu trúc DB
không
