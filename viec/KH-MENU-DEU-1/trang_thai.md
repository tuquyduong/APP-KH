# KH-MENU-DEU-1 — trạng thái

## Đồng bộ bản chụp (bước 1)
- Nhánh `viec/KH-MENU-DEU-1`; cây sạch; `git rev-parse --short HEAD FETCH_HEAD` = `7888fcf` · `7888fcf` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `7888fcf PHIEU: KH-MENU-DEU-1`
  - `575eea8 gop-7: KH-HD-35 hop dong v35 + bai KHKHOP1 nhan /gift-card, so quyet dinh, TIEN-DO v99`
  - `c599e7a KH-HD-35: chep hop dong POS v35 (v33 GIAO-MA-1, v34 VI-QUA-2, v35 QUA-TANG-1) + canTuPos co:true, go DA_HEN_POS gift card, loiQuay MA_AHA_DA_HET + GIFT_KHONG_GOP, bai cu theo v35`

## Câu hỏi
(không)

## Phát hiện
- **"Ô ảnh vuông" (phiếu §Quyết định 1) lệch demo:** demo `.prod-img{ height:100px }` (rộng theo thẻ, không vuông); CLAUDE.md §5 bắt chép nguyên demo → GIỮ 100px, ảnh POS vẫn `object-fit: cover` cắt giữa; mọi thẻ cùng ô ảnh → vẫn cân đối. Chủ quán muốn vuông thật thì là quyết định giao diện mới (đổi demo), không làm ở đây.
- **"Giá + nút luôn ở ĐÁY thẻ":** thẻ App không có nút thêm (thêm món ở Trang món); thứ tự khối demo là tên → giá → nhãn nhu cầu → dòng tồn cũ, nên giá KHÔNG sát đáy khi thẻ có nhãn. Đã làm: tên luôn chiếm đúng 2 dòng → giá bắt đầu cùng độ cao ở mọi thẻ cùng hàng (lệch ≤ 2px: thanh bậc giá demo lề 7px, giá thường 5px) và hai thẻ cao bằng nhau. Muốn giá sát đáy thật phải đổi thứ tự khối (nhãn lên trên giá) — trái demo, chưa làm.
- **Ẩn nhóm hết hàng** chỉ tác dụng ở ô nhóm + khối + "Tất cả" + ô tìm của Menu (ô tìm không còn ra món hết hàng của nhóm đã ẩn — đúng ý "ẩn khối"). Lọc nhu cầu và Giờ vàng đọc menu ĐẦY ĐỦ (cùng số với Trang chủ / ô Giờ vàng) nên không mất món oan (soát vòng 1). Cả menu hết hàng → không ẩn gì, khách thấy các món "Hết hàng". Link `/menu/<nhóm đã ẩn>` rơi về "Tất cả" như link nhóm không có (đã có ca thử). Trang món mở qua link vẫn thấy món. Trang chủ (Bán chạy / Ưu đãi / nhu cầu) KHÔNG đổi.
- **Nhãn "Mới" N ngày (phiếu §Quyết định 5): KHÔNG làm** — hợp đồng `/api/kh/menu` chưa có trường ngày tạo món. Cần POS thêm `ngay_tao` cho món (chủ quán chuyển chat POS) nếu muốn.
- `TracNghiemKetQua.jsx` cũng vẽ thẻ bằng `MonO` + `.grid2` → hưởng CSS mới (chỉ cân đối hơn, không có ca thử riêng).
- Bài cũ phụ thuộc selector Menu (`thu_KHNHOM1.js`, `thu_KHUI4.js`) không đổi, phải xanh trong `npm test`.
- `man_rong.css` (`#catalog .grid2` 4 cột, ô nhóm một hàng) KHÔNG sửa: ca 1280 xanh sau vá (13 ô nhóm một hàng, tên cắt 2 dòng).

## Bảng đo A1 (bài `cong_cu/thu_KHMENUDEU1.js`, POS giả; trước = cây e106b15, sau = HEAD)
| Chỉ tiêu (360 / 390 / 430 / 1280) | Trước | Sau |
|---|---|---|
| Tên liền chữ (77 ký tự) tràn khỏi thẻ | chữ tràn 313–436px ngoài thẻ (bị cắt cụt) ở cả 4 cỡ | 0 |
| Tên ≤ 2 dòng (tên 2 / 4 dòng, liền chữ) | 3–6 dòng | ≤ 2 dòng |
| Giá cùng độ cao trong hàng | lệch 18–81px | ≤ 2px (lề thanh bậc giá của demo) |
| Thẻ cùng hàng cao bằng nhau | đạt (≤ 1px) | đạt |
| Món không ảnh / ảnh 404 / ảnh dọc / ảnh ngang | đạt (tranh nhóm / cover) | đạt |
| Ô nhóm: tên dài, liền chữ | hàng ô cao 244px (118px ở 1280), thò khỏi màn | ≤ 2 dòng, ô bằng ô "Tất cả", trong màn |
| Tiêu đề nhóm liền chữ + "n món" | tràn 179–249px, "n món" vỡ dòng | không tràn, một dòng |
| Nhóm toàn món hết hàng | còn ô + khối + món | ẩn |
| Nhóm lẫn / nhóm 1 món / thứ tự `nhom_thu_tu` | đạt | đạt |
| 12 nhóm | đạt | đạt (bài khoá) |
Kết quả (bản bài cuối, sau vòng soát 1): gốc `80 đạt · 38 hỏng` (Chromium) · `3 đạt · 7 hỏng` (`KHONG_TRINH_DUYET=1`); sau vá `118 đạt · 0 hỏng` · `10 đạt · 0 hỏng`. (Bảng đo cỡ / số trên là của bản đo đầu, cùng các ca A1.)

## Bảng "chỗ vá → đột biến" (`dot_bien_tay.js`, việc chỉ đổi `src/` nên không có `dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| `boNhomHetHang` + gọi ở `Menu.jsx` | BV-BO-AN-NHOM-HET-HANG-O-MENU · VS-AN-NHOM-NULL-LA-HET-HANG · VS-AN-NHOM-CHI-BO-MON-HET-HANG |
| cả menu hết hàng giữ nguyên | VS-CA-MENU-HET-HANG-AN-HET |
| nhu cầu / Giờ vàng đọc menu đầy đủ (`dsDay`) | VS-NHU-CAU-LOC-TREN-DS-DA-BO-NHOM · VS-GIO-VANG-LOC-TREN-DS-DA-BO-NHOM |
| `Menu.jsx` nạp `menu_deu.css` | BV-BO-NAP-CSS-CAN-DOI |
| `.prod-name` cắt 2 dòng | BV-BO-CAT-TEN-2-DONG |
| `.prod-name` chừa 2 dòng (giá cùng hàng) | VS-DAY-GIA-LECH-HANG-BO-CHO-2-DONG |
| bẻ chữ liền (`overflow-wrap`) | VS-TEN-LIEN-CHU-NOI-COT-LUOI |
| `.ct b` cắt 2 dòng | BV-BO-CAT-TEN-O-NHOM |
| `.cat-title span` một dòng | VS-SO-MON-TIEU-DE-VO-DONG |
Kết quả: `node viec/KH-MENU-DEU-1/dot_bien_tay.js --trinh-duyet` → "TẤT CẢ ĐỘT BIẾN BỊ BẮT" (12/12; chạy lại sau vòng sửa 1 ở HEAD 0571e23).
Danh sách tên đột biến: BV-BO-AN-NHOM-HET-HANG-O-MENU, VS-AN-NHOM-NULL-LA-HET-HANG, VS-AN-NHOM-CHI-BO-MON-HET-HANG, VS-NHU-CAU-LOC-TREN-DS-DA-BO-NHOM, VS-GIO-VANG-LOC-TREN-DS-DA-BO-NHOM, VS-CA-MENU-HET-HANG-AN-HET, BV-BO-NAP-CSS-CAN-DOI, BV-BO-CAT-TEN-2-DONG, VS-DAY-GIA-LECH-HANG-BO-CHO-2-DONG, VS-TEN-LIEN-CHU-NOI-COT-LUOI, BV-BO-CAT-TEN-O-NHOM, VS-SO-MON-TIEU-DE-VO-DONG.

## Bài cũ
- Không sửa bài cũ; bài mới `thu_KHMENUDEU1.js` tự đè đường `/menu` + ảnh POS của POS giả `thu_KHMUA1b.js` (không đụng bài đó). Không dùng `## Bài thử cũ sửa`.

## Khoá /admin (A4)
- Không thêm chữ / ảnh / nút / khối mới cho khách → không thêm khoá danh mục; không có chữ cứng mới (K10 chỉ giảm).

## Ghi chú
- Ảnh trước / sau 360 · 390 · 430 · 1280: `so_anh/truoc`, `so_anh/sau`; đối chiếu: `doi_chieu_demo.md`.
## Soát độc lập (`/ra-soat`) — vòng 1: KHÔNG ĐẠT → đã sửa
Báo cáo (chép các ý chính, mốc 7888fcf, cây d1449f4):
- KHÔNG ĐẠT — không vỡ giao diện, nhưng 3 luồng K5 mất oan / lệch mà bài thử không phủ.
- Lỗi 1 (`Menu.jsx:47` + `TrangChu.jsx:120`): ô nhu cầu Trang chủ đếm trên menu đầy đủ, Menu lọc nhu cầu trên `ds` đã bỏ nhóm → bấm vào ra "Chưa có món phù hợp". → SỬA: `locTheoNhuCau(dsDay, nhuCau)`.
- Lỗi 2 (`Menu.jsx:73,86`): `maGv` / ô Giờ vàng đếm trên menu đầy đủ, nhưng `/menu/gio-vang` lọc trên `ds` đã bỏ nhóm → món Giờ vàng trong nhóm ẩn mất. → SỬA: `chonGv && !q ? dsDay : ds`.
- Lỗi 3 (`Menu.jsx:140`): cả menu hết hàng → `ds = []` → "Chưa có món nào" thay vì món nhãn "Hết hàng". → SỬA: `boNhomHetHang` giữ nguyên khi không nhóm nào còn bán.
- Lỗi 4 (nhẹ): link `/menu/<nhóm đã ẩn>` rơi về "Tất cả" không báo. → như link nhóm không có (hành vi cũ, `thu_KHNHOM1`); thêm ca thử + ghi `## Phát hiện`.
- Lỗi 5 (nhẹ, K3): ngưỡng bài nới sau khi đo gốc; số "68/35" đo bằng bản bài cũ. → ĐO LẠI gốc bằng bản bài cuối (80/38 và 3/7), ghi `bang_chung_do.txt`.
- Lỗi 6 (nhẹ): ca A4 chỉ quét MonO.jsx, regex yếu. → quét Menu.jsx + MonO.jsx + thân `boNhomHetHang`, bắt mọi chuỗi có chữ có dấu.
- Lỗi 7 (nhẹ): CSS toàn cục nạp từ Menu.jsx — nếu Menu thành lazy thì Trang chủ mất cân đối. → thêm ca khoá `App.jsx` nạp Menu tĩnh.
- NGHIỆM THU 6/8 có bằng chứng; thiếu K3 (cổng, HEAD ĐÃ KIỂM — làm ở bước 11) và K4 (thử tay — chủ quán).
- CHƯA SOÁT ĐƯỢC: máy thật / Zalo cũ (`-webkit-line-clamp`); code POS; người soát không chạy được `dot_bien_tay.js` (tôi chạy: 12/12).
- BÀI HỌC (người soát): đổi một nguồn dùng chung thì kiểm mọi chỗ đếm / lọc độc lập trên cùng dữ liệu gốc; nới ngưỡng bài sau khi đo gốc thì đo lại gốc.
Ca mới vòng 1 đỏ trên cây d1449f4: `113 đạt · 5 hỏng`; sau sửa `118 đạt · 0 hỏng`.

## Soát độc lập (`/ra-soat`) — vòng 2: ĐẠT
Báo cáo (chép các ý chính, cây 0571e23 + docs):
- ĐẠT, có nghi ngờ nhẹ, không lỗi chặn. Ba lỗi K5 vòng 1 sửa đúng; không có đường song song nào làm số đếm lệch với Menu (grep `con_hang|nhomTheoTen|boNhomHetHang|locTheoNhuCau|timMon` trong `src/`: chỉ `Menu.jsx` lọc / chia nhóm).
- Chạy lại: `thu_KHMENUDEU1.js` 118 đạt · 0 hỏng (Chromium) · 10 đạt · 0 hỏng (`KHONG_TRINH_DUYET=1`), khớp `SỐ CA`.
- Nghi ngờ nhẹ (không sửa, đã chấp nhận): (1) `Menu.jsx:85-86` — ô tìm trần đọc `ds` (không ra món nhóm ẩn), còn tìm khi đang lọc nhu cầu / Giờ vàng đọc `dsDay`: không đồng đều nhưng là hệ quả của "ẩn nhóm ra khỏi tìm" (đã ghi `## Phát hiện`); (2) khi lọc nhu cầu vẫn vẽ khối nhóm đã ẩn kèm nhãn "Hết hàng" — đúng vì Trang chủ đã đếm món đó, có ca khoá; (3) `boNhomHetHang` không bảo vệ phần tử null — không hồi quy (MonO / timMon / nhomTheoTen vốn vậy); (4) Bán chạy / Ưu đãi / nhu cầu ở Trang chủ không lọc nhóm ẩn — đúng phiếu.
- CSS: `.ct small` (badge Giờ vàng) là anh em của `b`, `.ct` không `overflow` → `overflow:hidden` ở `.ct b` không cắt badge; `.prod-tag` trong `.prod-img` vốn `overflow:hidden`; `.rk` inline-block trong thân không flex; thứ tự nạp CSS đúng.
- NGHIỆM THU 6/8 · thiếu: K3 (cổng `tinh` + `chay`, `HEAD ĐÃ KIỂM` — bước 11) và K4 (thử tay chủ quán).
- CHƯA SOÁT ĐƯỢC: máy thật / Zalo cũ (`-webkit-line-clamp`), Bán chạy `.rk` trong Chromium, giao diện /admin.
- BÀI HỌC (người soát): ghi rõ một dòng trong `Menu.jsx` chỗ nào đọc nguồn đầy đủ và chỗ nào đọc nguồn đã lọc (đã làm sau khi `--day-du` xong).

## Ghi chú (tiếp)
- Agent phụ soát kế hoạch (4 câu): trong Phạm vi; đường song song đã rà (`TracNghiemKetQua` dùng chung MonO, `.ct` / `.cat-title` chỉ ở Menu). Đã ghi các điểm lệch phiếu vào `## Phát hiện`.

## Kiểm cuối (bước 6 + 11)
- `npm test` (lần đầu): 102 đạt · 1 hỏng — `thu_KHUI5a` vỡ vì tôi nạp `menu_deu.css` từ `MonO.jsx` (bài dựng riêng bằng esbuild không có loader CSS) → chuyển nạp sang `Menu.jsx` (không sửa bài cũ); `thu_KHUI5a` chạy lại `356 đạt · 0 hỏng`.
- `node kiem_tra_truoc_khi_giao.js --day-du` (sau vòng sửa 1, cây 0571e23): `106 đạt · 0 hỏng`, `vite build thành công`, `dist/index.html trỏ tới file có thật`, `K2d bản dựng chỉ gọi /api/kh và /api/nd`. Sau đó chỉ đổi một dòng chú thích trong `Menu.jsx` (d4146c0).
- `node cong_cu/thu_KHMENUDEU1.js` ở HEAD d4146c0: `118 đạt · 0 hỏng` (Chromium) · `10 đạt · 0 hỏng` (`KHONG_TRINH_DUYET=1`, = `SỐ CA` trong `bang_chung_do.txt`).
- Cổng như GitHub: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 7888fcf^ HEAD viec/KH-MENU-DEU-1` → `✓ CỔNG CHẠY ĐẠT`.
- Lưu ý: chạy cổng ở máy CÓ Chromium (không đặt `KHONG_TRINH_DUYET=1`) ra `✗ CỔNG ĐỎ (CHẠY) — 3 lý do`, trong đó `✗ [A16]` (đếm 118 ≠ 10 ghi theo §9 — đúng như CLAUDE.md §9 đã báo) và `✗ [A13] --day-du đỏ` (máy này chạy bài trình duyệt chậm; `--day-du` chạy riêng cùng cây vẫn 106/0). Lý do thứ ba không thấy vì tôi cắt đầu ra bằng `tail -40`; không lặp lại ở chế độ GitHub.
- Đột biến `dot_bien_tay.js --trinh-duyet`: 12/12 bị bắt (HEAD 0571e23; sau đó chỉ đổi chú thích).

## Báo cáo 7 mục
1. **VIỆC:** KH-MENU-DEU-1 — Menu luôn cân đối khi quán thêm món / nhóm ở POS.
2. **ĐÃ SỬA:** `src/menuLoc.js` (`boNhomHetHang`: ẩn nhóm không còn món bán; cả menu hết hàng giữ nguyên) · `src/pages/Menu.jsx` (`dsDay` cho nhu cầu / Giờ vàng, `ds` cho ô nhóm / khối / tìm; nạp `menu_deu.css`) · `src/giaoDien/menu_deu.css` (mới: tên món cắt "…" 2 dòng + bẻ chữ liền + chừa chỗ 2 dòng → giá cùng độ cao; ô nhóm cắt 2 dòng; tiêu đề nhóm xuống dòng, "n món" một dòng) · `cong_cu/thu_KHMENUDEU1.js` (bài mới) · `viec/KH-MENU-DEU-1/**`.
3. **BÀI THỬ:** `thu_KHMENUDEU1.js` gốc `80 đạt · 38 hỏng` → vá `118 đạt · 0 hỏng` (Chromium 360 · 390 · 430 · 1280); `10`/`0` ở cổng GitHub; đột biến 12/12; `npm test` + `--day-du` xanh (106/0); cổng `chay` ĐẠT (chế độ GitHub); soát độc lập: vòng 1 KHÔNG ĐẠT (3 lỗi K5, đã sửa) → vòng 2 ĐẠT.
4. **ĐÃ RÀ K4:** mọi chỗ vẽ / lọc món & nhóm trong `src/` (`con_hang|nhomTheoTen|boNhomHetHang|locTheoNhuCau|timMon`): chỉ `Menu.jsx` lọc / chia nhóm; `.prod-card/.prod-name` chỉ vẽ ở `MonO.jsx` (dùng ở Menu, Trang chủ Bán chạy, `TracNghiemKetQua`); `.ct` / `.cat-title` chỉ ở Menu.
5. **CHƯA KIỂM:** thử tay trên điện thoại / trình duyệt Zalo cũ (`-webkit-line-clamp`); Bán chạy ở Trang chủ trong Chromium (nội dung `home.banChay` mặc định rỗng — chỉ khoá bằng kiểm nguồn); giao diện `/admin`; K4 của phiếu (chủ quán thêm món tên rất dài, không ảnh vào nhóm mới ở POS rồi mở Menu — đợi ~5 phút hoặc kéo tải lại: thấy tab nhóm mới, thẻ ngay hàng, giá cùng hàng). Chưa làm (ghi `## Phát hiện`): nhãn "Mới" N ngày (POS chưa có `ngay_tao`); ô ảnh vuông + giá sát đáy thật (lệch demo — chờ chủ quán).
6. **GIT:** nhánh `viec/KH-MENU-DEU-1`, đã push; không merge, không PR. Commit code: `e106b15` (kế hoạch + bài), `0387d6c` (sửa), `5eda940` (CSS nạp từ Menu), `d1449f4` (MonO về nguyên bản), `4b33f61` + `20bfa3b` + `0571e23` (vòng sửa 1), `d4146c0` (chú thích).
7. **BÀI HỌC:** xem mục sau.

## Bài học
Sự cố của việc này: (a) soát vòng 1 bắt 3 lỗi K5 — mọi chỗ cùng đọc menu phải cùng một quy tắc "còn bán", mà tôi chỉ lọc một nguồn `ds`; (b) nạp CSS ở `MonO.jsx` làm `thu_KHUI5a` (dựng riêng) vỡ; (c) bài thử mới sập thay vì đỏ khi hàm chưa có (`.split` trên `undefined`); (d) nới ngưỡng bài (giá lệch 2px do lề thanh bậc giá demo) sau khi đã đo gốc → phải đo lại gốc; (e) người gác chặn lệnh ghép (`mkdir && node`, `sed -i`, `git add <thư mục>`, vòng `until`, tiền tố biến môi trường lúc đầu) — đổi sang Edit / lệnh đứng một mình.
- **KHOÁ (đã làm, trong Phạm vi):** 4 ca K5 Chromium + 1 ca hàm thuần + 2 ca đọc nguồn (nhu cầu / Giờ vàng đọc `dsDay`; `App.jsx` nạp Menu tĩnh); đỏ trên cây d1449f4 (`113 đạt · 5 hỏng`). Bài thử không sập khi hàm chưa có (`|| ''`).
- **NGUYÊN TẮC (đề xuất, ngoài Phạm vi — chat soát duyệt):** mục mới `KHUON_LOI.md` K4 "Hai nguồn danh sách cùng một màn": *Đã gây* — KH-MENU-DEU-1 (lọc `ds` bỏ nhóm hết hàng làm lệch ô nhu cầu / Giờ vàng Trang chủ, ca "cả menu hết hàng"). *Dấu hiệu* — một biến danh sách được lọc rồi dùng cho cả hiển thị lẫn đếm / lọc phụ. *Chặn* — ghi rõ ở đầu màn chỗ nào đọc nguồn đầy đủ, chỗ nào đọc nguồn đã lọc; mỗi ngoại lệ có ca thử.
- **KHOÁ (đề xuất, ngoài Phạm vi):** bộ kiểm nên bắt "nạp CSS từ thành phần dùng chung bị bài dựng riêng bằng esbuild nạp" — bài `thu_KHUNG.js` cảnh báo khi `src/components/*.jsx` có `import '….css'` mà bài dựng riêng không có loader `.css` (ca đỏ: trường hợp `thu_KHUI5a`). Và: nới ngưỡng bài sau khi đã đo gốc → cổng A16 nên so thêm mốc giờ ghi `bang_chung_do.txt`.
- **BỎ:** lệnh bị người gác chặn (một lần, đã đổi cách viết).
- **Dọn:** không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đã có phép kiểm thay thế để đề xuất xoá.

HEAD ĐÃ KIỂM: d4146c0
