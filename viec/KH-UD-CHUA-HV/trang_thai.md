# KH-UD-CHUA-HV — trạng thái
- Ưu đãi: khách đã đăng nhập, /toi THẬT đã về (không phải bản tóm tắt trên máy), quán có hạng bán được, không hạng còn hạn → thẻ mờ + "Chưa là hội viên" / "Xem & mua thẻ ›" (một dòng, dài thì "…"); chạm → /uudai/hang. QR giữ rõ.
  Có hạng: như cũ (chạm → Tài khoản). /toi lỗi: thẻ chung, không mờ.
- Tài khoản: hàng "Nhập mã hoá đơn" đầu mục Của tôi (hien.tk.nhapMa). Ưu đãi: khối nhập mã mặc định tắt (hien.ud.nhapMa false). Trang chủ / Ví không đổi.
- Khoá mới: ud.the.chuaHv, ud.the.chuaHv.p, hien.ud.the.mo (Ưu đãi); hien.tk.nhapMa (Nhập mã hoá đơn). manNhom taikhoan += 'Nhập mã hoá đơn'.
  Tới được ở /admin: Đi tới màn → Ưu đãi / Tài khoản → Chữ của màn này / Tìm chữ.
- Chromium: xem bang_chung_do.txt (KHNHAPMA2 B6 / KHUI3d B2 sửa phần trình duyệt — chạy thật ở máy, xanh).

## Soát độc lập vòng 1 (agent riêng, 18.12) — KHÔNG ĐẠT (tóm ý)
LỖI: (1) điều kiện mờ nhận cả bản tóm tắt trên máy (`tuMay`) → /toi lỗi hoặc khách vừa mua thẻ ở quầy mà /toi chậm vẫn hiện "Chưa là hội viên" (K5);
(2) thiếu dòng Cổng; (3) doi_chieu_demo thiếu lý do khác demo, grayscale(.6) không có trong demo.
NGHI: bản /admin cũ có hien.ud.nhapMa = true thì Ưu đãi vẫn hiện; 2 bút ✎ chồng 3 px (nhẹ, như ud.ct.pos cũ); quán không bán hạng nào vẫn mời "mua thẻ"; chú thích KHND3c dời sai dòng.
NGHIỆM THU 4/6.
## Sửa sau soát vòng 1
- (1) chuaHv thêm `!toi.dl.tuMay` + `hangBanDuoc(dsHang).length > 0`; ca C4b (mở lại có tóm tắt, /toi 500 → không mờ — đột biến bỏ tuMay: C4b + A1 đỏ), C3c (không hạng bán được → không mờ).
- Thêm ca C3b (tắt hien.ud.the.mo → thẻ thường, chạm → Tài khoản), C6b (bật hien.ud.nhapMa → Ưu đãi hiện lại). grayscale(.7) (có trong demo); chú thích KHND3c trả về chỗ cũ.
- Bản /admin ĐANG CHẠY trên tuquyduong.com (bản số 3, đọc kh_nd_ban qua Chrome 18.12): 3 khoá, không có hien.ud.nhapMa / hien.tk.nhapMa / hien.ud.the.mo → mặc định áp dụng.
- 2 bút ✎ chồng 3 px: giữ (vẫn chạm được từng bút, cùng mức ud.ct.pos đã có).
- Chromium KHUDCHUAHV 47/0; npm test 181/0.

## Soát độc lập vòng 2 (cùng agent, 18.12) — ĐẠT
- P3 / P4 / P4b / P5, chi_cap, vãng lai, 1280, Chế độ sửa đúng; đột biến bỏ tuMay (A1 + C4b đỏ), bỏ hangBanDuoc (A1 + C3c đỏ). NGHIỆM THU 5/6 + dòng Cổng dưới.
- Ghi lại (không chặn): bút ✎ chồng 3 px; lý do khác demo là chủ quán chốt trong chat (nên ghi sổ QUYET_DINH_APPKH khi có việc sổ).

## Cổng
- `node tu_chay/cong.js chay . 570e9c6 HEAD viec/KH-UD-CHUA-HV` (git clone riêng, npm ci, KHONG_TRINH_DUYET=1): CỔNG CHẠY ĐẠT (miễn A11 KHNHAPMA2, KHUI3d) · `--day-du` 184 đạt · 0 hỏng.
