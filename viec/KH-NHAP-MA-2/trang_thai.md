# KH-NHAP-MA-2 — trạng thái
- Hợp đồng v61 (gồm Ghi chú v60) chép từng byte từ POS origin/main d37c83d.
- /nhapma nối POST /nhap-ma-bill; Ưu đãi → hàng mở /nhapma; nút "Nhận ưu đãi khách mới" + NhanMa.jsx gỡ; QR bill cũ ?ma= → /nhapma điền sẵn; tien_thua có tên dòng ví.
- api.js GIỮ nhanDiem / nhanMaBill (POS chưa gỡ hai cửa cũ — báo bằng file trước khi gỡ); App không còn gọi chúng từ màn nào.
- Nhánh chuẩn bị cũ `viec/KH-NHAP-MA-2` trên GitHub (commit f9db6ab, 17.12) xoá không được (403) — vô hại; nhánh này dựng lại từ main cho đúng thứ tự PHIEU.
- Ảnh: so_anh/ (nhapma_ok 360/390/430, nhapma_da_nhan_390, uudai_hang_nhap_ma_390, ghep_390). Màn /nhapma đã duyệt khung 16.12; khối mới dùng lớp có sẵn (.nmb-ok-so / .nmb-ok-p).

## Soát độc lập vòng 1 (agent riêng, 18.12) — KHÔNG ĐẠT (tóm ý)
LỖI: (1) 3 bài Chromium cũ đỏ trên nhánh (KHDONGY2 B3/B5, KHIOSWEB1 A5, KHQUA1 1.13) — bằng chứng ghi "tất cả xanh" sai (K1);
(2) ly_do_diem chỉ hiện khi điểm 0 — hợp đồng v61 dặn hiện dưới số điểm cả khi ×1; (3) 429 thiếu thu_lai_sau_giay → "60 giây" bịa (K3);
(4) 429 không đếm ngược / không khoá nút (hợp đồng v61); (5) canDangNhap còn nhánh uudai + mã → vãng lai có mã bị đẩy đăng nhập ở Ưu đãi (§10, K5);
(6) đột biến sống: tienThua Math.abs (chuỗi / âm thành tiền), tienThua >= 0.
NGHI: hệ số lẻ 1,5 bị ẩn; maSan không cập nhật khi đang ở /nhapma; manNhom uudai thiếu nhóm Nhập mã; Ưu đãi không có công tắc hien.*; thiếu ca CHUA_DONG_Y cho cửa mới.
NGHIỆM THU 6/8 (thiếu MT2, MT4). Thiếu doi_chieu_demo.md, dòng Cổng.
## Sửa sau soát vòng 1
- (1) KHDONGY2 B3/B5 viết lại cho /nhapma + /nhap-ma-bill (403 CHUA_DONG_Y → đồng ý → gửi lại; POS giả thêm /nhap-ma-bill vào CUA_DONG_Y), B4 → "Ưu đãi không còn nút khách mới";
  KHIOSWEB1 A5 + KHQUA1 1.13 → /nhapma (## Bài thử cũ sửa — chỉ phần Chromium). Đã chạy Chromium: xem bang_chung_do.txt.
- (2) `{kq.diem && kq.lyDo && …}` dưới số điểm; ca B2b Chromium. (3)(4) 429: datChoDen + conGiay đếm ngược, nút + gui() khoá; thiếu trường → lời POS; ca B3 / B3b.
- (5) canDangNhap bỏ nhánh uudai + mã (KHUI3d B3 theo luật mới). (6) A2 thêm tiền thừa chuỗi / âm / lẻ / true → 0; B2b tiền thừa 0 → không dòng.
- NGHI đã xử: hệ số lẻ hiện "×1,5"; useEffect maSan; manNhom uudai + 'Nhập mã hoá đơn'; công tắc hien.ud.nhapMa (trong UuDaiNhapMa). doi_chieu_demo.md thêm.
- Còn để thử tay: Zalo / App iPhone mở link ?ma= cũ; đếm ngược thật khi POS trả 429.

## Soát độc lập vòng 2 (cùng agent, 18.12) — ĐẠT
- 6 lỗi vòng 1 sửa thật (đếm ngược thử 3 giây: hết thì mở nút; Enter khi đang đếm không gửi; vãng lai còn mã vào /uudai ở lại). Chromium 12 bài xanh (KHNHAPMA2 48/0…), npm test 179/0, cổng ĐẠT.
- NGHIỆM THU 8/8.
- Ghi lại làm sau (không chặn): 429 rất dài (≤ 3600 giây) nên hiện phút; thẻ "đã nhận rồi" vẫn hiện "+điểm / +tiền thừa" của lần trước; miễn "Bài thử cũ sửa" KHIOSWEB1 / KHQUA1
  hợp lệ theo cổng nhưng trái chữ MAU_PHIEU (chỉ đổi phần Chromium); gỡ nhanDiem / nhanMaBill khỏi api.js khi POS báo gỡ hai cửa cũ.

## Cổng
- `node tu_chay/cong.js chay . 8a496f3 HEAD viec/KH-NHAP-MA-2` (git clone riêng, npm ci, KHONG_TRINH_DUYET=1): CỔNG CHẠY ĐẠT (miễn A11 KHIOSWEB1, KHQUA1).
HEAD ĐÃ KIỂM: b2466bdd40f527a0879d88a6ed8c2ed98ea7f191
