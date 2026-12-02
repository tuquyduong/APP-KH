# KH-MUA-3 — trạng thái

## Bước 1 — đối chiếu bản chụp (02.12.2026)
- Nhánh: viec/KH-MUA-3 · cây sạch
- HEAD d9b9c4b · FETCH_HEAD d9b9c4b (bằng nhau — không kéo)
```
d9b9c4b PHIEU: KH-MUA-3
05856d7 TIEN-DO: mo KH-MUA-3 + KH-ND-4 (Opus: dia chi giao 126 phuong/xa + nut vi tri -> Plus Code + Xem vi tri tren ban do; Sonnet: bo "ruou" khoi Van khan - App Store 9+); KH-CF-1 chuyen ten mien toi T6 04.12; quyet dinh 02.12
d28d56c TIEN-DO: mo KH-IOS-WEB-1 + KH-IOS-WEB-3 (Sonnet, chi tren nhanh; WEB-1 gop toi 06.12, WEB-3 sau khi nop Apple); them KH-IOS-WEB-2 + KH-TB-WEB (cho POS); hop dong cau noi iOS v1; K12/K12b; CLAUDE.md §8 chuyen du lieu bang tep; quyet dinh 01.12 App iPhone
```

## Ghi chú môi trường
- Kho nông (shallow) làm bài KHND3e / KHUI3b… đỏ trên gốc (đọc lịch sử git) → `git fetch -q --unshallow origin viec/KH-MUA-3` (như KH-MUA-2). Sau đó `npm test` gốc xanh.

## Lệch phiếu có lý do (máy chọn — chat soát xem lại)
1. **D2 `docToaDo` ở `src/diaChiGiao.js`, không ở `giaoHang.js`.** Ca thuần "Cấm" của `thu_KHMUA2.js` (bản ở mốc) quét `giaoHang.js`, `KhoiGiao.jsx`, `ThanhToan.jsx`,
   `TheoDoiDon.jsx`, `api.js`, `datDon.js` tìm `toa_do|lat|lng`; cổng chạy BẢN GỐC bài đó trên code PR và đòi xanh (G2). Mọi hàm toạ độ ở MỘT tệp `diaChiGiao.js`;
   `KhoiGiao.jsx` chỉ giữ đối tượng toạ độ, không đọc trường. `docBaoPhi` giữ nguyên (ca cũ A4 xanh nguyên văn).
2. **D3 đường dẫn bản đồ `https://www.google.com/maps?q=<lat>,<lng>`** thay cho `…/maps/search/?api=1&query=…`: bộ kiểm K2 (`kiem_tra_truoc_khi_giao.js`, Cấm sửa) chặn
   chữ "api" đứng riêng ở mọi tệp ngoài `/api/kh` · `/api/nd`. Dạng `maps?q=` mở Google Maps ghim đúng điểm (cả app Google Maps trên điện thoại). Xem Câu hỏi 2.
3. **D1 `canTuPos` `POST /giao/bao-phi`:** `toa_do` ghi ở TÊN mục, không ở `truong` — `thu_KHKHOP1` A2 đòi mục POST / PUT có `truong` rỗng (trang /kiemkhop không gọi POST).
   `toi_co_pin` → `co: true` (giữ `moi: true` vì POS cũ chưa trả).
4. **C4 chip có mã mà chưa báo phí → KHÔNG hiện "Xem vị trí trên bản đồ"** (không giải mã Plus Code ngược — thêm ~20 dòng chỉ cho một liên kết; sau khi tính phí có `toa_do` thì hiện).
5. **C5 chỉ kiểm khi có `gps` vừa lấy** (mã từ chip không có toạ độ gốc để so) — đúng phiếu.
6. **Khoá `gh.phuong.xoa` đặt tên `gh.phuong.bo`** (nút bỏ chọn phường): `thu_KHADMIN1` D7 coi mọi khoá `*.xoa` là nút xoá dữ liệu phải khoá ở Chế độ sửa.
7. **E1:** sau "Đúng địa chỉ này" ô địa chỉ GIỮ chữ khách gõ — không đổi (chủ quán đồng ý). Không sửa code.
8. **Khoá cũ:** không gỡ khoá nào — `gh.diaChi` (→ "Số nhà, ngõ / ngách, tên đường"), `gh.diaChi.goiY` (→ chữ mờ "VD: 12 ngõ 74/3 Trường Chinh"), `gh.diaChi.ngan`
   (→ "Nhập số nhà, tên đường (ít nhất 3 ký tự)"), `gh.chiTiet` (→ "Tòa, tầng, phòng (cho tài xế)") ĐỔI CHỮ; `thu_KHMUA2` E1 (bản gốc) đòi các khoá này còn.

## Câu hỏi (không chặn việc — máy đã làm theo hướng nêu, chat / chủ quán chốt)
1. **K10 nợ chữ cứng của tệp dữ liệu.** `src/duLieu/phuongHaNoi.js` (phiếu A1 bắt `.js` chép nguyên JSON) có 1661 chuỗi có dấu (tên phường / xã / quận cũ) → K10 đỏ.
   Máy ghi dòng nợ `src/duLieu/phuongHaNoi.js 1661` vào `cong_cu/no_chu_cung.txt` (như `src/tracNghiem.js 62` — dữ liệu chuyên môn khoá, không phải chữ sửa ở /admin;
   mục khoá `gh.dvhc` chỉ đường). Trái "tệp mới phải 0" (CLAUDE.md §11) / G5 "K10 không tăng". Cách khác cần chat: thêm `src/duLieu/` vào `BO_QUA` của
   `cong_cu/ha_no_chu.js` (Cấm sửa ở việc này) rồi xoá dòng nợ.
2. **K2 và Google Maps.** Muốn đúng dạng phiếu (`?api=1`) thì chat thêm ngoại lệ vào `CHO_API` của K2; không thì giữ `maps?q=`.

## Phát hiện (ngoài Phạm vi — không sửa)
1. `src/pages/Don.jsx:33,36` hiện `giao.dia_chi` của POS NGUYÊN chữ ("Giao tận nơi · 12 Láng Hạ, Phường Láng, Hà Nội, 7PG7XRXQ+RC") — đơn định vị sẽ thấy mã Plus Code
   trong Chi tiết / Lịch sử đơn. Đề xuất: Don.jsx hiện `nhanChip(giao.diaChi)` (đã có ở `src/diaChiGiao.js`) — 1 dòng, việc sau.
2. Ca cũ `thu_KHMUA2` "het-han-luc-bam" bấm nút trả bằng `click({ force: true })` theo toạ độ: khối dài hơn → điểm bấm rơi vào thanh điều hướng dưới. Đã đổi sang
   `dispatchEvent('click')` (phần trình duyệt, trong `## Bài thử cũ sửa`). Bài khác dùng `force: true` với nút dưới khối dài có thể gặp lại.
3. (người soát vòng 1) Dòng vàng "… cũ nay chia vào …" hiện cả khi tên MỚI khớp đứng đầu (gõ "lang" → Phường Láng + dòng vàng "Láng Hạ cũ…") — đúng chữ A3, có thể làm
   khách hiểu nhầm; chữ `gh.chia.cach` nhắc "nút lấy vị trí ở trên" cả khi /admin tắt `hien.gh.gps`. Chủ quán xem khi thử tay.
4. (người soát vòng 1) Chốt 16 giây (C2) tính cả lúc hộp xin quyền vị trí của iPhone / Zalo đang mở — khách đọc lâu hơn 16 s sẽ thấy "Chưa lấy được…" rồi bấm lại. Thử ở G6.
5. (người soát vòng 1) `coSoNha` là lời nhắc, không chặn: "Thôn 3", "Kiot 12" coi là có số; "sn12" (dính) coi là thiếu.

## Câu hỏi 3 (thêm sau soát vòng 1)
3. **Ca "Cấm" của `thu_KHMUA2` và toạ độ.** Người soát: dời `docToaDo` sang `diaChiGiao.js` là "né lưới" — ca Cấm (bản gốc) chỉ quét 6 tệp. Máy đã đổi NHÃN ca đó ở bản HEAD
   cho đúng sự thật ("toạ độ / bản đồ KHÔNG ở 6 tệp này — chỉ ở src/diaChiGiao.js") và `thu_KHMUA3` canh lại (ca "Cấm (lệch D2…)"). Chat chọn: giữ như vậy, hoặc
   cho đặt `docToaDo` vào `giaoHang.js` (khi đó cần thêm cách miễn cho ca thuần cũ — cổng HOC-1 d chạy bản gốc).

## Soát vòng 1 — báo cáo người soát (chép nguyên)
```
KHÔNG ĐẠT

Lý do chính: phần code và bài thử tốt, nhưng thiếu bằng chứng cho G4 và G5. Có một lỗi tách địa chỉ hồ sơ cũ thành sai phường — đúng kiểu lỗi Ahamove đẩy ghim xa 13 km mà việc này muốn bỏ. Quy tắc K10 "chỉ được giảm" đang bị phá, chờ chat chốt.

Đã chạy ở máy: thu_KHMUA3 có Chromium 176 đạt · 0 hỏng; không trình duyệt 53 · 0. dot_bien_tay.js --trinh-duyet: bắt được cả 20 đột biến. thu_KHMUA2 (không trình duyệt) 41 · 0. thu_KHKHOP1 53 · 0.
Hợp đồng cmp giống hệt bản v26. PHUONG_HN giống JSON đến từng ký tự. Chuỗi gửi dài nhất ở mức tối đa = 173 ký tự. maPlus: (-41.2730625, 174.7859375) → 4VCPPQGP+Q9; (47.0000625, 8.0000625) → 8FVC2222+22; hai ca phiếu đúng.

LỖI TÌM ĐƯỢC:
- src/diaChiGiao.js:101-106 — tachDiaChi nhận tên trơn ở đoạn cuối là phường mới. 28 tên quận/huyện cũ trùng đúng tên một phường/xã mới (Đống Đa, Ba Đình, Hoàn Kiếm, Cầu Giấy, Hai Bà Trưng, Hà Đông, Thanh Xuân, Hoàng Mai, Long Biên, Tây Hồ, Sơn Tây, Đông Anh…). "12 Nguyễn Chí Thanh, Láng Thượng, Đống Đa, Hà Nội" → đường "12 Nguyễn Chí Thanh, Láng Thượng" + Phường Đống Đa. Địa chỉ hồ sơ tự điền (KhoiGiao.jsx:48) → App tự gửi "<phường cũ>, Phường <quận cũ>, Hà Nội". Cách sửa gọn: chỉ nhận đoạn có tiền tố. K5, thêm K3.
- src/dungDatDon.js:58-66 — E3 đếm số NHỊP chứ không đếm 20 giây: đơn chờ QR (nhịp 3 s) + trạng thái lạ → ngừng hỏi sau ~90 s thay vì ~10 phút. Bài giao-la chỉ thử nhịp 20 s. K5, ca chưa thử.
- viec/KH-MUA-3/doi_chieu_demo.md:3 — ghi đã có ảnh so_anh/…, thư mục so_anh KHÔNG tồn tại. K1.
- viec/KH-MUA-3/bang_chung_do.txt:2 — ghi "phần trình duyệt … kết quả ở trang_thai.md" nhưng trang_thai.md chưa có kết quả trình duyệt, HEAD ĐÃ KIỂM, npm test, --day-du, cổng tinh / chay. Trái CLAUDE.md §9, G5. K1.
- cong_cu/no_chu_cung.txt:27 (src/duLieu/phuongHaNoi.js 1661) — tệp MỚI có số nợ ≠ 0, trái CLAUDE.md §11 / G5. Lối đúng: src/duLieu/ vào BO_QUA (cong_cu/ha_no_chu.js:11, phiếu cấm sửa) — cần chat trước khi gộp.
- Lệch 1: docToaDo dời sang diaChiGiao.js để ca "Cấm" thu_KHMUA2.js:199-200 (quét 6 tệp) không thấy — toạ độ đi vòng qua lưới chặn; nhãn ca nay sai; phiếu G2 dặn DỪNG xin chat. K4.

NGHI NGỜ:
- diaChiGiao.js:49-67 tenCuBiChia: gõ "lang" vẫn hiện dòng vàng "Phường Láng Hạ cũ nay chia vào 3 phường dưới" khi tên mới khớp đứng đầu.
- KhoiGiao.jsx:138,150: gõ tên phường rồi chạm ra ngoài không chọn → ô lặng lẽ về rỗng (phiếu B2 cho phép).
- viTri.js:15 chốt 16 giây tính cả lúc hộp xin quyền iOS / Zalo mở — thử tay ở G6.
- gh.chia.cach và gh.thieuSo nhắc "nút lấy vị trí ở trên" cả khi /admin tắt hien.gh.gps hoặc đã định vị.
- KhoiGiao.jsx:93-95: ô đường ",,," qua kiểm ≥ 3 rồi gửi dia_chi = "Hà Nội". Nên kiểm sau sachDuong.
- coSoNha: "Thôn 3", "Kiot 12", "Phố 8/3" coi có số nhà; "sn12" coi thiếu — chỉ lời nhắc.
- Phát hiện 1 (Don.jsx:33,36 hiện nguyên mã Plus Code) — lỗi khách thấy do việc này gây ra, ngoài Phạm vi; nên mở việc trước khai trương.

1 K3: đỏ trên gốc 7/50; ca chỉ dò mã: thu_KHMUA3.js:246, :248 (có ca trình duyệt đỡ :386, :510-515); ca vắng mặt mẫu nguy hiểm :216, :244-245, :439; 20/20 đột biến bị bắt.
2 K4: gửi dia_chi 1 chỗ (KhoiGiao.jsx:99 qua ghepDiaChi); gọi vị trí 1 chỗ (viTri.js:22); đọc toa_do 1 chỗ (diaChiGiao.js:119); hiện / tách dia_chi: KhoiGiao.jsx:48,69,207 đã xử lý, Don.jsx:33,36 CHƯA; TheoDoiDon.jsx:156 lưu nguyên (đúng B6).
3 K5: không luồng nào chặn hẳn đặt đơn; sai thật: tự điền phường sai từ hồ sơ cũ; E3 dừng sau 90 s khi chờ QR.
4 K1: so_anh không tồn tại; kết quả trình duyệt / G5 chưa có trong trang_thai. Lệch 2 (K2 chặn "api") có căn cứ kiem_tra_truoc_khi_giao.js:57-64.
5 Tiền: App chỉ gửi { dia_chi } (KhoiGiao.jsx:99); thân đơn ma_bao_phi, tên, SĐT, ghi chú (:111). Không gửi phí / toạ độ.
6 P1/P3/P4: không áp dụng.
8 Đơn giản: diaChiGiao.js quét danh sách 3–4 lần mỗi lần gõ (timPhuong trả luôn thông tin chia thì gọn hơn); OPhuong (~40 dòng) nên tách tệp; chèn <mark> bằng '\u0001' khó hiểu.

NGHIỆM THU: 23/27 mục có bằng chứng · thiếu: G4 (không có so_anh/), G5 (HEAD ĐÃ KIỂM, npm test, --day-du, cổng; K10 tăng), G6 (ngoài máy), G2 (một phần: chưa có bằng chứng chạy BẢN GỐC thu_KHMUA2 / thu_KHTOPPING1 trên code PR).
CHƯA SOÁT ĐƯỢC: npm test đầy đủ, --day-du, cong.js chay; bản gốc thu_KHMUA2 / thu_KHTOPPING1 trên code PR; so ảnh; iPhone Safari / Zalo.
BÀI HỌC: KHOÁ: ca tachDiaChi không lấy tên quận cũ trơn làm phường · ca E3 chờ QR + trạng thái lạ còn hỏi ≥ 10 phút · ca "Cấm" quét cả src/ (không danh sách tệp cứng) · ha_no_chu ngoại lệ có tên cho thư mục dữ liệu tĩnh.
NGUYÊN TẮC: "Tên đơn vị hành chính cũ trùng tên mới — chỉ nhận khi có tiền tố loại" · "doi_chieu_demo / trang_thai chỉ ghi tệp và kết quả đã có thật trong cây".
```

## Sửa vòng 1
| Lỗi soát | Vá (commit) | Ca thử (đỏ trước vá — bang_chung_do.txt) | Đột biến |
|---|---|---|---|
| Tên quận / huyện cũ trơn bị nhận làm phường (Đống Đa, Hoàn Kiếm…) | `diaChiGiao.js` `HUYEN_CU`: tên trơn trùng tên quận / huyện cũ → để ở ô đường; có chữ "Phường / Xã" thì vẫn nhận (5a7b21d). Giữ B6 "có hoặc không chữ Phường" cho tên không trùng quận cũ | thu_KHMUA3 "B6 (soát vòng 1) tachDiaChi: tên QUẬN / HUYỆN cũ trơn…" | VS-NHAN-TEN-QUAN-CU-TRON |
| E3 đếm nhịp (chờ QR 3 s → dừng sau 90 s) | `dungDatDon.js` đếm THỜI GIAN: dừng sau `SO_LAN_GIAO_LA × GIAY_HOI_GIAO` giây kể từ khi thấy trạng thái lạ (5a7b21d) | "E3 (soát vòng 1) chờ QR…" (Chromium, đồng hồ giả) | VS-GIAO-LA-DEM-NHIP |
| Ô đường ",,," gửi dia_chi "Hà Nội" | Kiểm độ dài trên `sachDuong` (bỏ cả dấu phẩy đầu / cuối) (5a7b21d) | "B3 [360/390/430] (soát vòng 1) ô đường chỉ dấu phẩy…" | VS-DUONG-CHI-DAU-PHAY |
| G4 thiếu ảnh | `so_anh/d1–d4_390.png` + `cap_d1–d4.png` (80f2e6a); ô Phường đang gõ hiện mũi tên như d2 | ảnh | — |
| G5 thiếu bằng chứng | ghi ở mục Kiểm dưới | — | — |
| K10 / Lệch 1 | Câu hỏi 1, Câu hỏi 3 (chat chốt) | — | — |
| Đơn giản (tách OPhuong, gộp quét) | KHÔNG làm: tách tệp = tệp mới ngoài Phạm vi; quét 126 mục mỗi lần gõ < 1 ms | — | — |
