# KH-CHAN-TRANG-3 — Chân trang Trang chủ kiểu "B mới"
<!-- Chủ quán 12.12 08:30 chốt qua demo (ảnh mẫu dien_thoai_B3 / may_tinh_bang_B3, đóng + mở). Việc thường [Th] — giao diện, chạy thẳng tới hết. -->

## Mục tiêu
Chân trang web ở cuối Trang chủ (KH-PHAP-LY-1, KH-CHAN-TRANG-2) gọn như mẫu B chủ quán chọn: hàng trên một dòng (logo 30 px, TỨ QUÝ ĐƯỜNG + khẩu hiệu, nút nhỏ);
khối Hộ kinh doanh ghi theo Giấy chứng nhận (Địa chỉ · Đăng ký kinh doanh số … cấp ngày … tại … · Chủ hộ), không tiêu đề; Liên hệ · Chính sách · Hỗ trợ khách hàng
thành 3 nút tròn một hàng, chạm mở nội dung nguyên chiều ngang bên dưới, mỗi lúc một nhóm; Liên hệ chỉ biểu tượng + giá trị; hàng dưới chỉ "© 2026 <tên hộ>".
Mọi cỡ < 1024 px. ≥ 1024 px giữ 4 cột, khối Hộ kinh doanh dùng cùng cách ghi mới.

## Nghiệm thu
- A — Hộ kinh doanh: POS đủ → tên (đậm), "Địa chỉ: …", "Đăng ký kinh doanh số: <so> · cấp ngày <ngay> tại <noi>", "Chủ hộ: <nguoi>"; nhãn vàng đậm; MST chỉ khi khác số ĐKKD
  (" · MST <mst>"); trường null → bỏ phần đó, không chữ mẫu; không tiêu đề "Hộ kinh doanh" (< 1024 px).
- B — 3 nút tròn một hàng (chữ thường, ▾); chạm mở nội dung xuống nguyên chiều ngang dưới hàng nút; một nhóm mở một lúc; aria-expanded đúng; nút đang mở nền sáng hơn.
- C — Liên hệ: điện thoại / email / Zalo = biểu tượng (i-phone / i-mail / i-chat) + giá trị; giờ mở cửa + "Chỉ đường ›" giữ.
- D — Hàng trên một dòng (logo 30 px); hàng dưới chỉ "© 2026 …" (bỏ lặp ĐKHKD / MST); nhãn Bộ Công Thương giữ.
- E — 360 / 390 / 430 / 820 / 1280 không tràn ngang; ≥ 1024 px 4 cột; trang "Về Tứ Quý Đường" không đổi.
- F — mọi chữ mới có khoá + `data-nd`, sửa được ở /admin (mục mới tới được ở /admin: Đi tới màn Trang chủ → Chữ của màn này / Tìm chữ); giá trị POS gắn `data-nd-khoa` (ct.pos); K9, K10 xanh.
- G — Quyết định 08:30 ghi vào `thiet_ke/QUYET_DINH_APPKH.md` mục 12.12.2026; mốc thiết kế `thiet-ke/truoc-chan-trang-3-12122026` ghi ở `thiet_ke/PHIEN_BAN_THIET_KE.md`.

## Phạm vi
- viec/KH-CHAN-TRANG-3/**
- src/components/PhapLy.jsx
- src/giaoDien/phap_ly.css
- src/noiDung/nd/phapLy.js
- src/noiDung/manNhom.js
- cong_cu/thu_KHCHANTRANG3.js
- cong_cu/thu_KHCHANTRANG2.js
- cong_cu/thu_KHPHAPLY1.js
- cong_cu/thu_KHDKGD.js
- cong_cu/thu_KHUI4.js
- cong_cu/no_chu_cung.txt
- thiet_ke/QUYET_DINH_APPKH.md
- thiet_ke/PHIEN_BAN_THIET_KE.md
- thiet_ke/anh/thiet-ke-truoc-chan-trang-3-12122026/**

## Ngân sách
~70 dòng code + ~40 dòng CSS + ~200 dòng thử.
**Phương án đơn giản nhất đã xét:** chỉ thêm CSS như demo (display:contents + order) và đổi phần Hộ kinh doanh / Liên hệ trong `dungNhomPhapLy`; trạng thái "nhóm đang mở"
đưa lên `ChanTrang` (một biến) để một lúc một nhóm. Trang "Về Tứ Quý Đường" không dùng các phần này nên không đổi.

## Đổi cấu trúc DB
không
