# KH-DON-4 — trạng thái
- Nhánh viec/KH-DON-4 từ main cec6887, rebase lên fbb943f (gộp KH-THU-TONG-2b — chỉ bài Chromium, src/ không đổi) lúc 20:45. Máy w-dkgd. Không push, không gộp.
- `KHONG_TRINH_DUYET=1 npm test` trên nhánh: 157 đạt · 0 hỏng. `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 160 đạt · 0 hỏng (K9 màu / phông chỉ từ demo, K10 chữ cứng không tăng).
- thu_KHDON4 (mới): gốc 16/22 → nhánh 38/0. Bài cũ đổi theo luật mới: KHUI3c gốc 9/3 → 12/0 · KHUUDAIGON gốc 36/1 → 37/0 · KHGVANHMON gốc 13/1 → 14/0.

## Từng mục
1. Bài trình duyệt đỏ sẵn trên main — đều là BÀI THỬ lỗi thời, App không lỗi:
   - thu_KHDOI2 "hai tab": từ KH-PHIEN-TAB tab cũ tự nạp lại khi tab khác đổi khách → hộp đổi đóng, bài chờ nút trong hộp (hết giờ). Sửa ca: canh tab cũ nạp lại + không POST bằng phiên B; chốt chặn trong luồng đổi thử bằng đổi khách cùng tab (lỡ sự kiện storage) → hộp báo, không POST.
   - thu_KHTHANHDUOI1 A3: đo đệm đáy ở Trang chủ, nơi có chân trang web (phap_ly.css 28 px, KH-CHAN-TRANG-2/3) → đo 64 px ở Menu, 28 px ở Trang chủ.
   - thu_KHIOSWEB5 A1: danh sách quét thiếu /thongbao (thêm sau bài) → thêm thongbao đã / chưa đăng nhập + tin mẫu dài. (Lần chạy đầu 60 ca hết giờ 5 s vì máy bận — máy khác chạy KHUI4 cùng lúc; chạy lại lúc rảnh: 373/0.)
   - thu_KHMENUHL B4 / B8b: từ KH-DOT-CO nhóm "Nhiều ưu đãi nhất" chỉ có món khi POS gửi `uu_dai` → POS giả bật dotCo ở hai ca.
   - thu_KHUI3d B4: XANH trên gốc lẫn nhánh ở máy này — không sửa; điều phối báo bỏ khỏi danh sách (máy KH-THU-TONG-2b lo KHUI3d A3, KHSINH1, KHUI4 — không đụng).
   - Bổ sung (điều phối): thu_KHNHANH2 A1 — bài chờ 6 phút ở Trang chủ, nơi từ KH-UUDAI-GON menu tự hỏi lại mỗi phút (TRANG_LAM_MOI có 'trangchu', chủ ý) → menu không cũ, bấm Menu 0 lượt /menu: chờ ở Tài khoản.
     thu_KHNHANMON B3 — chủ quán 12.12 11:41 Trang chủ CHỈ 2 tab Bán chạy nhất · Món mới: canh đúng 2 tab (Hot / Đặc biệt vẫn canh ở Menu Highlands B5).
     thu_KHSUATONG1 LM — Ưu đãi nay CÓ tự hỏi /menu (KH-UUDAI-GON, chủ ý): canh Ưu đãi hỏi lại, Tài khoản không. Cả ba: bài lỗi thời, App không lỗi.
2. (a) Ưu đãi: /toi chưa về → ô giữ chỗ thẻ trống cùng khổ (.ud-the-cho, không màu), không vẽ thẻ "Thẻ hội viên" chung rồi đổi (hết chớp); /toi lỗi → thẻ chung như cũ.
   (b) tab Giờ vàng có Giờ vàng mà không món ghép được → mục MỚI `ud.tab.gv.khongMon` "Hiện chưa có món Giờ vàng" (sửa được ở /admin, data-nd).
   (c) dọn nhánh ô mờ OGioVang + hai mục danh mục home.gv.chua / home.gv.cuoi (không còn chỗ dùng) + luật CSS ô mờ không bấm được; chú thích OGioVang / đầu UuDai.jsx theo bố cục hiện tại.
       `.vc-noi` (thẻ mã săn sale nổi khi mở từ tin) và `.ct-khoi` (khối Chương trình đặc biệt) CÒN dùng — giữ.
   (d) manNhom.js: uudai / menu / trangchu thêm nhóm "Trang món" (lớp phủ video MonO); trangchu thêm "Menu" (menu.mon, video.theMon của thẻ món).
3. giaHang.js: dòng `uu_dai.hang[]` của hạng khách hợp lệ (kể cả pt 0) là giá của khách — pt 0 → không nhãn −%, giá một ly = số POS gửi cho hạng (món + cỡ v56); trước đây rơi về giá vãng lai (thấp hơn giá khách trả).
   canTuPos.js: /kiemkhop liệt kê data[].dot, gia_dot, uu_dai, co (GET /menu) + don.mon[].co (GET /don/:ma) — đều có trong hợp đồng nên không `moi` (bài KHMUA1b A2). `co[].uu_dai` không ghi được thành đường trường (co null ở món một cỡ).
4. HinhGv: đường ảnh đổi (kể cả đổi về ảnh từng lỗi) → quên lỗi, thử lại; khối dựng lại tự thử lại. nenAnh: dò trong suốt một lần mỗi cỡ; PNG còn lớn thì thu cỡ ngay (canvas giả: trước 7 lần đọc ảnh / 3 lần vẽ cùng cỡ 1080 → nay mỗi cỡ một lần).
5. Menu "Nhiều ưu đãi nhất": KHÔNG thấy trùng tên / trùng nhóm (Chromium + POS giả có đợt / Giờ vàng — danh sách nhóm mỗi tên một lần) → không sửa; ghi Phát hiện (trùng nội dung với tab Ưu đãi là theo thiết kế).

## Chromium (NODE_PATH=$(npm root -g), từng bài một, máy 2 nhân) trên nhánh
KHDOI2 101/0 · KHTHANHDUOI1 52/0 · KHNHANH2 72/0 · KHNHANMON 43/0 · KHSUATONG1 53/0 · KHIOSWEB5 373/0 (lần 2) · KHMENUHL 44/0 · KHUI3c 52/0 · KHUUDAIGON 161/0 · KHGVANHMON 71/0 · KHKHOP1 90/0 · KHADMIN2 75/0 · KHUI3a 86/0 · KHUI3d 178/0 (sau rebase fbb943f). `KHONG_TRINH_DUYET=1 npm test` sau rebase: 157/0.
Gốc (bản gốc của bài trên nhánh trước khi sửa bài): KHNHANH2 71/1 · KHNHANMON 41/2 · KHSUATONG1 51/1. Gốc cec6887: KHDOI2 97/1 · KHTHANHDUOI1 51/1 · KHIOSWEB5 358/3 · KHMENUHL 42/2 · KHUI3d 172/6 (A3).

## Thử tay (chủ quán, điện thoại)
1. Đăng nhập, mở tab Ưu đãi lúc mạng chậm: chỗ thẻ để trống rồi hiện thẳng thẻ hạng — không thấy thẻ "Thẻ hội viên" chớp qua.
2. /admin › Chế độ sửa › Đi tới màn Ưu đãi › Chữ của màn này: có "Hiện chưa có món Giờ vàng"; ở Menu / Trang chủ có nhóm "Trang món" (nút "Đặt món này" của video).
- Cổng chạy lần cuối: clone mới /tmp/cong_don4c (npm ci thật), `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . fbb943f HEAD viec/KH-DON-4` trên 7f27ba4: ✓ CỔNG CHẠY ĐẠT (7 bài cũ sửa miễn A11; KHDON4 / KHUI3c / KHUUDAIGON / KHGVANHMON đỏ hợp lệ trên gốc, SỐ CA khớp).
HEAD ĐÃ KIỂM: 0b6fd3a
- Soát độc lập vòng 1: src/ ĐẠT; thu_KHDOI2 ca 'lỡ sự kiện storage' chạy đua (tab 2 còn ghi kho chung) → sửa: tab 2 về about:blank trước, chờ hộp báo bằng doi(); Chromium 101/0 hai lần liền.
- Cổng chạy lại sau sửa soát vòng 1: /tmp/cong_d4 base fbb943f head 0b6fd3a ✓ CỔNG CHẠY ĐẠT.
