# KH-DON-4 — gom lỗi nhỏ / việc tồn đọng đã ghi "Phát hiện" (KH-UUDAI-GON, KH-HD56, KH-GV-ANH-MON) trước thử tổng CN 13.12 08:00

## Mục tiêu
Sửa các lỗi nhỏ và dọn phần tồn đọng mà các việc chủ quán đã duyệt ghi ở "Phát hiện" — KHÔNG thêm tính năng, KHÔNG đổi giao diện chủ quán đã chốt.
Khai trương T2 14.12: mọi sửa phải an toàn, có bài thử đỏ trước / xanh sau. Song song có máy viec/KH-THU-TONG-2b sửa các ca trình duyệt ghi cứng trạng thái
chính sách tắt — việc này KHÔNG đụng phần đó (số bản chính sách, ô Email / Giới tính, ô đồng ý).

## Nghiệm thu
- A (bài trình duyệt đỏ sẵn trên main cec6887): tìm nguyên nhân từng bài; lỗi App → sửa src/; bài lỗi thời → sửa bài (mục "Bài thử cũ sửa"):
  thu_KHDOI2 ca "hai tab: tab khác đăng nhập khách khác"; thu_KHTHANHDUOI1 A3 (đệm đáy màn 1280); thu_KHIOSWEB5 A1 (thongbao); thu_KHMENUHL B4 / B8b.
  Bổ sung (điều phối 12.12 tối): thu_KHNHANH2 A1 (bấm tab Menu quá 5 phút: 0 lượt /menu); thu_KHNHANMON B3 (tab nhãn Trang chủ); thu_KHSUATONG1 ca LM "ở Ưu đãi vẫn hỏi /menu".
  thu_KHUI3d (B4 nay xanh), thu_KHSINH1, thu_KHUI4 do máy viec/KH-THU-TONG-2b lo — KHÔNG sửa. Bài nào xanh khi chạy lại (máy bận) thì ghi rõ, không sửa.
- B1 Ưu đãi (đã đăng nhập): /toi chưa về → KHÔNG vẽ thẻ "Thẻ hội viên" chung rồi đổi sang thẻ hạng (chớp); giữ chỗ thẻ trống cùng khổ, như TheHangToi.
  /toi lỗi → thẻ chung như cũ; /toi về → thẻ như cũ.
- B2 tab Giờ vàng: có Giờ vàng (đang / sắp chạy) mà không món nào ghép được trên menu App → câu đúng nghĩa (mục danh mục MỚI `ud.tab.gv.khongMon`
  "Hiện chưa có món Giờ vàng", sửa được ở /admin, có data-nd); quán không bật → "Hôm nay chưa có Giờ vàng" như cũ; đã qua → "đã kết thúc" như cũ.
- B3 dọn: chú thích cũ OGioVang.jsx và đầu UuDai.jsx; nhánh ô MỜ "Hiện chưa có" / "món cuối ngày" của OGioVang (Trang chủ PA-A không còn vẽ — chủ quán 12.12 09:36–09:45)
  + hai mục danh mục không còn chỗ dùng (`home.gv.chua`, `home.gv.cuoi`) + luật CSS ô mờ không bấm được; CSS `.vc-noi`, `.ct-khoi` grep còn dùng → GIỮ.
- B4 "Chữ của màn này" (/admin): màn có thẻ món MonO (uudai, menu, trangchu) liệt kê nhóm "Trang món" (lớp phủ video: video.datMon, video.gia); trangchu thêm "Menu" (menu.mon, video.theMon).
- C1 giá ưu đãi: POS gửi dòng `uu_dai.hang[]` của hạng khách (kể cả pt 0) → đó là giá của khách: pt 0 = khách không được giảm → không nhãn −%, giá một ly = số POS
  gửi cho hạng; KHÔNG rơi về giá vãng lai. Dòng sai dạng → như cũ (dùng uu_dai chung). Cỡ ly (v56 `co[].uu_dai`) cùng luật.
- C2 trang Kiểm khớp (/kiemkhop) liệt kê trường v54–v56 đã có trong hợp đồng: /menu `data[].dot`, `data[].gia_dot`, `data[].uu_dai`, `data[].co`; /don/:ma `don.mon[].co`.
  (`co[].uu_dai` không ghi được thành đường trường: `co` null ở món một cỡ → kiemTruong báo thiếu oan.)
- D1 khối Giờ vàng: ảnh lỗi chỉ nhớ cho đúng đường ảnh — đổi ảnh (kể cả đổi về ảnh từng lỗi) / khối dựng lại thì thử tải lại.
- D2 nén ảnh ở /admin (nenAnh): trình duyệt không xuất WebP + ảnh có vùng trong suốt → dò trong suốt MỘT lần mỗi cỡ; PNG không có mức nén → còn lớn thì thu cỡ ngay. PNG / JPEG như cũ.
- E Menu kiểu Highlands: nhóm "Nhiều ưu đãi nhất" — xác nhận có trùng tên / trùng nhóm không; trùng thì sửa, không thì ghi Phát hiện.
- Mọi chữ mới qua danh mục /admin (K10 không tăng), K9 sạch. Mục mới tới được ở /admin: Đi tới màn Ưu đãi → Chữ của màn này (nhóm "Ưu đãi") / Tìm chữ "món Giờ vàng".
- Luồng hợp lệ không đổi (K5): khách có hạng pt > 0, vãng lai, POS cũ không uu_dai, Giờ vàng có món, thẻ hạng khi /toi đã về.

## Phạm vi
- viec/KH-DON-4/phieu.md
- viec/KH-DON-4/bang_chung_do.txt
- viec/KH-DON-4/trang_thai.md
- src/pages/UuDai.jsx
- src/components/OGioVang.jsx
- src/components/CheDoSuaBang.jsx
- src/giaHang.js
- src/kiemKhop/canTuPos.js
- src/noiDung/manNhom.js
- src/noiDung/nd/taiKhoan.js
- src/noiDung/nd/trangChu.js
- src/giaoDien/giaoDien.css
- src/giaoDien/uu_dai_gon.css
- cong_cu/thu_KHDON4.js
- cong_cu/thu_KHDOI2.js
- cong_cu/thu_KHTHANHDUOI1.js
- cong_cu/thu_KHIOSWEB5.js
- cong_cu/thu_KHMENUHL.js
- cong_cu/thu_KHUI3c.js
- cong_cu/thu_KHUUDAIGON.js
- cong_cu/thu_KHGVANHMON.js
- cong_cu/thu_KHNHANH2.js
- cong_cu/thu_KHNHANMON.js
- cong_cu/thu_KHSUATONG1.js

## Bài thử cũ sửa
- cong_cu/thu_KHDOI2.js — ca Chromium "hai tab": từ KH-PHIEN-TAB tab cũ tự nạp lại khi tab khác đổi khách (hộp đổi đóng) → canh luật đó; chốt chặn trong luồng đổi thử bằng đổi khách cùng tab (lỡ sự kiện storage). Chỉ ca Chromium.
- cong_cu/thu_KHTHANHDUOI1.js — A3 Chromium đo đệm đáy ở Trang chủ, nơi từ KH-CHAN-TRANG-2/3 có chân trang web (phap_ly.css 28 px) → đo 64 px ở Menu (không chân trang), 28 px ở Trang chủ. Chỉ ca Chromium.
- cong_cu/thu_KHIOSWEB5.js — A1 danh sách quét thiếu trang /thongbao (KH-THONG-BAO thêm sau bài) → thêm thongbao (đã / chưa đăng nhập) + tin mẫu dài ở POS giả. Chỉ ca Chromium.
- cong_cu/thu_KHMENUHL.js — B4 / B8b Chromium: từ KH-DOT-CO nhóm "Nhiều ưu đãi nhất" chỉ có món khi POS gửi `uu_dai` (v54) → POS giả bật dotCo ở hai ca đó. Chỉ ca Chromium.
- cong_cu/thu_KHNHANH2.js — A1 Chromium chờ 6 phút ở Trang chủ, nơi từ KH-UUDAI-GON menu tự hỏi lại mỗi phút (TRANG_LAM_MOI) → menu không cũ, bấm Menu 0 lượt; chờ ở Tài khoản (không món). Chỉ ca Chromium.
- cong_cu/thu_KHNHANMON.js — B3 Chromium: chủ quán 12.12 11:41 Trang chủ CHỈ 2 tab Bán chạy nhất · Món mới (Hot / Đặc biệt còn ở Menu Highlands, B5). Chỉ ca Chromium.
- cong_cu/thu_KHSUATONG1.js — ca LM Chromium: từ KH-UUDAI-GON Ưu đãi / Trang chủ tự làm mới menu (lưới món giá ưu đãi) → canh Ưu đãi CÓ hỏi lại, Tài khoản KHÔNG. Chỉ ca Chromium.

## Bài cũ đổi theo luật mới
KHÔNG miễn — bản sửa đỏ trên gốc, là bài đỏ hợp lệ, có SỐ CA trong bang_chung_do.txt: thu_KHUI3c (B1 ô mờ Giờ vàng → luật PA-A), thu_KHUUDAIGON (C2 thêm câu
`ud.tab.gv.khongMon`), thu_KHGVANHMON (A1 nenAnh dò trong suốt một lần mỗi cỡ).

## Ngân sách
~60 dòng src + ~200 dòng thử.
**Phương án đơn giản nhất đã xét:** sửa tại chỗ từng lỗi, dùng lại khuôn có sẵn (TheHangToi "chưa về thì chưa vẽ", hàm uuDaiChoKhach một chỗ, danh mục nd); không thêm thư viện, không đổi bố cục.

## Đổi cấu trúc DB
không

## Câu hỏi
(không)

## Phát hiện
- Menu kiểu Highlands, nhóm "Nhiều ưu đãi nhất": KHÔNG trùng tên / trùng nhóm trong nút chọn (Chromium + POS giả có đợt / Giờ vàng: mỗi nhóm một lần; xepNhomHL bỏ dòng trùng).
  "Trùng" còn lại là trùng NỘI DUNG với tab "Ưu đãi nhiều nhất" ở màn Ưu đãi (cùng hàm dungUuDai, theo thiết kế) — bỏ nhóm ở Menu là đổi giao diện → chủ quán quyết (tắt được ngay ở /admin: bỏ dòng "Nhiều ưu đãi nhất" ở menu.hl.thuTu).
- Ô giữ chỗ thẻ (/toi chưa về) là ô trống cùng khổ thẻ, không màu — không có trong demo vì demo không có trạng thái tải; không so ảnh riêng (không đổi bố cục khi dữ liệu đã về).
