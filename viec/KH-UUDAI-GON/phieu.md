# KH-UUDAI-GON — tab Ưu đãi kiểu Highlands (thẻ hội viên + 3 thanh, Giờ vàng có lớp ảnh món, hàng tab + lưới món) + Tài khoản thẻ tên trước / thẻ hạng lớn + Trang chủ bỏ trùng (PA-A)
<!-- Chat App KH giao máy làm việc 12.12. Việc thường [Th] — giao diện. Chủ quán xem ảnh từng bản: 08:41 → 09:36–09:45 → 11:21 → 11:41 → 12:16 → 12:39 → 14:11 (BẢN CHỐT, duyệt phần còn lại)
     → 14:33 → 14:51 (lớp ảnh khối Giờ vàng) — sổ thiet_ke/QUYET_DINH_APPKH.md mục 12.12, dòng MỚI thắng chỗ khác nhau. Gộp sau khi kiểm (chủ quán đã duyệt mọi phần). -->
## Mục tiêu
(a) Tab Ưu đãi (giữ tên), đầu trang MỘT dòng (12:16 + 12:39 + 14:11): trái thẻ hội viên thật (ảnh hạng POS thấy TRỌN thẻ, đúng tỉ lệ — cách phủ của KH-THE-ANH-2; chữ hạng giữa thân thẻ
+ dòng ... MEMBER trong ảnh mẫu) + nút mã thành viên; phải 3 thanh dẹt xếp chồng, tổng cao = cao thẻ: Điểm tích luỹ (→ Đổi quà khi bật `hien.dq`, tắt → cuộn tới Lịch sử điểm) ·
Voucher trong ví (→ cuộn tới Ví voucher) · Số dư ví (→ Ví; nút "+" nạp GỌN trong thanh, dấu "+" vẽ CSS căn giữa tuyệt đối). Cả thanh là vùng chạm. Số chưa về → ẩn thanh. Chưa hạng /
quá hạn → thẻ mời xem hạng (cùng `trangThaiTheUuDai` của thẻ lớn). Vãng lai: thẻ mời đăng nhập trên cùng; dưới cùng bảng các loại thẻ (số POS GET /hang, "Đặc quyền ›") + "Xem & mua thẻ ›".
(b) Khối Giờ vàng hồng (demo `.rw-ban`) ngay dưới; lớp ảnh minh hoạ (14:51 — thay 12:39 / 14:11 / 14:33): cụm 2–3 ảnh món tròn mép tan mềm, tràn từ ~40% bề ngang tới hết mép phải,
cao hết khối, món to ≈ 1,1–1,3 × cao khối (khối cắt mép), chồng lệch; mặt nạ ngang 35% → 60%, mờ ~.65, nhoè ≤ 1 px; chữ khung giờ / mức giảm / nút tương phản ≥ 4,5:1; không nhận chạm.
Ảnh: /admin `ud.gv.anh` (tối đa 3, theo thứ tự) THẮNG; để trống → tự lấy ảnh món THẬT của /menu nhóm `tea` / `topping` / tên nhóm chứa "tàu hũ" | "tàu phớ" (không dấu, không hoa
thường), món Giờ vàng trong các nhóm đó trước; không bánh mỳ, canh hầm, nước ép, cà phê, ăn vặt. Không ảnh → không lớp. Công tắc `hien.ud.gv.anh`; bút ✎ ở Chế độ sửa (`data-nd-nen`).
(c) Hàng tab "Ưu đãi nhiều nhất" · "Giờ vàng" LUÔN có (14:11; /admin tắt từng tab, còn một tab → tên tab thành tiêu đề) + lưới thẻ món MonO (2 / 3 / 4 cột; giá + −% qua `uuDaiNhieuNhat`
— App không tự tính). Giờ vàng chưa tới: món mờ, không bấm, "Mở lúc HH:MM", "−X% lúc HH:MM" (không số tiền — POS chỉ gửi `uu_dai` khi đang chạy); hết trong ngày → câu nhẹ.
Chương trình đặc biệt + Mã săn sale khối riêng dưới lưới (12:16); Nhập mã, Ví voucher, Lịch sử điểm giữ.
(d) Tài khoản (11:21 + 12:16): thẻ tên gọn một hàng TRƯỚC, thẻ hạng LỚN + nhắc gia hạn + "Xem đặc quyền ›" SAU (src/components/TheHangLon.jsx); dòng "Điểm, ví và voucher" → Ưu đãi.
(e) Trang chủ PA-A + 11:41: chỉ "Bán chạy nhất" (chọn sẵn) · "Món mới" (công tắc /admin từng tab; một nhóm → tiêu đề); ô Giờ vàng CHỈ khi đang chạy, không thì ô Trắc nghiệm cả hàng.
(f) Máy tính bảng / màn rộng (12:39): khung 1100 px — hàng trên [thẻ + 3 thanh | Giờ vàng] cùng cao, tab + lưới 4 cột, dưới hai cột cân; Tài khoản hai cột cân.
(g) Tới giờ Giờ vàng mà POS báo trễ → tự hỏi lại /gio-vang (`dungHoiKhiToiGio`, heThong.js); làm mới menu ngầm cả ở Ưu đãi và Trang chủ (giá Giờ vàng đã hết không đứng lại).
## Phạm vi
- cong_cu/thu_KHADMIN1.js
- cong_cu/thu_KHCT1.js
- cong_cu/thu_KHDOI2.js
- cong_cu/thu_KHDOTCO.js
- cong_cu/thu_KHGD1.js
- cong_cu/thu_KHHANG2.js
- cong_cu/thu_KHHD43.js
- cong_cu/thu_KHMENUHL2.js
- cong_cu/thu_KHNAP1.js
- cong_cu/thu_KHND2.js
- cong_cu/thu_KHND3c.js
- cong_cu/thu_KHNHANH1.js
- cong_cu/thu_KHTHE1.js
- cong_cu/thu_KHTHE2.js
- cong_cu/thu_KHTHE3.js
- cong_cu/thu_KHTONG1.js
- cong_cu/thu_KHUI3a.js
- cong_cu/thu_KHUI3b.js
- cong_cu/thu_KHUI3c.js
- cong_cu/thu_KHUI3d.js
- cong_cu/thu_KHUI4.js
- cong_cu/thu_KHUI5a.js
- cong_cu/thu_KHUUDAIGON.js
- src/App.jsx
- src/components/BangLoaiThe.jsx
- src/components/CheDoSua.jsx
- src/components/GvDem.jsx
- src/components/OGioVang.jsx
- src/components/TheHangLon.jsx
- src/dungMenu.js
- src/giaHang.js
- src/giaoDien/giaoDien.css
- src/giaoDien/man_rong.css
- src/giaoDien/tai_khoan.css
- src/giaoDien/the_hang.css
- src/giaoDien/uu_dai_gon.css
- src/heThong.js
- src/khungThe.js
- src/menuLoc.js
- src/noiDung/manNhom.js
- src/noiDung/nd/taiKhoan.js
- src/noiDung/nd/trangChu.js
- src/pages/HangThanhVien.jsx
- src/pages/TaiKhoan.jsx
- src/pages/TrangChu.jsx
- src/pages/UuDai.jsx
- thiet_ke/QUYET_DINH_APPKH.md
- viec/KH-THU-TONG-1/anh_mau/mon-tau-hu.jpg
- viec/KH-THU-TONG-1/anh_mau/mon-topping-tao-do.jpg
- viec/KH-THU-TONG-1/anh_mau/mon-tra-am.jpg
- viec/KH-THU-TONG-1/anh_mau/mon-tra-chen.jpg
- viec/KH-THU-TONG-1/anh_mau/mon-tra-khay.jpg
- viec/KH-THU-TONG-1/anh_mau/tao_anh_the.js
- viec/KH-THU-TONG-1/anh_mau/the-bac.jpg
- viec/KH-THU-TONG-1/anh_mau/the-kc.jpg
- viec/KH-THU-TONG-1/anh_mau/the-vang.jpg
- viec/KH-THU-TONG-1/pos_gia.js
- viec/KH-UUDAI-GON/bang_chung_do.txt
- viec/KH-UUDAI-GON/doi_chieu_demo.md
- viec/KH-UUDAI-GON/phieu.md
- viec/KH-UUDAI-GON/so_anh/cap_taikhoan_360.png
- viec/KH-UUDAI-GON/so_anh/cap_taikhoan_390.png
- viec/KH-UUDAI-GON/so_anh/cap_taikhoan_430.png
- viec/KH-UUDAI-GON/so_anh/cap_uudai_360.png
- viec/KH-UUDAI-GON/so_anh/cap_uudai_390.png
- viec/KH-UUDAI-GON/so_anh/cap_uudai_430.png
- viec/KH-UUDAI-GON/so_anh/cuoi_v8_dt_360_uudai_dau.png
- viec/KH-UUDAI-GON/so_anh/cuoi_v8_dt_390_che_do_sua_but_gio_vang.png
- viec/KH-UUDAI-GON/so_anh/cuoi_v8_dt_390_uudai_dau_gv_dang_chay.png
- viec/KH-UUDAI-GON/so_anh/cuoi_v8_dt_390_uudai_gv_chua_toi_tab_gv.png
- viec/KH-UUDAI-GON/so_anh/cuoi_v8_dt_430_uudai_dau.png
- viec/KH-UUDAI-GON/so_anh/cuoi_v8_mr_1280_uudai_ca_trang.png
- viec/KH-UUDAI-GON/so_anh/cuoi_v8_tb_820_uudai_dau.png
- viec/KH-UUDAI-GON/so_anh/truoc_dien_thoai_taikhoan_du.png
- viec/KH-UUDAI-GON/so_anh/truoc_dien_thoai_uudai_chua_dang_nhap_du.png
- viec/KH-UUDAI-GON/so_anh/truoc_dien_thoai_uudai_du.png
- viec/KH-UUDAI-GON/trang_thai.md
## Nghiệm thu
- A1 Tài khoản: thẻ tên gọn một hàng (≤ 90 px, không 3 ô nhanh) đầu màn, thẻ hạng lớn ngay sau (chip, "Còn N ngày", lời nhắc, "Gia hạn ngay ›", "Xem đặc quyền ›" khi POS có quyền lợi);
  chưa hạng → "Xem & mua thẻ ›"; dòng "Điểm, ví và voucher — Ví … · Điểm … · Voucher …" → Ưu đãi.
- B1 Ưu đãi đăng nhập: một dòng thẻ hội viên (ảnh trọn thẻ) + 3 thanh, tổng cao 3 thanh = cao thẻ; 360 px đủ chữ; "+" lệch tâm ≤ 0,5 px, gọn trong thanh.
- B2 Chạm thẻ → Tài khoản; thanh Điểm → Đổi quà (bật) / Lịch sử điểm (tắt); thanh Voucher → Ví voucher; thanh ví → Ví; "+" → bảng gói; nút QR → mã thành viên; không nút lồng nút.
- B3 Vãng lai: thẻ mời đăng nhập trên cùng, bảng loại thẻ + Đặc quyền dưới cùng; không số của khách; đăng xuất / 401 không còn dải khách trước.
- C1 Luôn 2 tab; tab Ưu đãi nhiều nhất = món giảm % lớn trước, giá từ hàm có sẵn; chạm thẻ món → Trang món. C2 Giờ vàng chưa tới: món mờ, không bấm, "Mở lúc 14:00", không số tiền;
  hết trong ngày → câu nhẹ "Hôm nay Giờ vàng đã kết thúc".
- C3 Lớp ảnh khối Giờ vàng: chỉ ảnh nhóm trà / topping / tàu phớ (nước ép, cà phê có ảnh vẫn không lấy), món Giờ vàng trước; ảnh /admin thắng theo thứ tự; /admin tắt → không lớp;
  phủ ≥ 55% bề ngang khối, món to ≥ 1,1 × cao; ảnh tròn mép tan mềm; tương phản "10:00 – 12:00", "giảm 30%", chữ nút ≥ 4,5:1 ở 360 / 390 / 430 / 820 / 1280; không che nút.
- C4 Thứ tự: thanh trên → dòng thẻ | thẻ mời → Giờ vàng → tab + lưới → chương trình / mã săn sale / nhập mã | ví voucher + lịch sử / bảng loại thẻ.
- D1 Trang chủ: chỉ Bán chạy nhất · Món mới; D3 Giờ vàng đang chạy → hai ô, không chạy → ô Trắc nghiệm cả hàng; D5 tới giờ, POS báo trễ → ô hiện ≤ 15 s;
  D6 đang ở Ưu đãi, Giờ vàng hết → thẻ món bỏ giá Giờ vàng trong một chu kỳ làm mới.
- F1 1280: khung 1100 px không khối trôi / trống; 820 gọn; không tràn ngang mọi cỡ.
- E1 Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: `ud.dai.kho`, `ud.moi.tieuDe`, `ud.tab.nhieu`, `ud.tab.gv`, `ud.tab.nhieu.trong`, `ud.tab.gv.het`, `ud.tab.gv.khong`,
  `ud.gv.moLuc`, `ud.gv.ptLuc`, `ud.gv.anh` (ảnh tải lên — "Khối Giờ vàng · ảnh minh hoạ 1/2/3 (… tự lấy món trà, topping, tàu phớ)"), `ud.bang.*`, `ud.the.dq`, `ud.the.dqGap`,
  `tk.uuDai`, `tk.uuDai.phu`; công tắc `hien.ud.dai`, `hien.ud.moi`, `hien.ud.gv.anh`, `hien.ud.tab.nhieu`, `hien.ud.tab.gv`, `hien.ud.bang`, `hien.home.tab.ban`, `hien.home.tab.moi`;
  phần POS khoá `ud.the.pos` / `ud.ct.pos` / `ud.ss.pos` / `ud.khach` / `tk.khach` / `ud.gv.so`. Bỏ `home.deal.so`, `home.seg.hot`, `home.seg.db`, `tk.hang`, `ud.dai.nap`. kiemDanhMuc sạch; K9 / K10 xanh.
- E2 Mục mới tới được ở /admin: Đi tới màn → Chữ của màn này (Ưu đãi: "Ưu đãi" + "Menu"; Tài khoản: "Tài khoản" + "Ưu đãi" + "Thẻ hội viên (khối thẻ dùng chung)"; Trang chủ: "Trang chủ"
  — manNhom.js) / Tìm chữ; bút ✎ `ud.gv.anh` hiện trên khối Giờ vàng ở Chế độ sửa, chạm → bảng sửa ảnh.
## Bài thử cũ sửa
- cong_cu/thu_KHCT1.js — ca Chromium: thẻ chương trình ở khối riêng dưới lưới Ưu đãi (trước: khối .ct-khoi đầu màn); phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
- cong_cu/thu_KHDOI2.js — ca Chromium: thanh Điểm ở dòng thẻ Ưu đãi (trước: ô Điểm khối Điểm / Ví); phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
- cong_cu/thu_KHGD1.js — ca Chromium C1 thẻ Vàng khắc chìm: đo ở Tài khoản (thẻ hạng lớn chuyển từ Ưu đãi); phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
- cong_cu/thu_KHNAP1.js — ca Chromium: nút "+" nạp gọn trong thanh Số dư ví (trước: nút "+ Nạp tiền" ở khối Ví); phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
- cong_cu/thu_KHND2.js — ca Chromium: Trang chủ một nhóm Bán chạy → tiêu đề khối, món đang giảm đọc ở lưới Ưu đãi (PA-A); phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
- cong_cu/thu_KHTHE3.js — ca Chromium B1: thẻ hạng lớn ở đầu Tài khoản; ca "chưa có thẻ" dùng khách đăng nhập chưa hạng; phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
- cong_cu/thu_KHTONG1.js — ca Chromium L1: Ưu đãi vãng lai = thẻ mời đăng nhập (không còn thẻ hạng); phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
- cong_cu/thu_KHUI3a.js — ca Chromium E2 / A3: ô Giờ vàng Trang chủ chỉ khi đang chạy (PA-A), hết khung thì tự ẩn; phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
- cong_cu/thu_KHUI3b.js — ca Chromium F2: bật Giờ vàng đang chạy để đo đủ hai nhãn .hb-k (PA-A ẩn ô khi không chạy); phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
## Bài thử cũ đổi theo luật mới (ĐỎ trên gốc — không xin miễn)
- thu_KHADMIN1: B3 danh sách có trường ảnh — nay có `ud.gv.anh` (14:51, ảnh khối Giờ vàng tải lên ở /admin, macDinh []): thử với một dòng chỉ có ảnh; thiếu mục danh sách ảnh → đỏ (gốc: chưa có mục).
- thu_KHHANG2: A2 / A1b / C1 đọc thẻ hạng ở src/components/TheHangLon.jsx (+ Tài khoản truyền moHang); Chromium: thẻ ở /taikhoan, "chưa có thẻ" = khách đăng nhập chưa hạng, vãng lai Ưu đãi không thẻ.
- thu_KHHD43: A3 "thẻ truyền id hạng" đọc TheHangLon.jsx; Chromium: ảnh thẻ hạng đo ở /taikhoan.
- thu_KHMENUHL2: S1 Trang chủ chỉ tab ban · moi (11:41); Chromium B1 / B2 / C1 / C5: món đang giảm đọc ở lưới Ưu đãi.
- thu_KHND3c: tệp dùng khoá thêm TheHangLon.jsx / BangLoaiThe.jsx; KHONG_GAN thêm công tắc mới (không phần tử); KH-THE-3 nguồn đọc TheHangLon.jsx; Chromium E1: khoá ud.the.* ở thẻ Tài khoản.
- thu_KHNHANH1: G1 (hangCoGiam, trangThaiTheUuDai) + KH-THE-3 nguồn đọc TheHangLon.jsx; Chromium G1: thẻ khách ở Tài khoản, vãng lai Ưu đãi không thẻ.
- thu_KHTHE1: E2 nút thẻ hạng (bọc hàm) đọc TheHangLon.jsx.
- thu_KHTHE2: KH-THE-3 nguồn đọc TheHangLon.jsx; Chromium D2 / E: thẻ hạng lớn ở đầu Tài khoản, ca chưa hạng = khách đăng nhập chưa hạng, vãng lai Ưu đãi không thẻ.
- thu_KHUI3c: B4 `.hb-tiles` hai cột khi đủ hai ô, `.hb-tiles.mot` khi chỉ còn ô Trắc nghiệm (PA-A — thay "luôn hai ô" KH-UI-3c); Chromium C1a / C1d / C1e / B3 theo luật mới.
- thu_KHUI3d: B2 UuDaiToi chỉ khi đăng nhập; thẻ hạng (gia_the / Không thời hạn / hạng tặng) đọc TheHangLon.jsx; KH-THE-3 nguồn; Chromium B2 / B4: dòng thẻ + 3 thanh, vãng lai không thẻ, cửa /ma-san-sale.
- thu_KHUI4: A3 màn rộng — khung 1100 px: hàng trên [thẻ + 3 thanh | Giờ vàng], lưới 4 cột, hai cột cân; Tài khoản hai cột.
- thu_KHUI5a: ô Trang chủ — `.hb-tiles` có lớp `mot` khi chỉ một ô, ô Giờ vàng theo `hienGv`.
- thu_KHDOTCO: C1 mục khoá `home.deal.so` đã bỏ cùng tab (home.uuDai.so còn, luật 22:10); Chromium M2 / M3 / G1: thứ tự "Ưu đãi nhiều nhất" đọc ở lưới Ưu đãi.
## Câu hỏi
- Q1 (gửi POS) Giá Giờ vàng TRƯỚC giờ: hợp đồng v54 chỉ gửi `uu_dai` khi Giờ vàng ĐANG chạy → món "sắp Giờ vàng" chỉ hiện "−X% lúc HH:MM", không số tiền (App không tự tính). Muốn hiện
  giá trước giờ thì POS cần gửi giá Giờ vàng dự kiến theo hạng (trường mới) — chat App KH soạn yêu cầu.
- Q2 (chủ quán / POS) Ảnh thẻ hạng: A — ảnh hạng ở POS phải là THẺ hoàn chỉnh (App hiện nguyên ảnh, thấy trọn thẻ) / B — POS thêm trường cho biết ảnh là thẻ hay nền. ĐANG LÀM A.
## Phát hiện
- POS cần biết: (1) `quyen_loi[]` của GET /hang nay hiện ở 2 chỗ mới — "Xem đặc quyền ›" dưới thẻ hạng lớn ở Tài khoản và "Đặc quyền ›" trong bảng các loại thẻ (khách chưa đăng nhập);
  (2) App gọi GET /gio-vang cả khi Giờ vàng CHƯA chạy (tab Giờ vàng luôn có, cần `bat_dau` / `phan_tram` / `mon[]` của lần kế trong ngày); (3) ảnh món nhóm trà (`tea`), `topping`,
  tàu phớ (tên nhóm có "tàu hũ" / "tàu phớ") nay dùng làm ảnh minh hoạ khối Giờ vàng — nhóm đổi mã / tên thì ảnh tự lấy đổi theo (chủ quán có thể tải ảnh riêng ở /admin).
- Menu kiểu Highlands vẫn có nhóm "Nhiều ưu đãi nhất" (cùng món với tab Ưu đãi nhiều nhất của Ưu đãi) — ngoài việc này; muốn bỏ trùng ở Menu thì mở việc riêng.
- 1280: thẻ "Chương trình đặc biệt" nằm ở cột trái của hai cột cân (≈ 500 px) — mô tả xuống 2 dòng, chen giữa biểu tượng và nhãn "Áp dụng tại quán" (khuôn .voucher của demo, không vỡ; ảnh cuoi_v8_mr_1280_uudai_ca_trang.png); chủ quán muốn thẻ cả bề ngang thì chỉnh ở việc sau.
- "Món được cộng nhiều điểm" (góp ý 11:21): POS CHƯA có dữ liệu điểm thưởng theo món (hợp đồng v55 không có trường) → chưa làm.
- OGioVang.jsx còn trạng thái mờ "Hiện chưa có" / "món cuối ngày" (Trang chủ PA-A không còn vẽ) — dọn cùng chữ `home.gv.chua`, `home.gv.cuoi` ở việc sau.
- `.voucher.vc-noi` (voucher.css) và lớp `.ct-khoi` (chuong_trinh.css) có thể không còn dùng — dọn ở việc sau (thu_KHSANSALE A4 CSS còn canh luật cũ).
- Banner Giờ vàng (`.rw-ban`, khuôn demo: khối bấm được chứa nút "Xem món Giờ vàng →") lồng nút trong phần tử role=button — có từ trước, ngoài việc này.
- 5 bài đỏ sẵn trên GỐC (Chromium, cùng lỗi trên gốc — không do việc này): xem trang_thai.md.
