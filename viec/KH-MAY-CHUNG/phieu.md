# KH-MAY-CHUNG — Máy iPhone dùng chung: khách khác đăng nhập thì máy chuyển sang khách đó ở trạng thái TẮT
<!-- Chủ quán 11.12 09:00 chọn A (câu hỏi 1 KH-TB-IOS; sổ QUYET_DINH_APPKH 11.12). Việc thường [Th] (không tiền), chat App KH làm. -->
## Mục tiêu
Hai người dùng chung một iPhone: khách A bật thông báo, bị thoát phiên (hết 30 ngày / "Để sau" ở màn Đồng ý), khách B đăng nhập → máy KHÔNG còn nhận tin đơn của A.
## Phạm vi
src/thongBaoDay.js (cờ `kh_may_tung_bat`, `guiLaiKhiMo(w, daDongY)`, `goKhiDeSau`), src/App.jsx (gọi theo đồng ý Chính sách; "Để sau" gỡ máy), CLAUDE.md §8 (ngoại lệ khoá thứ hai).
Bài: thu_KHMAYCHUNG (mới), thu_KHTBWEB A3 / K5, thu_KHIOSWEB2 C5 (luật "Để sau" mới). POS: không việc mới (hợp đồng v38 đã chuyển máy theo token) — nhờ xác nhận với `apns`;
một câu Chính sách bản 3 mục 2.6 (POS soạn) — thư `trao_doi/YEU_CAU_APPKH_GUI_POS_11122026.md`.
## Nghiệm thu
- A1 bật thành công trong App iPhone → cờ "1" (không số / mã); cờ sống qua Đăng xuất / đổi khách, không vào tệp chuyển dữ liệu.
- A2 khách khác đăng nhập trên máy từng bật → 1 POST apns `cho_phep false`, không hỏi quyền. Máy chưa từng bật → 0 lời gọi.
- A3 khách chưa đồng ý Chính sách → POS nhận false, máy giữ lựa chọn; đồng ý xong → true (iPhone + web).
- A4 "Để sau" → DELETE máy trước khi bỏ token, giữ lựa chọn; chính khách đó đồng ý lại → đăng ký lại không phải bật.
