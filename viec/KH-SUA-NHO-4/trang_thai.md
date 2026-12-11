# KH-SUA-NHO-4 — trạng thái
- Máy làm việc của chat App KH, 11.12 tối, nhánh `viec/KH-SUA-NHO-4` từ main e8db606 (kho /home/claude/w-dkgd). Không push.
## Đã làm
1. Thanh toán — "Voucher chưa dùng được": voucher POS xét `dung_duoc: false` mà không `ly_do` → XÁM `vc-ly` (khoá `gio.vc.lyDo`) như Giỏ; chỉ mã POS không xét (POS cũ /
   chỉ `voucher_loi`) giữ đỏ `vc-loi` — đúng như Giỏ. Sửa ở `dsChuaDung` (src/voucherGio.js), ThanhToan.jsx không đổi. Không màu mới.
2. Cờ "menu có nhãn" đặt ở `dungMenu.js` (menu của cả App): bản lưu lúc mở App (trước lần vẽ đầu), mỗi lần /menu về (trước `datTt`), và theo bản đang hiện (đường lỗi mạng).
   Bỏ đặt cờ trong `dungNhuCauTuMenu`. `monTheoNhan` dùng `nhanMon` (bỏ nhãn thiếu tên).
   Thêm (chat App KH): kho nhu cầu (`khoNhuCauDs`) ghi cùng chỗ — `ghiKhoTuMenu(dl)` ghi cả hai kho (cùng nội dung → không báo); `dungNhuCauTuMenu` chỉ còn đọc (useMemo).
3. Hộp tin: `ngheTabKhac` (src/hopTin.js, nghe `storage`): `kh_tin_da_doc` → vẽ lại số; `kh_chu` đổi / mất, `kh_token` mất, kho xoá hết → `quenHopTin()`; token đổi cùng khách → giữ.
   Thêm đời kho `doiKho`: lời hỏi gửi trước khi quên về muộn → bỏ. 13 dòng mã.
4. thu_KHNHAC2: khai `charset=utf-8` cho `/trong` + `/ham.js` — Chromium 81 đạt · 0 hỏng (gốc: 72 · 4).
Không chữ mới cho khách (không khoá danh mục mới); K10 không đổi.
## Kiểm (máy làm việc)
- Chromium (NODE_PATH=$(npm root -g)), chỉ bài của việc + bài chạm tới: thu_KHSUANHO4 49/0 · thu_KHVOUCHER3 63/0 · thu_KHNHAC2 81/0 · thu_KHNHANMON 43/0 · thu_KHNHUCAU2 109/0 · thu_KHTHONGBAO 85/0.
- Không trình duyệt: thu_KHSUANHO4 22/0 · thu_KHVOUCHER3 21/0 · thu_KHNHAC2 38/0.
- Ảnh (so_anh/): thanh_toan_vc_xam_390 · tracnghiem_the_mon_390 / _360 (mở thẳng /tracnghiem, Trà Lục Bảo có nhãn + Tàu hũ Gừng không nhãn thẳng hàng, cả hai có chip nhu cầu theo POS) · hop_tin_tab_khac_390.
## Thử tay (chủ quán, điện thoại / máy tính)
1. Giỏ có voucher chưa đủ tối thiểu → Thanh toán: dòng dưới "Voucher chưa dùng được" chữ xám như ở Giỏ.
2. Đăng nhập, mở thẳng tuquyduong.com/tracnghiem → xem kết quả: các thẻ món dưới "Thức uống gợi ý tại quán" có tên / giá thẳng hàng (thẻ không nhãn chừa một dòng trống)
   và có chip nhu cầu (vd "Ngủ ngon") như ở Menu.
3. Máy tính: mở App ở hai tab; tab 1 đăng xuất → tab 2 chuông 🔔 biến mất ngay (không tải lại).
## Cổng
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 144 đạt · 0 hỏng.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . e8db606 HEAD viec/KH-SUA-NHO-4` (HEAD 566f3b4): ✓ CỔNG CHẠY ĐẠT (miễn A11: thu_KHNHAC2).
- `cong.js tinh` (cùng mốc): ĐẠT sau khi ghi dòng HEAD dưới.
- Chưa chạy: soát độc lập `/ra-soat` (chat App KH làm khi gộp).
HEAD ĐÃ KIỂM: 566f3b4

## Soát độc lập (chat App KH, 11.12 ~22:00) — ĐẠT, nghiệm thu 5/6
A4 chỉ đạt một phần: đăng xuất ở tab KHÁC thì tab này quên tin, nhưng khi tab này hiện lại App hỏi lại bằng token còn trong bộ nhớ trang (`src/api.js` `docToken`) → chuông của khách
cũ quay lại (không lộ sang khách khác). Gốc là token hai nguồn — sửa ở việc bảo mật KH-PHIEN-TAB (chủ quán duyệt 21:40). Thử tay số 3: làm ở tab đã đăng nhập.
Nghi ngờ ghi nhận (có từ trước, ngoài phạm vi): mã ở ô mã giảm mà POS trả trong `voucher_loi` rơi vào phần đuôi (nay xám); Giỏ đỏ khi `dung_duoc: true` mà có `voucher_loi`.
