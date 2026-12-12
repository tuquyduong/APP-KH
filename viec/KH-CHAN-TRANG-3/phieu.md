# KH-CHAN-TRANG-3 — Chân trang Trang chủ kiểu "B mới"
<!-- Chủ quán 12.12 08:30 chốt qua demo (ảnh mẫu dien_thoai_B3 / may_tinh_bang_B3, đóng + mở). Việc thường [Th] — giao diện, chạy thẳng tới hết.
     12.12 08:41 chủ quán ĐỔI PHẠM VI (điều phối chuyển): chân trang đầy đủ chỉ trên web màn rộng; điện thoại gọn kiểu Highlands (Tài khoản › Hỗ trợ / Chính sách). -->

## Đổi phạm vi 08:41 (thắng các mục dưới nếu lệch)
- ≥ 1024 px: chân trang kiểu B (mẫu B3) đầy đủ — khối Hộ kinh doanh, 3 nút viên thuốc, © (thay 4 cột).
- < 1024 px: Trang chủ KHÔNG còn khối chân trang to — chỉ MỘT dòng nhỏ cuối trang "© 2026 <tên hộ> · Thông tin quán ›", chạm mở /ve-tu-quy-duong
  (khách vãng lai không vào được Tài khoản — phải giữ lối này). Khoá mới ct.gon.* + data-nd.
- Tài khoản: 2 nhóm danh sách kiểu Highlands (dòng chữ + ›, thẻ trắng bo góc kiểu demo, không màu mới): "Hỗ trợ" — Về Tứ Quý Đường · Hỗ trợ khách hàng ·
  Liên hệ <số> (khi có số); "Chính sách" — Điều kiện giao dịch chung (khi bật BAT_DIEU_KIEN) · Chính sách bảo vệ dữ liệu cá nhân. Gom lối cũ (dòng Hỗ trợ, dòng
  "Về Tứ Quý Đường & chính sách"), không trùng. Chữ có khoá /admin (tk.ho.* / tk.cs.*), tới được ở Chữ của màn này.
- Ảnh: 360 / 390 / 430 (cuối Trang chủ + Tài khoản), 1024 / 1280 (chân trang B3). Trang Về Tứ Quý Đường không đổi.

## Thêm 09:20 (chủ quán, điều phối chuyển)
- Khách CHƯA đăng nhập bấm tab Tài khoản: không bắt đăng nhập ngay — màn Tài khoản rút gọn: thẻ mời "Đăng nhập / Đăng ký" (mở /dangnhap, xong về /taikhoan) + đúng 2 nhóm
  Hỗ trợ · Chính sách. Không gì của riêng khách. Trang con /taikhoan/* cần đăng nhập giữ canDN (/taikhoan/hotro vốn mở). Back / Tiến đúng; đăng nhập xong về đúng; đăng xuất
  xong ở lại màn rút gọn. Chữ mới có khoá /admin + data-nd. Không đụng phần đầu Tài khoản của khách đã đăng nhập (máy khác — KH-UUDAI-GON).
- Ảnh Tài khoản khi chưa đăng nhập: 390, 820.

## Mục tiêu
Chân trang web ở cuối Trang chủ (KH-PHAP-LY-1, KH-CHAN-TRANG-2) gọn như mẫu B chủ quán chọn: hàng trên một dòng (logo 30 px, TỨ QUÝ ĐƯỜNG + khẩu hiệu, nút nhỏ);
khối Hộ kinh doanh ghi theo Giấy chứng nhận (Địa chỉ · Đăng ký kinh doanh số … cấp ngày … tại … · Chủ hộ), không tiêu đề; Liên hệ · Chính sách · Hỗ trợ khách hàng
thành 3 nút tròn một hàng, chạm mở nội dung nguyên chiều ngang bên dưới, mỗi lúc một nhóm; Liên hệ chỉ biểu tượng + giá trị; hàng dưới chỉ "© 2026 <tên hộ>".
Theo đổi phạm vi 08:41: kiểu B này chỉ ở màn rộng ≥ 1024 px (thay 4 cột); < 1024 px Trang chủ chỉ một dòng gọn (xem mục "Đổi phạm vi 08:41").

## Nghiệm thu
- A — Hộ kinh doanh: POS đủ → tên (đậm), "Địa chỉ: …", "Đăng ký kinh doanh số: <so> · cấp ngày <ngay> tại <noi>", "Chủ hộ: <nguoi>"; nhãn vàng đậm; MST chỉ khi khác số ĐKKD
  (" · MST <mst>"); trường null → bỏ phần đó, không chữ mẫu; không tiêu đề "Hộ kinh doanh" (< 1024 px).
- B — 3 nút tròn một hàng (chữ thường, ▾); chạm mở nội dung xuống nguyên chiều ngang dưới hàng nút; một nhóm mở một lúc; aria-expanded đúng; nút đang mở nền sáng hơn.
- C — Liên hệ: điện thoại / email / Zalo = biểu tượng (i-phone / i-mail / i-chat) + giá trị; giờ mở cửa + "Chỉ đường ›" giữ.
- D — Hàng trên một dòng (logo 30 px); hàng dưới chỉ "© 2026 …" (bỏ lặp ĐKHKD / MST); nhãn Bộ Công Thương giữ.
- E — 360 / 390 / 430 / 820 / 1024 / 1280 không tràn ngang; ≥ 1024 px kiểu B (A–D), < 1024 px một dòng gọn "© 2026 … · Thông tin quán ›"; trang "Về Tứ Quý Đường" không đổi.
- F — mọi chữ mới có khoá + `data-nd`, sửa được ở /admin (mục mới tới được ở /admin: Đi tới màn Trang chủ → Chữ của màn này / Tìm chữ); giá trị POS gắn `data-nd-khoa` (ct.pos); K9, K10 xanh.
- G — Quyết định 08:30 ghi vào `thiet_ke/QUYET_DINH_APPKH.md` mục 12.12.2026; mốc thiết kế `thiet-ke/truoc-chan-trang-3-12122026` ghi ở `thiet_ke/PHIEN_BAN_THIET_KE.md`.

## Phạm vi
- viec/KH-CHAN-TRANG-3/**
- src/components/PhapLy.jsx
- src/giaoDien/phap_ly.css
- src/noiDung/nd/phapLy.js
- src/noiDung/manNhom.js
- src/noiDung/nd/taiKhoan.js
- src/pages/TaiKhoan.jsx
- src/pages/TaiKhoanVangLai.jsx
- src/components/NhomHoTroChinhSach.jsx
- src/duongDan.js
- cong_cu/thu_KH*.js
- src/App.jsx
- src/giaoDien/tai_khoan.css
- cong_cu/thu_KHHD43.js
- cong_cu/thu_KHIOSWEB2.js
- cong_cu/thu_KHND3c.js
- cong_cu/thu_KHADMIN2.js
- cong_cu/thu_KHCHANTRANG3.js
- cong_cu/thu_KHCHANTRANG2.js
- cong_cu/thu_KHPHAPLY1.js
- cong_cu/thu_KHDKGD.js
- cong_cu/thu_KHUI4.js
- cong_cu/no_chu_cung.txt
- thiet_ke/QUYET_DINH_APPKH.md
- thiet_ke/PHIEN_BAN_THIET_KE.md
- thiet_ke/anh/thiet-ke-truoc-chan-trang-3-12122026/**

## Bài thử cũ sửa
- cong_cu/thu_KHPHIENTAB.js — 09:20 (Tài khoản rút gọn cho vãng lai): ca Chromium C1 / C1b / C6a chờ /taikhoan màn rút gọn thay /trangchu, /dangnhap; C2 bấm thẻ mời trước khi đăng nhập; phần thuần không đổi
- cong_cu/thu_KHGT1.js — 09:20: ca Chromium dang-xuat-roi-dang-ky-390 bấm thẻ mời của Tài khoản rút gọn trước khi chờ form Đăng nhập; phần thuần không đổi
- cong_cu/thu_KHTHONGBAO.js — 09:20: ca Chromium B9 ([390], [1440]) bấm thẻ mời trước khi chờ ô mật khẩu; phần thuần không đổi

## Ngân sách
~70 dòng code + ~40 dòng CSS + ~200 dòng thử.
**Phương án đơn giản nhất đã xét:** chỉ thêm CSS như demo (display:contents + order) và đổi phần Hộ kinh doanh / Liên hệ trong `dungNhomPhapLy`; trạng thái "nhóm đang mở"
đưa lên `ChanTrang` (một biến) để một lúc một nhóm. Trang "Về Tứ Quý Đường" không dùng các phần này nên không đổi.

## Đổi cấu trúc DB
không
