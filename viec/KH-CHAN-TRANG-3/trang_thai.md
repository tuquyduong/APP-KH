# KH-CHAN-TRANG-3 — trạng thái
- Chủ quán 12.12 08:30 chọn chân trang kiểu "B mới" qua demo; 08:41 đổi phạm vi (điều phối chuyển): chân trang đầy đủ chỉ màn rộng, điện thoại gọn kiểu Highlands.
  Ghi ở `thiet_ke/QUYET_DINH_APPKH.md` mục 12.12.2026 (08:41 trên, 08:30 dưới). Phiếu: 2 commit "PHIEU:" (gốc + đổi phạm vi).
- Mốc thiết kế TRƯỚC: nhánh `thiet-ke/truoc-chan-trang-3-12122026` = main `5f20c57` (tạo ở máy làm việc, CHƯA đẩy — phiếu cấm push); ảnh trước ở
  `thiet_ke/anh/thiet-ke-truoc-chan-trang-3-12122026/truoc/`, ảnh sau ở `so_anh/`; một dòng ở `thiet_ke/PHIEN_BAN_THIET_KE.md`.

## Đã làm
- `src/components/PhapLy.jsx`: Hộ kinh doanh ghi theo Giấy chứng nhận (nhãn `ct.hkd.*`, MST chỉ khi khác số ĐKKD — so sau khi bỏ dấu cách / gạch; ngày / nơi cấp thiếu một
  → `ct.hkd.capNgay` / `ct.hkd.capNoi`; thiếu số ĐKKD → không ghi ngày / nơi cấp mồ côi); Liên hệ = `Ico` i-phone / i-mail / i-chat + giá trị (chữ `pl.lh.*` thành aria-label);
  `ChanTrang` giữ MỘT nhóm đang mở; hàng dưới chỉ `ct.banQuyen`; thêm dòng gọn `.ctw-gon` (`ct.gon.mo` → trang Về Tứ Quý Đường).
- `src/giaoDien/phap_ly.css`: kiểu B là luật gốc (số đo chép từ mẫu B3), `@media (max-width:1023.98px)` chỉ hiện `.ctw-gon`; bỏ 4 cột.
- `src/pages/TaiKhoan.jsx` + `src/giaoDien/tai_khoan.css` + `src/App.jsx` (`moTrang`): nhóm Hỗ trợ (Về Tứ Quý Đường · Hỗ trợ khách hàng khi `coLienHe` · Liên hệ <số> khi có số)
  và Chính sách (Điều kiện GD chung khi `BAT_DIEU_KIEN` · Chính sách bảo vệ dữ liệu cá nhân); bỏ dòng Hỗ trợ + "Về Tứ Quý Đường & chính sách" cũ.
- Danh mục: thêm `ct.hkd.diaChi`, `ct.hkd.dk`, `ct.hkd.mst`, `ct.hkd.cap`, `ct.hkd.capNgay`, `ct.hkd.capNoi`, `ct.hkd.chuHo`, `ct.gon.mo`, `tk.ho.t`, `tk.ho.ve`,
  `tk.ho.lienHe`, `tk.cs.t`, `tk.cs.dkgd`, `tk.cs.riengTu`; `tk.hoTro` đổi chữ "Hỗ trợ khách hàng"; GỠ `ct.dk`, `ct.mst` (hàng dưới không lặp), `pl.hkd.diaChi/dk/cap/mst/daiDien`
  (chỉ chân trang cũ dùng — trang Về Tứ Quý Đường dùng `ve.hkd.*`, không đổi), `tk.hoTro.phu`, `ve.phu` (dòng phụ của hai dòng cũ). `pl.hkd.t` giữ nguyên chữ (trang Về dùng).
- 09:20 (chủ quán, thêm): `src/duongDan.js` — `/taikhoan` bỏ `canDN` (trang con giữ); `src/pages/TaiKhoanVangLai.jsx` (MỚI) — Tài khoản rút gọn cho vãng lai: thẻ mời
  `TheMoi` (`tk.vl.*`, nút mở `/dangnhap?tiep=/taikhoan`) + `src/components/NhomHoTroChinhSach.jsx` (MỚI — hai nhóm tách khỏi TaiKhoan.jsx để dùng chung; phần đầu TaiKhoan.jsx
  KHÔNG đụng — máy KH-UUDAI-GON đang sửa); `src/App.jsx` — vẽ TaiKhoanVangLai khi chưa đăng nhập ở tab Tài khoản; `dangXuat` ở lại `/taikhoan` khi bấm từ Tài khoản, rời phiên
  ở màn khác (xoá tài khoản) vẫn về Trang chủ. 401 ở Tài khoản giờ ở lại màn rút gọn (trước: Trang chủ / Đăng nhập).
- Không thêm công tắc `hien.*` cho hai nhóm Tài khoản: chúng thay hai dòng cũ vốn không có công tắc và là lối tới Chính sách riêng tư / thông tin quán (luật) — chủ quán muốn
  ẩn được thì nói. Dòng gọn Trang chủ theo `hien.ct` như cả chân trang.

## Kiểm
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 150 đạt · 0 hỏng (K9, K10 xanh — số nợ chữ cứng không đổi 1721).
- Chromium, từng bài một, trên code cuối: thu_KHCHANTRANG3 123/0 · thu_KHCHANTRANG2 20/0 · thu_KHPHAPLY1 13/0 · thu_KHDKGD 115/0.
  Trước / trong lúc làm phần 09:20 (cùng code Tài khoản rút gọn trừ lần sửa bài): thu_KHSUATONG1 52/0 · KHSUATONG3 31/0 · KHADMIN1 181/0 · KHTONG1 58/0 · KHQUA1 186/0 ·
  KHND3c 81/0 · KHIOSWEB2 337/0 · KHUI5d 84/0 · KHMK1 210/0 (3 lần). Trước phần 09:20: KHUI4 143/0 · KHHD43 68/0.
- CHƯA chạy Chromium sau phần 09:20 (lượt chạy loạt bị chặn — điều phối giới hạn Chromium trên máy dùng chung): thu_KHUI4, KHHD43, KHNHANH1, KHPHIENTAB, KHGOOGLE1, KHTBWEB,
  KHIOSWEB1, KHGT1, KHLUU1, KHUI3a, KHUI3b, KHGD1, KHIOSWEB3, KHIOSWEB5, KHMUA1, KHMUA1b, KHTHONGBAO, KHCAI1, KHTHANHDUOI1, KHPWA1, KHLINK1, KHUI3d, KHXEM1 (các bài có
  ca đi qua Tài khoản / Đăng xuất). Phần thuần của mọi bài xanh. Chat App KH nên chạy các bài này trước khi gộp.
- So ảnh với mẫu chủ quán (cùng cỡ, cùng dữ liệu): lệch 0,04–0,07 % điểm (khử răng cưa chữ) — `doi_chieu_demo.md`.

## Soát vòng 1 (chat soát độc lập) + rebase lên main fdbc97f
- Soát: code đúng, không lộ dữ liệu; KHÔNG ĐẠT vì 3 bài Chromium cũ đỏ do việc này → sửa: thu_KHPHIENTAB (C1 / C1b / C6a chờ /taikhoan màn rút gọn, vẫn kiểm "không còn Linh,
  không gọi POS bằng token Linh"; C2 bấm thẻ mời), thu_KHGT1 (dang-xuat-roi-dang-ky-390 bấm thẻ mời), thu_KHTHONGBAO (B9 [390] / [1440] bấm thẻ mời). Ghi 3 bài ở phiếu
  "## Bài thử cũ sửa" (phần thuần không đổi — bản fdbc97f chạy trên code nhánh xanh: 21/0 · 20/0 · 47/0).
- Mức thấp: khoá thẻ mời Tài khoản đổi `tk.moi.*` → `tk.vl.t`, `tk.vl.p`, `tk.vl.nut`, `tk.vl.anh` (khỏi lẫn `tk.moi` = Mời bạn bè ở "Tìm chữ"; chưa phát hành); sửa chú thích cũ
  App.jsx (Đăng xuất / 401, dòng nạp ChanTrang), PhapLy.jsx dòng 2, nd/phapLy.js dòng 1 + tên mục `pl.hkd.t`; phiếu: Mục tiêu / nghiệm thu E khớp 08:41.
- Rebase lên main `fdbc97f` (origin = /home/claude/app-kh): không xung đột (QUYET_DINH_APPKH.md tự gộp — mục 12.12 trên cùng, mục 11.12 giữ đủ dòng của main kể cả 22:10).
- Sau rebase: `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` 153 đạt · 0 hỏng. Chromium từng bài: thu_KHPHIENTAB 55/0 · thu_KHGT1 120/0 ·
  thu_KHTHONGBAO 85/0 · thu_KHCHANTRANG3 123/0 · thu_KHMK1 210/0.

## Thử tay (điện thoại + máy tính, tuquyduong.com)
1. Điện thoại: mở Trang chủ, kéo xuống cuối → chỉ một dòng "© 2026 Hộ kinh doanh … · Thông tin quán ›"; chạm "Thông tin quán ›" → trang Về Tứ Quý Đường có đủ số ĐKKD, chủ hộ.
2. Điện thoại, đã đăng nhập: Tài khoản → kéo xuống → nhóm HỖ TRỢ (Về Tứ Quý Đường · Hỗ trợ khách hàng · Liên hệ <số>) và CHÍNH SÁCH; chạm từng dòng mở đúng trang.
3. Máy tính (≥ 1024 px): cuối Trang chủ → chân trang mận kiểu mẫu B; chạm "Liên hệ" → mở xuống nguyên chiều ngang; chạm "Chính sách" → Liên hệ tự đóng.
4. Chưa đăng nhập: bấm tab Tài khoản → thẻ "Đăng nhập / Đăng ký" + nhóm Hỗ trợ · Chính sách; đăng nhập xong về Tài khoản; bấm Đăng xuất → ở lại màn rút gọn.
- Cổng (head 81265b5, gốc main fdbc97f): `KHONG_TRINH_DUYET=1 node tu_chay/cong.js tinh` ✓ CỔNG TĨNH ĐẠT · `… chay` ✓ CỔNG CHẠY ĐẠT (miễn A11 đúng 3 bài thử cũ sửa).
HEAD ĐÃ KIỂM: c601fa7
