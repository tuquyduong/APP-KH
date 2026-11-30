# KH-TOPPING-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- HEAD 8c43c49 · FETCH_HEAD 8c43c49 (bằng nhau — không kéo)
```
8c43c49 PHIEU: KH-TOPPING-1
3d80694 TIEN-DO: mo KH-TOPPING-1 (topping + ghi chu nhanh v20 + anh mon POS v21, Opus); hop dong /api/kh v21; thu App gui POS 29.11; quyet dinh 29.11 (1 anh / mon, khong gioi han topping)
65954ca TIEN-DO: KH-NHOM-1 (PR #47) + KH-DOI-1 (PR #48) xong; them KH-DOI-2, KH-IOS-1, KH-CAI-1 (cho); KH-TOPPING-1 them anh mon v21; quyet dinh 28-29.11; thu POS 28.11
```

## Chỗ giữ `topping_toi_da_phan` (A1)
`dungMenu.js` đã giữ NGUYÊN trả lời `/menu` trong `menu.dl` (`chonMenu(null, dl)`) → đọc `toiDaPhan(menu.dl)`, không thêm kho. `menuLuu.js` thêm trường này vào bản lưu
`kh_menu` (không thì lúc hiện bản lưu App mất giới hạn). Trang món nhận qua `monChoTrang(món, menu.dl)` ở `App.jsx` (MonTheoDuong.jsx ngoài phạm vi, chỉ chuyển `mon`).
`dungMenu.js` KHÔNG phải sửa.

## `public/sw.js` (C6)
Không đổi (bài thử canh băm `85d41f78f4f19d62` = bản 8c43c49). Đã đọc lại: sw chỉ giữ tệp cùng nguồn của App; ảnh POS ở máy khác nguồn (`VITE_POS_API`) → sw bỏ qua,
trình duyệt nhớ theo `Cache-Control: immutable` của POS (hợp đồng v21).

## Bài cũ đổi có chủ đích (D2)
- `cong_cu/thu_KHADMIN1.js` ca D2 (trình duyệt): chữ 🔒 của `menu.mon` đổi theo phiếu C9 ("POS › Sản phẩm (ảnh, topping, ghi chú nhanh)"). Đỏ trên gốc CÓ Chromium.
  + ca THUẦN mới "D2 danh mục menu.mon khoá POS, chỉ đường …" (chủ quán chọn (b) 30.11, commit 6d1084d): đỏ trên gốc KHÔNG cần trình duyệt (85 đạt · 1 hỏng), sau vá 86 / 173 có Chromium.
- `cong_cu/thu_KHMUA1.js` ca A2 (thuần): ghi chú cắt ở 100 → 200 (phiếu A3). Đỏ trên gốc ở mọi nơi. (Lần grep đầu bỏ sót vì bài dùng số trần, không tên hằng.)
- `cong_cu/thu_KHMUA1b.js` ca A2 (thuần): mục `/menu` không được `moi` — thêm miễn cho dòng `topping` (phiếu C8 đòi `moi: true`).
  + ca THUẦN mới "A2 KH-TOPPING-1: dòng topping (v20) co:true, moi:true, cửa GET /menu" (chọn (b), 6d1084d): đỏ trên gốc (52 đạt · 1 hỏng), sau vá 53.
- `cong_cu/thu_KHND3e.js` đỏ ở máy này chỉ vì kho NÔNG (bài dò lịch sử commit KH-ND-3e); `git fetch --unshallow` → xanh, không sửa bài (máy mới 30.11 phải làm lại).

## Câu hỏi đã giải
- A11 (hai bài cũ xanh trên gốc): chủ quán chọn (b) 30.11 → thêm hai ca thuần đỏ trên gốc (mục trên). Cổng `chay` hết ✗ [A11].
- `hien.*` cho khối "Thêm topping" / hàng nút ghi chú nhanh (CLAUDE.md §11): chủ quán chốt 30.11 — KHÔNG thêm `hien.mon.top` / `hien.mon.gcn`. Khối chỉ hiện khi POS
  cài topping / nút; ẩn = tắt ở POS. Không đổi code.

## /ra-soat vòng 1 (30.11, agent độc lập) — báo cáo chép nguyên
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
1. src/gio.js:101-110 (boToppingKhongCon) — K4/K5: chỉ gộp dòng vừa sửa với các dòng ĐỨNG TRƯỚC (themMon(g,…) chỉ tìm trong phần đã duyệt).
   Giỏ [A: TPN topping [CU], B: TPN không topping], bỏ CU → hai dòng giống hệt, trùng khoaDong; key React trùng; timDong chỉ cộng dòng đầu.
2. src/pages/GioHang.jsx:80 — K5: canhBao = … !conBan && !topHet.length …: món hết mà topping cũng hết thì lời "Hết hàng" của món bị giấu;
   ngược lại topMat làm dòng hiện "Hết hàng" dù món còn bán (trước khi useEffect dọn).
3. src/gio.js:150-161 (ghiChuNhanhCo / doiGhiChuNhanh) — K5: tách theo phẩy; nút có dấu phẩy ("Ít đá, ít ngọt") không bao giờ sáng, chạm lại ghép thêm.
4. viec/KH-TOPPING-1/trang_thai.md — K1: thiếu "HEAD ĐÃ KIỂM"; ## Câu hỏi và dòng D2/D5 còn bản cũ; kết quả cổng chay sau (b) chưa ghi.
NGHI NGỜ:
- src/gio.js:22 sachTopping chỉ chặn so_phan ≤ 99, không theo topping_toi_da_phan; "Đặt lại" có thể mang so_phan vượt giới hạn POS hiện tại → POS trả
  TOPPING_SO_PHAN, mã không nằm trong MA_MON nên giỏ không đánh dấu dòng nào.
- CLAUDE.md §11 "khối mới có hien.<khối>" — doi_chieu_demo.md tự kết luận không cần; nên hỏi chủ quán.
- Đơn có hoa_don[]: Don.jsx:46 / TheoDoiDon.jsx:180 vẽ nguyên tờ POS (đã ghi Phát hiện); ca màn chỉ thử đơn KHÔNG có hoa_don.
- GioHang.jsx:38: dòng "Tên ×N" trong BangTien gắn ndDau('gio.tien') dù chứa tên món. Nhỏ.
- thu_KHTOPPING1.js:206 (C9) không liệt kê mon.top.gia và gio.top trong danh sách khoá phải có.
NGHIỆM THU: 21/23 mục có bằng chứng · mục thiếu: D4 (không có ảnh tô chỗ lệch; so_anh/truoc thiếu trang-mon-anh, gio-topping),
   D5 (thiếu HEAD ĐÃ KIỂM; kết quả cổng chay cuối không có trong trang_thai.md).
Đường tiền: dongGui (datDon.js:21-26) chỉ gửi { ma, so_phan }, không gửi giá. dist/: 0 tệp. K10 không tăng.
CHƯA SOÁT ĐƯỢC: phần Chromium của thu_KHTOPPING1 và dot_bien_tay.js (không chạy lại); --day-du bị cắt 300 s (proxy chặn anh.tuquyduong.test);
   POS thật có đưa topping vào hoa_don[] không; cổng chay.
BÀI HỌC: gộp dòng trùng phải trên CẢ giỏ (ca chung "khoaDong duy nhất sau mọi biến đổi giỏ"); lời cảnh báo lấy từ nguyên nhân gốc, không suy từ cờ gộp conBan;
   chữ POS dùng làm "phần" phải chịu được ký tự phân tách; trang_thai.md cập nhật ngay khi Câu hỏi đã giải.
```

## Vòng sửa 1 (commit 815041d) — mỗi lỗi một ca, đỏ trên bản trước vòng sửa (539925c: 150 đạt · 4 hỏng), xanh sau (154 · 0)
| Lỗi soát | Sửa | Ca thử (cong_cu/thu_KHTOPPING1.js) |
|---|---|---|
| 1 gộp chỉ dòng trước | `gio.js` `gopDong` — mọi dòng (sửa hay không) nối qua timDong trên phần đã duyệt → dòng sau trùng dòng sửa được gộp | "C4 boToppingKhongCon (soát vòng 1)": khoaDong duy nhất |
| 2 lời "Hết hàng" suy từ conBan | `GioHang.jsx` `monHet = coMenu && (!mon \|\| mon.con_hang === false)` | "C4 (soát vòng 1) món hết + topping cũng hết" (Chromium) + ca nguồn không dùng conBan |
| 3 nút có dấu phẩy | `gio.js` `viTriNut`: so các phần của nút liền nhau trong ghi chú; bỏ / thêm đủ các phần | "A3 nút ghi chú nhanh CÓ dấu phẩy" |
| 4 trang_thai cũ | mục này + Câu hỏi đã giải + HEAD ĐÃ KIỂM | — |
| D4 thiếu ảnh tô lệch | `so_anh/lech/` 5 ảnh (công cụ ở nháp, Chromium có sẵn) — xem `doi_chieu_demo.md` | — |
Nghi ngờ không sửa (ngoài phiếu / cần POS) → ## Phát hiện.

## /ra-soat vòng 2 (30.11, agent độc lập khác, soát commit 815041d) — báo cáo rút gọn
```
ĐẠT — LỖI TÌM ĐƯỢC: không có lỗi chặn.
K3: ca gộp + ca dấu phẩy đỏ trên 539925c, xanh sau vá (gio.js:101-104, :160-175); 37 đạt khớp SỐ CA. Ca regex GioHang (thu_KHTOPPING1.js:209) phần lớn là
    marker suông — hành vi chỉ ca trình duyệt đo (GitHub không chạy); nửa "topping mất → Hết hàng sai" không có ca hành vi.
K4: không còn chỗ cùng khuôn (chenDong / boDongDaGui / App.jsx themMon tìm trên cả giỏ; TrangMon dùng hàm chung; lich.js / TienIch.jsx tách phẩy là dữ liệu khác).
K5: giỏ cũ, chưa có menu, món không còn, loiPos, topping hết món còn, ghi chú > 200, nút không phẩy — đều đúng.
NGHI NGỜ (nhỏ): doiGhiChuNhanh bỏ lần ĐẦU thay vì mọi lần (ghi chú có chữ trùng); nút chỉ gồm ","; gopDong lặp logic themMon (nên dùng chung);
    monHet viết trong JSX → nên trả từ trangThaiDong để có ca thuần; topMat thoáng qua không hiện cảnh báo nhưng nút khoá.
BÀI HỌC: logic cảnh báo để trong JSX chỉ thử được bằng regex / trình duyệt → đưa vào hàm thuần; đổi cách so thì thêm ca chữ trùng.
```
Làm theo (commit d62bef0): `monHet` trả từ `trangThaiDong` (gio.js), GioHang chỉ đọc; ca regex thay bằng ca thuần "C4 trangThaiDong.monHet" (đỏ trên 539925c
KHÔNG cần trình duyệt); `themMon` dùng chung `gopDong`. Hai nghi ngờ chữ trùng / nút "," là dữ liệu POS khó gặp → không đổi (ghi ở đây).

## Chỗ vá → đột biến (D3, `node viec/KH-TOPPING-1/dot_bien_tay.js --trinh-duyet` → TẤT CẢ ĐỘT BIẾN BỊ BẮT, 22/22 — chạy lại 30.11 sau vòng sửa 2)
| Chỗ vá | Đột biến |
|---|---|
| `gio.js` khoaDong xếp topping theo mã | VS-SO-DONG-THEO-THU-TU-BAM |
| `datDon.js` dongGui chỉ gửi topping khi có | VS-GUI-TOPPING-RONG |
| `datDon.js` monDatLai mang topping | BV-DAT-LAI-BO-TOPPING |
| `App.jsx` datLai truyền topping | BV-DAT-LAI-APP-BO-TOPPING |
| `gio.js` giaHinhDung × số ly | VS-GIA-HINH-DUNG-QUEN-SO-LY |
| `menuLoc.js` duongAnhMon chặn "//" | VS-ANH-NHAN-HAI-GACH |
| `gio.js` ghép ghi chú ≤ 200 | VS-GHEP-GHI-CHU-VUOT-200 |
| `gio.js` GHI_CHU_TOI_DA 200 | BV-GHI-CHU-CON-100 |
| `menuLuu.js` giữ giới hạn | BV-MENU-LUU-BO-GIOI-HAN |
| `menuLoc.js` toiDaPhan chặn 99 | VS-GIOI-HAN-KHONG-CHAN-99 |
| `gio.js` topping hết → không bán | VS-TOPPING-HET-VAN-BAN |
| `GioHang.jsx` key khoaDong | BV-KHOA-REACT-CU |
| `TrangMon.jsx` null = không giới hạn | VS-GIOI-HAN-CUNG-3-KHI-NULL |
| `TrangMon.jsx` thẻ hết không bấm | VS-THE-HET-VAN-BAM-DUOC |
| `GioHang.jsx` HET_HANG mã topping → đánh topping, không đánh dòng | VS-HET-HANG-TOPPING-DANH-DONG-MON |
| `MonO.jsx` ảnh lỗi → biểu tượng | BV-ANH-LOI-KHONG-VE-BIEU-TUONG |
| `TrangMon.jsx` thêm giỏ mang topping | BV-THEM-VAO-GIO-BO-TOPPING |
| `TrangMon.jsx` nút ghi chú theo chữ trong ô | VS-NUT-GHI-CHU-KHONG-THEO-O |
| `MonO.jsx` ảnh phủ ô Menu | BV-ANH-POS-KHONG-PHU |
| `gio.js` boToppingKhongCon gộp trên cả giỏ (soát 1) | VS-GOP-CHI-DONG-TRUOC |
| `gio.js` viTriNut nút có dấu phẩy (soát 1) | VS-NUT-PHAY-TACH-RIENG |
| `gio.js` trangThaiDong.monHet theo chính món (soát 1/2) | VS-MON-HET-SUY-TU-TOPPING |
Tên đột biến: VS-SO-DONG-THEO-THU-TU-BAM, VS-GUI-TOPPING-RONG, BV-DAT-LAI-BO-TOPPING, VS-GIA-HINH-DUNG-QUEN-SO-LY, VS-ANH-NHAN-HAI-GACH, VS-GHEP-GHI-CHU-VUOT-200,
BV-GHI-CHU-CON-100, BV-MENU-LUU-BO-GIOI-HAN, VS-GIOI-HAN-KHONG-CHAN-99, VS-TOPPING-HET-VAN-BAN, BV-KHOA-REACT-CU, VS-GIOI-HAN-CUNG-3-KHI-NULL, VS-THE-HET-VAN-BAM-DUOC,
VS-HET-HANG-TOPPING-DANH-DONG-MON, BV-ANH-LOI-KHONG-VE-BIEU-TUONG, BV-DAT-LAI-APP-BO-TOPPING, BV-THEM-VAO-GIO-BO-TOPPING, VS-NUT-GHI-CHU-KHONG-THEO-O, BV-ANH-POS-KHONG-PHU, VS-GOP-CHI-DONG-TRUOC, VS-NUT-PHAY-TACH-RIENG, VS-MON-HET-SUY-TU-TOPPING.

## Phát hiện
- `hoa_don[]` (tờ hoá đơn POS dựng sẵn, `HoaDonKhach`) — hợp đồng v20 chưa ghi dòng topping có nằm trong `hoa_don` không. App vẽ nguyên tờ POS (không tự ghép), nên đơn
  có `hoa_don` hiện topping đúng như POS dựng. Đề nghị chat POS ghi rõ vào hợp đồng (loai dòng topping trong `hoa_don`).
- `canTuPos.js` dòng `don_chi_tiet` chưa liệt kê `don.mon[].topping` (phiếu C8 không đòi) — /kiemkhop không canh trường này.
- `npm test` chạy mọi bài trình duyệt tuần tự: ~20+ phút ở máy làm việc.
- (soát vòng 1) "Đặt lại" giữ `so_phan` của đơn cũ (chặn ≤ 99, `gio.js` sachTopping), không theo `topping_toi_da_phan` hiện tại; POS hạ giới hạn sau đó → POS trả
  `TOPPING_SO_PHAN`, App hiện lời POS nhưng không đánh dấu dòng (mã không trong `MA_MON`). Hiếm; đề nghị việc sau: kẹp so_phan theo giới hạn khi đặt lại, hoặc đánh dấu dòng.
- (soát vòng 1) `GioHang.jsx` BangTien: dòng "Tên ×N" gắn `ndDau('gio.tien')` (chỉ đường /admin lẽ ra `gio.mon`). Nhỏ, có từ trước việc này.
- (soát vòng 1) Ca màn Chi tiết đơn / Theo dõi đơn chỉ thử đơn KHÔNG có `hoa_don` (đơn có `hoa_don` vẽ nguyên tờ POS — xem Phát hiện đầu).
- (soát vòng 1) Ca C9 chưa liệt kê `mon.top.gia`, `gio.top` trong danh sách khoá phải có (kiemDanhMuc chung vẫn canh mọi khoá dùng trong màn).

## Kiểm lần cuối (30.11, HEAD b737d84 — sau khi chủ quán chốt không thêm hien.*; lượt này chỉ đổi trang_thai.md)
- `KHONG_TRINH_DUYET=1 npm test`: 70 đạt · 0 hỏng.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8c43c49^ HEAD viec/KH-TOPPING-1`: ✓ CỔNG CHẠY ĐẠT.
- `node tu_chay/cong.js tinh . 8c43c49^ HEAD viec/KH-TOPPING-1`: ✓ CỔNG TĨNH ĐẠT.
- Code (src/, cong_cu/) không đổi từ d62bef0 / 3e9dcd1 → số có Chromium ở mục dưới vẫn đúng.

## Kiểm lại (30.11, HEAD f9dcbd9 — sau (b) + vòng sửa 1, 2)
- `node cong_cu/thu_KHTOPPING1.js` (Chromium): 154 đạt · 0 hỏng · `KHONG_TRINH_DUYET=1`: 37 đạt · 0 hỏng.
- `node cong_cu/thu_KHADMIN1.js` (Chromium): 173 đạt · 0 hỏng · `KHONG_TRINH_DUYET=1`: 86. `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHMUA1b.js`: 53 đạt · 0 hỏng.
- `node kiem_tra_truoc_khi_giao.js --day-du` (có Chromium, dựng app): 73 đạt · 0 hỏng.
- `node viec/KH-TOPPING-1/dot_bien_tay.js --trinh-duyet`: TẤT CẢ ĐỘT BIẾN BỊ BẮT (22/22).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 8c43c49^ HEAD viec/KH-TOPPING-1`: ✓ CỔNG CHẠY ĐẠT (cần `git fetch --unshallow` trước — thu_KHND3e).
- `node tu_chay/cong.js tinh …`: chỉ ✗ [A19] trước khi ghi dòng HEAD ĐÃ KIỂM dưới.

## Kiểm (29.11)
- `node cong_cu/thu_KHTOPPING1.js` (Chromium 360 · 390 · 430): 148 đạt · 0 hỏng · `KHONG_TRINH_DUYET=1`: 34 đạt · 0 hỏng.
- `KHONG_TRINH_DUYET=1 npm test`: 70 đạt · 0 hỏng. `node kiem_tra_truoc_khi_giao.js --day-du` (có Chromium, dựng app): 73 đạt · 0 hỏng — K8 / K9 / K10 đạt (không tăng).
- `node viec/KH-TOPPING-1/dot_bien_tay.js --trinh-duyet`: TẤT CẢ ĐỘT BIẾN BỊ BẮT (19/19).
- `node tu_chay/cong.js tinh . 8c43c49^ HEAD viec/KH-TOPPING-1`: chỉ `✗ [A19]` (chưa ghi HEAD ĐÃ KIỂM — bình thường ở bước này).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay …`: ✗ [A11] × 2 (xem ## Câu hỏi); ✗ [A16] SỐ CA thu_KHMUA1 đã bổ sung.
- `public/sw.js` dòng 15 (khác miền → bỏ qua) và dòng 17 (`/api…` → bỏ qua): ảnh POS không qua sw.

## Nghiệm thu ↔ bằng chứng (đếm đủ từng mục)
| Mục | Bằng chứng |
|---|---|
| A1 | ca toppingCua · ghiChuNhanh · toiDaPhan (10 giá trị) · menuLuu giữ giới hạn · monChoTrang |
| A2 | ca khác thứ tự = 1 dòng · khác so_phan = 2 dòng · docGio giỏ cũ / topping xấu / > 10 · chenDong + boDongDaGui · boTopping · nguồn key={khoaDong(d)}, không so tay |
| A3 | ca GHI_CHU_TOI_DA 200 · ghép / bỏ / chạm 200; màn: chạm nút → ô "Ít đá, Ít ngọt", chạm lại bỏ |
| A4 | ca giaHinhDung (hạng, × số ly) · hangTopCua Giờ vàng; màn: nút 61.500đ → 123.000đ |
| B1 | ca dongGui; màn: thân POST /don có topping, dòng không topping không có khoá |
| B2 | ca docBaoGia / docDon giữ topping, sai dạng → [] |
| B3 | ca loiTheoCode 3 mã + danh mục; màn: HET_HANG mã topping → lời POS + "Táo đỏ", giỏ đánh đúng topping, không "Hết hàng" dòng món |
| B4 | ca monDatLai; màn: "Đặt lại" mang Táo đỏ ×2, bỏ topping cũ |
| C1 | màn 360/390/430: 6 thẻ, hết mờ không bấm, ×1 → ×3, + mờ ở 3, − về 0 bỏ chọn, ảnh thẻ Quế hoa từ món topping, góc "4 phần · +21.000đ"; null → ×5 không mờ |
| C2 | màn: 4 nút đúng thứ tự, bật / tắt theo chữ trong ô, xoá tay → tắt; POS cũ không nút |
| C3 | màn: giá nút; thêm giỏ → dòng TD×3 KT×1 "Ít đá" 2 ly; cùng món khác topping → 2 dòng |
| C4 | màn: "+ Táo đỏ ×3 · Kỳ tử ×1" rồi "“Ít đá”"; HET_HANG → "Hết Táo đỏ" + "Bỏ topping này", nút Tiếp tục khoá, bỏ → gộp 1 dòng 3 ly; con_hang false → "Hết Tuyết Yến"; mã không còn → bỏ + chữ nhắc; ca trangThaiDong / boToppingKhongCon |
| C5 | màn: Thanh toán "+ Táo đỏ ×2 10.000đ"; Chi tiết đơn + Theo dõi đơn có dòng topping (khi không có hoa_don) |
| C6 | ca duongAnhMon 7 dạng; màn: ảnh POS Menu / Trang món (một ảnh) / Giỏ, phủ ô, alt, z-index trên khung; 404 → biểu tượng; nguồn lazy / decoding / cover / center; sw.js băm không đổi |
| C7 | màn: món nhom "topping" là prod-card thường có ảnh |
| C8 | ca canTuPos topping + menu_sp; thu_KHKHOP1 xanh |
| C9 | ca 10 khoá sửa được + chỉ đường menu.mon + kiemDanhMuc sạch; mọi chữ mới có `data-nd` (doi_chieu_demo.md liệt kê khoá) |
| D1 | thu_KHTOPPING1 đỏ trên gốc (bang_chung_do.txt), xanh sau vá |
| D2 | KHMUA1 / KHMUA1b / KHADMIN1 sửa đúng ca + hai ca thuần (b) đỏ trên gốc (mục trên); cổng không còn A11 |
| D3 | 19 đột biến, đủ 10 loại phiếu kể |
| D4 | so_anh/truoc + so_anh/sau + so_anh/lech (ảnh tô chỗ lệch), doi_chieu_demo.md |
| D5 | mục Kiểm (30.11): cổng `chay` ĐẠT + dòng HEAD ĐÃ KIỂM cuối tệp |
| D6 | chủ quán thử tay sau gộp (POS thật): (1) POS cài 1 topping cho 1 món + 2 nút ghi chú nhanh + 1 ảnh món; (2) App mở món đó: chọn topping ×2, chạm "Ít đá", thêm giỏ — ảnh hiện ở Menu / Trang món / Giỏ; (3) đặt đơn QR nhỏ → quầy thấy đúng topping + ghi chú |

## Báo cáo 7 mục (30.11)
1. **VIỆC** — KH-TOPPING-1: topping theo món + nút ghi chú nhanh (v20) + ảnh món POS (v21) ở Menu / Trang món / Giỏ / Thanh toán / Đơn. Lượt này: làm phương án (b)
   chủ quán chọn cho A11, soát độc lập 2 vòng, vá 3 lỗi soát bắt.
2. **ĐÃ SỬA** (lượt này) — `cong_cu/thu_KHADMIN1.js`, `thu_KHMUA1b.js`: hai ca thuần đỏ trên gốc (b). `src/gio.js`: `gopDong` (gộp dòng trùng trên cả giỏ; themMon dùng chung),
   `viTriNut` (nút ghi chú nhanh có dấu phẩy), `trangThaiDong.monHet`. `src/pages/GioHang.jsx`: lời "Hết hàng" theo `monHet`. `so_anh/lech/` 5 ảnh tô lệch. 3 đột biến mới.
3. **BÀI THỬ** — thu_KHTOPPING1 154 · 0 (Chromium) / 37 · 0 (không trình duyệt; bản trước vá 34 · 3); KHADMIN1 173 / 86; KHMUA1b 53; `--day-du` 73 · 0;
   đột biến 22/22; cổng `chay` ĐẠT, cổng `tinh` ĐẠT.
4. **ĐÃ RÀ K4** — gộp dòng: chenDong / boDongDaGui / themMon / App.jsx datLai đều qua timDong trên cả giỏ; ghi chú nhanh: TrangMon chỉ gọi hàm chung; cảnh báo suy từ cờ
   gộp: không còn chỗ nào (grep `conBan` src/pages, src/components). lich.js / TienIch.jsx tách phẩy là dữ liệu khác.
5. **CHƯA KIỂM** — POS thật (D6 chủ quán thử tay sau gộp); topping trong `hoa_don[]` của POS; "Đặt lại" khi POS hạ giới hạn phần (Phát hiện). Câu hỏi `hien.*` đã giải (chủ quán: không thêm).
6. **GIT** — nhánh `viec/KH-TOPPING-1`, đã đẩy; chưa mở PR (chủ quán gộp).
7. **BÀI HỌC** —
   - KHOÁ (đã làm, trong Phạm vi): logic cảnh báo / gộp đưa về hàm thuần ở gio.js để cổng GitHub (không trình duyệt) đo được hành vi — ca "C4 trangThaiDong.monHet".
   - NGUYÊN TẮC (đề xuất KHUON_LOI.md, ngoài Phạm vi): "Hàm gộp dòng phải gộp trên CẢ danh sách, không gộp dần một chiều trong reduce — Đã gây: KH-TOPPING-1 boToppingKhongCon
     · Dấu hiệu: reduce gọi hàm tìm trên phần đã duyệt · Chặn: ca 'khoaDong duy nhất sau mọi biến đổi giỏ'". Và "chữ POS dùng làm phần phải chịu được ký tự phân tách".
   - KHOÁ đề xuất (khung tu_chay, đóng băng tới khai trương): bộ kiểm báo khi trang_thai.md còn `## Câu hỏi` đã được trả lời mà chưa chuyển sang "đã giải".
   - BỎ: kho nông làm thu_KHND3e đỏ — đã biết, mỗi máy mới `git fetch --unshallow` (một dòng lý do: khung đóng băng).
   - Người gác chặn: python3 / for / until (B-CHUONGTRINH), git worktree (GIT-LENH), chạy bài chưa commit (B-BIMAT-CHU vì có chữ TOKEN) → làm bằng Edit + commit trước khi chạy.

HEAD ĐÃ KIỂM: b737d84
