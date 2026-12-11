# KH-MAY-CHUNG (+ KH-CHAN-TRANG-2 cùng nhánh) — trạng thái
- Chủ quán 11.12 09:00 chọn A. Chat App KH làm 09:40–10:30.
- Đổi code: `src/thongBaoDay.js` — cờ `kh_may_tung_bat` (ghi khi bật thành công trong App iPhone; không trong luuMay); `guiLaiKhiMo(w, daDongY)`: App iPhone máy từng bật + khách
  chưa từng chọn → POST apns `cho_phep false` (chuyển máy, KHÔNG nhớ id để vẫn mời bật); khách chưa đồng ý Chính sách → POS nhận false, máy giữ lựa chọn; `goKhiDeSau()` DELETE máy, giữ bat.
  `src/App.jsx`: effect gửi lại theo `chuaDongY`; "Để sau" gọi `goKhiDeSau()` trước `xoaToken()`. CLAUDE.md §8 thêm ngoại lệ khoá thứ hai.
- Thư: `trao_doi/YEU_CAU_APPKH_GUI_POS_11122026.md` (POS xác nhận chuyển máy với apns theo v38 + câu Chính sách 2.6; sửa 10:20 tách Đăng xuất / Để sau),
  `trao_doi/YEU_CAU_APPKH_GUI_IOS_11122026.md`.
- Kiểm (máy chat): không trình duyệt — KHMAYCHUNG 13/0 · KHCHANTRANG2 3/0 · KHADMIN2 30/0 · KHUI4 23/0 · KHTBWEB 54/0 · KHIOSWEB2 49/0 · KHTBIOS 49/0.
  Chromium — KHCHANTRANG2 19/0 · KHUI4 142/0 · KHPHAPLY1 13/0 · KHTBWEB 135/0 · KHIOSWEB2 337/0 · KHADMIN2 75/0. `KHONG_TRINH_DUYET=1 --day-du` 134/0, build xanh.
- Thử tay (cần 2 số điện thoại, App iPhone TestFlight sau lần gộp cuối 12.12):
  1. Số A đăng nhập, Tài khoản › bật thông báo. Đăng xuất.
  2. Số B đăng nhập cùng máy (không bật gì). Quầy bấm "Xong" một đơn App của số A → máy KHÔNG hiện tin. B vẫn thấy lời mời bật thông báo.
- Nghi ngờ của người soát (ghi lại, chấp nhận): máy bật bằng bản App cũ chưa có cờ (App iPhone chưa phát hành → không có máy thật); quyền thông báo đang tắt thì chưa chuyển được
  máy (iPhone cũng không hiện tin khi quyền tắt; lần mở sau quyền có thì chuyển); POST false rồi true khi vừa đồng ý — cách nhau một lượt `/toi/dong-y`.

## Soát độc lập vòng 1 (agent, 11.12 ~10:05) — KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- bang_chung_do.txt — dòng `SỐ CA` thiếu đường dẫn đầy đủ + bằng chứng KH-CHAN-TRANG-2 nằm ngoài `viec/<mã nhánh>/` → cổng A16 đỏ. → ĐÃ SỬA: gom về `viec/KH-MAY-CHUNG/bang_chung_do.txt`, tên `cong_cu/thu_X.js`.
- thongBaoDay.js — sau khi chuyển máy (POST false) App nhớ `id` → `nenMoi` coi là đã chọn → thẻ mời bật tắt oan cho khách mới / khách đăng nhập lại. → ĐÃ SỬA: chuyển máy không nhớ id; ca M2b / M2c.
- Thư POS — câu Chính sách 2.6 nói Đăng xuất "cho tới khi đăng nhập và đồng ý lại" sai với code (Đăng xuất xoá lựa chọn). → ĐÃ SỬA câu, gửi lại thư (Project + kho).
- KH-CHAN-TRANG-2 thiếu `doi_chieu_demo.md`, thao tác thử tay; thiếu `trang_thai.md`. → ĐÃ THÊM.
NGHI NGỜ: xem dòng "Nghi ngờ của người soát" ở trên; thu_KHUI4 A7 nới (vị trí cuộn thật > 0 thay vì đúng 120 — Menu lọc "Trà" ngắn hơn khi không còn chân trang).
NGHIỆM THU: 7/7 có bằng chứng.
BÀI HỌC: `SỐ CA cong_cu/thu_X.js` đường dẫn đầy đủ; nhánh nhiều việc gom bằng chứng về tệp của mã nhánh; thêm lần POST /thiet-bi mới phải rà mọi chỗ đọc `kh_thong_bao.id`;
chữ pháp lý đối chiếu từng đường thoát phiên với code.

## Soát độc lập vòng 2 (agent, 11.12 ~10:45) — ĐẠT
- Lỗi vòng 1 đã sửa 4/4; không lỗi mới. Cổng `KHONG_TRINH_DUYET=1 cong.js chay` ĐẠT.
- NGHI NGỜ (đã xử lý): đua giữa lời gửi lại lúc mở App và cú chạm Bật / Tắt → thêm `choGuiLai` (Bật / Tắt chờ lời đang chạy), ca M10 (đỏ trước khi sửa) + M11.
- NGHI NGỜ (có sẵn trên main, ghi lại, không làm trước khai trương): web không mời khách B bật (thẻ mời web chỉ khi quyền 'default'); Đăng xuất lúc mất mạng → DELETE hỏng,
  máy vẫn nhận tin tới khi có người đăng nhập; quyền thông báo tắt lúc đổi khách → chuyển máy ở lần mở App sau.
- Cổng sau bản sửa đua: xem dòng dưới.
- 11.12 ~11:00 sau bản sửa đua: `KHONG_TRINH_DUYET=1 cong.js chay . 30f036a HEAD viec/KH-MAY-CHUNG` → ✓ CỔNG CHẠY ĐẠT · thu_KHTBWEB Chromium 135/0 · `--day-du` (không trình duyệt) 134/0, build xanh. Gộp main.
