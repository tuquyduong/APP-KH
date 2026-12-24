# KH-HD64 — trạng thái
- Hợp đồng v64 chép từng byte từ POS origin/main 2be4389. v62 (mức Giờ vàng riêng + giá báo trước), v63 (Quán tặng), v64 (×N điểm, Dự kiến nhận điểm) — xem phiếu.
- Sửa kèm: nhãn "Đã bán hết" trên thẻ món bị lệch (CSS) — nay phủ cả ảnh.
- Demo ảnh gửi chủ quán 20.12 (trang "Duyệt mẫu Giờ vàng trước giờ và điểm theo món") — CHỜ DUYỆT trước khi gộp.
- Chromium vòng 1: rà 114 bài đụng Menu / Ưu đãi / Trang chủ / Trang món / Giỏ. Đỏ chỉ là đỏ SẴN trên main (bàn giao 20.12 mục 4): KHCT1 K5/B2, KHIOSWEB5 A1 (nhapma), KHNHANH1 nhan-ma-an-hien, KHVC2 nhan-ma, KHUI4 A3 [1024/1440 /uudai].
  KHNAP2 / KHMUA1b / KHIOSWEB5 có ca hết giờ khi máy chạy song song cổng — chạy lại riêng: xanh (trừ đỏ sẵn).
- Cổng vòng 1 (`KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 131ffd3c HEAD viec/KH-HD64`): CỔNG CHẠY ĐẠT.

## Soát vòng 1 (agent độc lập) — KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- src/pages/Menu.jsx:193 — đầu nhóm Giờ vàng ở Menu vẫn "giảm {phanTram}%" (nay là % cao nhất) — K4
- src/pages/Menu.jsx:119 (+:99) — lọc nhóm Giờ vàng dùng maGv.has, chưa qua gvCuaMon → lệch với tab Ưu đãi — K4/K5
- src/pages/UuDai.jsx:117 — ud.gv.giamDen vẽ bằng ndPhan, không data-nd (nằm trong khối 🔒 ud.gv.so) — §11
- cong_cu/thu_KHHD64.js:55, :62 — C2 (gvCuaMon) và C4 (lấy lại /menu khi Giờ vàng chạy) chỉ so chuỗi mã; đột biến vẫn xanh; gvCuaMon trong .jsx không import được — K3
- src/pages/TrangMon.jsx:103 + GiaMon.jsx:60-62 — cỡ đang chọn POS báo trước null mà vẫn hiện ": giảm X%." của cỡ Thường — K5/K3
NGHI NGỜ: dòng điểm dự kiến khi trả bằng quà chào mừng (POS tính khi KHÔNG dùng quà); gvSap bỏ ngày của bat_dau (menu cũ hôm trước); chữ "tới" 7px khi chữ máy to; câu "vẫn tính giá thường" với món đang có đợt.
K1: mô tả ud.gv.ptLuc cũ; tên ca KHKHOP2 B2 "5 trường"; trang_thai "(đang chạy)".
ĐƠN GIẢN: gvCuaMon chuyển sang .js; soMonGv giữa hai import; quangCao không dùng khoaGiam; LOAI_DIEM_CHU_APP một phần tử; heSoDiem tính 2 lần; CSS lặp; sửa "Đã bán hết" ở menu_deu.css.
NGHIỆM THU: 1/3 (demo chưa duyệt; thử tay sau gộp).
CHƯA SOÁT ĐƯỢC: so ảnh demo; màn rộng; trình duyệt Zalo; dữ liệu thật món nhiều cỡ có cỡ null.
BÀI HỌC: hàm quyết định hiển thị phải ở .js để bài thử import; trường đổi nghĩa → grep MỌI chỗ đọc; ndPhan không gắn data-nd.

## Sửa sau soát vòng 1
- Menu: đầu nhóm Giờ vàng dùng khoá mới `menu.gv.khungDen` khi khác % (khoaGiam); lọc nhóm Giờ vàng qua gvCuaMon (H2c Chromium).
- `gvCuaMon`, `khongGvSap`, `gvSapHien` chuyển vào src/giaHang.js (hàm thuần, bài thử import — C2); một hàm cho Menu, thẻ món, Trang món, Ưu đãi.
- `gvSapHien`: chỉ hiện giá báo trước khi pha 'truoc' và giờ mở khớp /gio-vang (menu cũ hôm trước không hiện giờ cũ).
- Ưu đãi: `ud.gv.giam` / `ud.gv.giamDen` bọc span có data-nd riêng (H5 kiểm thuộc tính).
- Trang món: cỡ đang chọn POS báo trước null → không câu Giờ vàng (H6b Chromium với món 2 cỡ).
- Giỏ / Thanh toán: đang trả một phần bằng quà chào mừng → ẩn "Dự kiến nhận N điểm" (E2).
- Bài thử theo hành vi: H11 — Giờ vàng tới giờ, POS chuyển "đang chạy" → App gọi lại /menu, thẻ hiện giá thật. Đột biến: tắt effect → C4 + H11 đỏ; bỏ vế khongGvSap → C2 đỏ.
- K1 + gọn: mô tả ud.gv.ptLuc, tên ca KHKHOP2 B2, soMonGv sau import, quangCao dùng khoaGiam, so thẳng h.type === 'quan_tang', NhanHeSo tính một lần, bỏ CSS lặp.
- Giữ (có lý do): sửa "Đã bán hết" ở menu_deu.css — tệp này giữ luật thẻ món hết hàng (.prod-card.het), không phải phần của Giờ vàng. Câu "Đặt trước HH:MM vẫn tính giá thường" — chủ quán duyệt ở demo câu 3. Chữ "tới" 7px — đã kiểm ảnh 390.
- Sau sửa vòng 1: Chromium KHUI3c 52 · KHGVANHMON 71 · KHUUDAIGON 161 · KHDOTCO 138 · KHHD56 35 · KHMUA1b 261 · KHVI2b 108 · KHQC1 56 · KHMENUDEU1 115 · KHUI3b 176 · KHDOI1 20 · KHMUA1 130 · KHUI5f 175 — 0 hỏng. Cổng ĐẠT.

## Soát vòng 2 (agent độc lập) — KHÔNG ĐẠT (nhẹ)
LỖI: cong_cu/thu_KHHD64.js H2c chỉ kiểm chữ "giảm đến", không kiểm data-nd menu.gv.khungDen (đột biến data-nd cố định vẫn xanh) — K3.
NGHI NGỜ: menu lấy trước lúc POS bật Giờ vàng → khongGvSap bỏ hết món tới nhịp 60 giây (chỉ gọi lại khi sang 'dang'); gvSapHien chỉ so HH:MM (menu hôm qua cùng giờ vẫn hiện);
pha 'cho' không áp khongGvSap; cỡ Thường null mà cỡ Lớn có giá (gần như không xảy ra theo hợp đồng); soMonGv không bài nào bắt; E2 (ẩn điểm khi trả quà) chỉ regex — KHVI2b bắt đảo hienQua.
Đã xác nhận: 5 lỗi vòng 1 sửa đúng; đột biến M1 (TrangMon) / M4 (gvSapHien) bị bắt; §11 13 khoá; K9; SỐ CA khớp; npm test 183/0.

## Sửa sau soát vòng 2
- H2c kiểm thêm `.gv-head [data-nd="menu.gv.khungDen"]`.
- `khoaLamMoiMenuGv(tt)` (gioVang.js, hàm thuần — C4): App gọi lại /menu khi Giờ vàng vừa bật, đổi ngày / giờ bắt đầu, hoặc vừa chạy (không gọi ở lần mở App — /menu và /gio-vang cùng tải). H11 + đột biến đỏ.
- `gvSapHien` so `bat_dau` nguyên (cả ngày lẫn giờ) với `/gio-vang` (`tt.batDauGoc`) — menu hôm trước không hiện.
- `khongGvSap` áp cả pha 'cho'.
- Giữ: cỡ Thường null mà cỡ khác có giá — hợp đồng "cỡ khác giữ chênh lệch", không xảy ra; soMonGv chỉ dùng trước khi menu về.
- Sau sửa: thu_KHHD64 30/0 (Chromium 56/0); --day-du 186/0; Chromium KHUUDAIGON 161 · KHGVANHMON 71 · KHDOTCO 138 · KHQC1 56 · KHUI3c 52 · KHNHANH2 72 · KHMENUDEU1 115 · KHHD56 35 — 0 hỏng.

## Soát vòng 3 (agent độc lập) — KHÔNG ĐẠT (nhẹ)
LỖI: (1) không bài nào giữ "không gọi thừa /menu lúc mở App" — xoá dòng chặn vẫn xanh, kịch bản đếm thấy 2 lần (K3). (2) App.jsx gọi lại /menu bằng taiLai(true): POS lỗi lúc đó → menu lật sang "Giá cập nhật lúc …" (cu: true) thay vì giữ im lặng (K4; dòng App.jsx daTra có sẵn cùng khuôn).
ĐÃ XÁC NHẬN: đếm /menu lúc mở App = 1 ở mọi trạng thái Giờ vàng; không vòng lặp; gvSapHien / khongGvSap đúng; npm test 183/0; KHHD64 30/0 · 56/0; SỐ CA khớp.
NGHI NGỜ: POS thêm món / đổi mức mà giữ giờ → món mới chờ nhịp 60 giây; /gio-vang lỗi lần đầu; visibilitychange gọi /menu hai lần cách 100 ms (vô hại).

## Sửa sau soát vòng 3 (vòng sửa cuối — luật tối đa 3 vòng)
- dungMenu trả thêm `lamMoiNgam`; App gọi `menu.lamMoiNgam()` khi Giờ vàng đổi trạng thái (lỗi → giữ menu đang hiện).
- Ca Chromium H11a: mở App lúc chưa tới giờ → /menu đúng 1 lần (đột biến bỏ dòng chặn → đỏ).
- Để sau (ghi Phát hiện): dòng daTra (App.jsx, có từ trước) cũng dùng taiLai(true) sau khi trả QR — cùng khuôn, không thuộc việc này.
- Sau sửa: thu_KHHD64 30/0 (Chromium 57/0); --day-du 186/0; Chromium KHNHANH2 72 · KHUUDAIGON 161 · KHGVANHMON 71 · KHMENUDEU1 115 — 0 hỏng.

## Soát KH-GV-TRONG-TAB (e1457afc) — 21.12 — KHÔNG ĐẠT → đã sửa
Lỗi người soát tìm: `anGioVang` giữ `uu_dai` khi món có đợt, nhưng theo hợp đồng v54 món có đợt vẫn lấy giá Giờ vàng nếu thấp hơn → giá Giờ vàng lộ ở Menu thường / Trang chủ / Gợi ý / "Ưu đãi nhiều nhất"; nhãn giỏ `!mon.dot` bỏ sót món Giờ vàng thắng đợt; POS giả xoá `dot` lúc Giờ vàng chạy nên che mất ca này.
Nghi ngờ thêm: /gio-vang lỗi (maGv rỗng) thì `uu_dai` không đợt (chỉ có thể là Giờ vàng) lộ.
Đã sửa:
- `src/giaHang.js`: `gvThangDot(mon)` (có đợt, `uu_dai.gia < gia_dot`); `anGioVang` bỏ giá Giờ vàng KHÔNG phụ thuộc mã có trong maGv (maGv chỉ là công tắc): không đợt → `uu_dai` null; Giờ vàng thắng đợt → hiện số ĐỢT của POS (`gia_dot`, `dot.pt`, hạng = `gia_hang`), cỡ bỏ `uu_dai`.
- `src/pages/GioHang.jsx`: nhãn "Giờ vàng" khi `!mon.dot || gvThangDot(mon)`.
- POS giả: món có `gia_dot` giữ `dot` khi Giờ vàng chạy. Bài thử: I1 (không cần maGv có mã), I1b, I1 uuDaiNhieuNhat (đợt bị thắng xếp theo % đợt), H14 (Chromium: Menu thường −10% đợt, Ưu đãi nhiều nhất không −50%, giỏ có nhãn).
- Đột biến: coi mọi món có đợt là đợt thắng → I1b + I1 đỏ.
Bài cũ đổi (Chromium): thu_KHDOTCO G1/G4, thu_KHHD56 B1 — trên gốc 131ffd3: KHDOTCO 137/3 đỏ, KHHD56 35/1 đỏ; nhánh 140/0, 36/0.
Chưa xử lý (hiếm, ghi lại): nhãn giỏ có thể hiện khi giá HẠNG của khách thấp hơn Giờ vàng (POS vẫn tính đúng — chỉ nhãn); dải Giờ vàng ở /menu/gio-vang trỏ về chính nó (vô hại).
Trang món mở từ tab Giờ vàng rồi TẢI LẠI vẫn hiện giá Giờ vàng (trình duyệt giữ dấu `gv` trong lịch sử) — đúng ý: khách đang xem từ tab đó.

## Chạy lại toàn bộ bài Chromium (21.12, 119 bài + chạy lại 14 bài đã chạy trước khi sửa)
Đỏ do luật 20.12 (giá Giờ vàng chỉ trong tab) → đã đổi bài (## Bài thử cũ sửa / Bài cũ đổi): KHDOTCO, KHHD56, KHUI3a, KHUI5d, KHUI5g, KHUUDAIGON, KHND2, KHND3b.
Trên gốc 131ffd3 (bài của nhánh, có trình duyệt): KHDOTCO 137/3 · KHHD56 35/1 · KHUI3a 86/1 · KHUI5d 80/4 · KHUI5g 53/4 · KHUUDAIGON 154/7 — đỏ; nhánh đều xanh.
Còn đỏ — CÓ SẴN trên main, không do việc này (việc riêng KH-THU-NHAPMA): KHCT1 84/5 · KHIOSWEB5 A1 (1) · KHNHANH1 nhan-ma-an-hien ×3 (gốc cũng 216/3) · KHVC2 nhan-ma (1) · KHUI4 A3 ×2 (1024/1440 /uudai).
Phần còn lại: xanh. --day-du (KHONG_TRINH_DUYET=1) 186/0.

## Soát lại bản sửa (vòng 2 của lỗi đợt + Giờ vàng) — 21.12 — KHÔNG ĐẠT → đã sửa
Lỗi tìm: (1) % của khách có hạng khi Giờ vàng thắng đợt mượn `dot.pt` (sai — `gia_hang` gồm cả hạng); (2) thư + chú thích mô tả cỡ Lớn khác code (giaMotLy trả null cho cả khách có hạng); (3) quyết định "là Giờ vàng" chỉ theo cỡ Thường áp cho mọi cỡ (Giờ vàng cộng chênh lệch cố định, đợt theo % → có thể khác nhau từng cỡ; lộ giá Giờ vàng ở cỡ nhỏ / xoá giá đợt đúng của cỡ Lớn).
Nghi ngờ: biên `<` / `<=` chưa có ca; làm tròn 1đ; H14 `.every` trên danh sách rỗng vẫn xanh; POS giả gán Giờ vàng không theo luật chọn; thư / phiếu "Mở lúc" chưa nói phạm vi tab.
Đã sửa:
- `anGioVang`: khách có hạng hiện giá `gia_hang` KHÔNG nhãn % (dòng hạng `pt: 0`; lần đầu tính % theo công thức v56 nhưng bộ kiểm KHUI3a D1 cấm tính % trong giaHang.js — App không tự tính → bỏ); cỡ Thường = món; cỡ khác: món không đợt → `co[].uu_dai` null; món có đợt mà Giờ vàng thắng HOẶC mã có trong maGv → bỏ khoá `co[].uu_dai` → giaMotLy đường v55 (khách có hạng `co[].gia_hang` = hạng + đợt; vãng lai không số).
- Bài: I1b (khách có hạng 29.900đ, không %), I1c (Lớn: hạng 38.500, vãng lai null), I1d (Giờ vàng chỉ thắng cỡ khác; cỡ nhỏ không đợt; biên bằng nhau = đợt), H14 đòi Lục Bảo có mặt. Đột biến 5 kiểu đều đỏ (bang_chung_do).
- POS giả: món có đợt chỉ lấy Giờ vàng khi giá Giờ vàng thấp hơn `gia_dot`.
- Thư POS + phiếu: sửa mô tả cỡ Lớn, phạm vi "Mở lúc" (nhóm / tab Giờ vàng); thêm câu hỏi POS về làm tròn `uu_dai.gia` = `gia_dot`.
Còn lại (ghi): /gio-vang lỗi (maGv rỗng) + món có đợt + Giờ vàng chỉ thắng cỡ khác → cỡ đó có thể lộ (rất hiếm). Luật Giờ vàng ↔ hạng của POS chưa ghi trong hợp đồng.

## Soát vòng 3 (21.12) — KHÔNG ĐẠT → sửa phần rõ ràng, phần còn lại hỏi chủ quán (đã hết 3 vòng)
Lỗi: (1) cỡ Lớn mất giá đợt cả ngày vì `maGv` = món có Giờ vàng HÔM NAY (không xét pha) → ĐÃ SỬA: `anGioVang(mon, maGv, gvDang)` chỉ bỏ `co[].uu_dai` khi Giờ vàng ĐANG chạy; I1d thêm ca chưa tới giờ giữ giá đợt; đột biến bỏ gvDang → I1d đỏ. (4) thư / chú thích lệch code → khớp sau sửa (1).
(2)(3) khách hội viên, món vừa đợt vừa Giờ vàng rẻ hơn, trong giờ Giờ vàng, ngoài tab: thấy bậc thang có cột "Thường" = giá gốc, không nhãn −%, món vắng ở "Ưu đãi nhiều nhất". Gốc rễ: POS không gửi giá/% ưu đãi KHÔNG gồm Giờ vàng cho hạng; App không được tự tính % (bộ kiểm KHUI3a D1). → Thư xin POS `uu_dai_dot`; hỏi chủ quán đưa lên web ngay hay chờ.
Gọn: bỏ lọc thừa `h.gia >= 0` (dongUuDaiHang đã kiểm).

## v65 + v66 (22.12) — chép hợp đồng v66, hệ số điểm lẻ, đợt nhân điểm, bỏ chữ flash
- Tĩnh KHHD64 42/0 · có trình duyệt 79/0 (trước sửa soát) · KHKHOP1 90/0 · KHKHOP2 25/0 · KHMENUHL2 46/0 · npm test 183/0 · --day-du 186/0 · cổng ĐẠT.
- Soát độc lập (22.12) KHÔNG ĐẠT → sửa: (1) thẻ Menu món hệ số 1 trong đợt nhân điểm mất nhãn — `coNhanHeSo` (GiaMon.jsx) chỉ xét hệ số món → thêm nhanDiemDot; ca H2c (món hệ số 1, không nhu cầu).
  (2) Điều kiện sử dụng dieu_kien_v1.md còn "Flash sale" → ghi Phát hiện, hỏi chủ quán (văn bản có số bản). (3) J3 chặt hơn: bỏ tên nội bộ đã biết rồi cấm "flash" ở MỌI chỗ trong .js/.jsx.
  (4) chú thích / tên ca / phiếu sửa chữ. Nghi ngờ còn lại (ghi, không làm): ngày `den` không có thật; menu lưu máy khi mất mạng có thể hiện "tới dd/mm" sau khi hết đợt.

## Nhãn điểm trên ảnh món (chủ quán chọn 23.12 21:08: F + ngày như G)
- NhanHeSo vẽ trong .prod-img (MonO) và .detail-hero (TrangMon), góc phải trên; bỏ khỏi hàng nhãn dưới giá (bỏ coNhanHeSo — nhãn không còn phụ thuộc hàng nhãn nhu cầu).
- Khoá: mon.heSo (dòng 1, số = hệ số đợt nếu có), mon.heSoDen "tới {den}" (dòng 2, chỉ đợt) — thay mon.heSoDot (chưa từng lên web).
- Tĩnh KHHD64 43/0 · Chromium KHHD64 82/0 · KHUI3a 87/0 · KHMENUHL2 46/0 · KHDOTCO 140/0 · KHND3b 39/0 · npm test 183/0. Ảnh 390/360: so_anh/demo_diem_anh_*.png.

## Điều kiện giao dịch chung bản 2 (24.12)
- Soát độc lập KHÔNG ĐẠT (lần 1) → sửa: 8.4 rộng hơn code (POS chặn theo ĐƠN có giảm Giờ vàng, voucher giao hàng % vẫn dùng); Điều 13 đòi đăng trước 7 ngày → hiệu lực 31.12;
  2.3 "bản đang áp dụng" mâu thuẫn với việc không hỏi lại → sửa chữ; mâu thuẫn có từ bản 1: 5.4 làm tròn, 7.3 phạm vi Giờ vàng ↔ hạng, 8.3 quà chào mừng; nghi ngờ: mã hoá đơn nhân dồn → ghi rõ;
  nhãn ×N trên món Giờ vàng trong giờ (đơn 0 điểm) → ẩn (gvDangGiam, J6, H15).
- Còn ghi lại: CT-1b (đơn chương trình đặc biệt không tích điểm) chưa gộp ở POS — khi gộp phải ra bản 3; POS lưu một số đồng ý (= Chính sách) nên phân biệt Điều kiện bản 1/2 theo ngày.
- Soát lại (vòng 2): ĐẠT về nội dung — 6 câu mới khớp code POS; không lỗi. Nghi ngờ (ghi, không làm): gvDangGiam so giá khách thường (an toàn — có thể ẩn nhãn thừa với khách có hạng);
  24–30.12 App chỉ hiện bản 2 (bản 2 ghi rõ bản 1 áp dụng tới hết 30.12); "tài khoản" ở 5.4 = số điện thoại trên đơn ở POS. Sửa chú thích chinhSach.js.
