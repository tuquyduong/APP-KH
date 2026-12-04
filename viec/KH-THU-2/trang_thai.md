# KH-THU-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (03.12.2026)
- Nhánh: `viec/KH-THU-2` (đúng). Cây sạch lúc mở (không dòng sửa dở).
- `git fetch origin viec/KH-THU-2`: HEAD = FETCH_HEAD = `d3591b3` (bằng nhau, không kéo).
- Kho mở ở dạng nông (`is-shallow-repository` = true) → `git fetch --unshallow` (chỉ tải thêm lịch sử; cần để chép dữ kiện KH-ND-3e vào tệp mẫu A1). Sau đó `false`.
- `git log --oneline -3`:
  - `d3591b3 PHIEU: KH-THU-2`
  - `0393fdd TIEN-DO: mo lan A (chu quan 03.12 13:02, thu POS 03122026): KH-CAI-1 + KH-THU-2 + KH-CHU-MA-1 + KH-SUA-2 (Sonnet), KH-UI-4 (Opus); quyet dinh 03.12`
  - `c9bcaf1 TIEN-DO: mo KH-IOS-WEB-4 (Sonnet: chua vung tai tho phia tren trong App iPhone - bien CSS --an-tren, web khong doi; gop toi CN 06.12 cung WEB-1); quyet dinh 03.12`
- Commit `PHIEU: KH-THU-2` có trong lịch sử (d3591b3).

## Tiến độ (03.12.2026)
- Bài thử đỏ trước: `thu_KHTHU2.js` trên code chưa sửa = 1 đạt · 6 hỏng (`bang_chung_do.txt`). Sau vá: 7 đạt · 0 hỏng.
- A1: `thu_KHND3e.js` B1 đọc `cong_cu/mau/KHND3e_datDon_goc.js.txt` (chép từ commit `fe752c3` "PHIEU: KH-ND-3e") + `..._cuoi.js.txt` (commit `078c02c` "KH-ND-3e: …" cuối đụng datDon.js).
  Dòng bỏ / thêm so bằng hiệu tập dòng (bỏ dòng trắng) thay cho `git diff -U0`; ý nghĩa ca giữ nguyên; số ca 24 (KHONG_TRINH_DUYET=1) / 43 (Chromium), không giảm.
- A2: rà `cong_cu/thu_*.js` + tệp nạp (56 tệp): chỉ `thu_KHND3e.js` có lời gọi git (5 chỗ: `git log` ×2, `git diff`, `git show` ×2). Không tệp nào khác gọi git / đọc `.git`. Danh sách đã sửa: `thu_KHND3e.js`.
- A3: `thu_KHMUA1b.js` có hàm `cssNhuApp()` (esbuild tự gom CSS qua `metafile`, `url(/anh|/fonts…)` tuyệt đối giữ `external`), xuất ra; `dungMay` dùng nó, bỏ `cssTron` + đọc tay `main.jsx`.
  Khung tự dựng App tương tự đã rà (xem Phát hiện): chỉ `thu_KHMUA1b.dungMay` (và các bài `require` nó: BAO1, GD1, HUY1, MK1, MUA1c, MUA2, MUA3, MUA4, NAP2, ND3e, NHOM1, SOHD1, SUA1, TOPPING1, TT1) hưởng khung chung.
- A4: các bài cũ XANH có Chromium: `thu_KHND3e` 43 đạt · `thu_KHMUA1b` 260 đạt · `thu_KHMK1` 208 đạt (trước vá 208 đạt). Không ca nào bị bỏ / nới.
  Ảnh `thu_KHMK1` (LUU_ANH_DIR) so cây gốc ↔ cây vá: `pin-bat-buoc_360.png`, `pin-bat-buoc_390.png` ĐỔI THẬT (trước thiếu `vi_tien.css` — khối "Số dư mới / Đã nạp … vào ví" trần chữ,
  nay có thẻ số dư + huy hiệu như App thật); `pin-bat-buoc_430.png` đổi cùng lý do (cây gốc chạy hai lần cho hai ảnh 430 khác nhau — nhiễu kết xuất, không kết luận từng điểm ảnh).
  Các ảnh còn lại (`dn-*`, `tai-khoan_*`): hai lần chạy CÂY GỐC đã khác nhau từng điểm ảnh (nhiễu kết xuất nền mờ) và nhìn bằng mắt giống nhau → không do CSS; `mat-khau-pin_*` bằng nhau từng byte.
- A4 (vòng sửa 1, đủ MỌI bài `chup(` dùng `dungMay`): chạy tuần tự 15 bài (BAO1, GD1, HUY1, MUA1b, MUA1c, MUA2, MUA3, MUA4, NAP2, ND3e, NHOM1, SOHD1, SUA1, TOPPING1, TT1) với `LUU_ANH_DIR` trên cây gốc (`git archive d3591b3`) và cây vá; cả 15 XANH ở cây vá, số ca bằng cây gốc
  (ND3e 41 + 2 hỏng trên gốc không có `.git` → 43 đạt trên vá). 146 ảnh, so điểm ảnh bằng PIL (lệch > 24/255 ở ≥ 0,05% điểm): 119 giống; 27 ảnh đổi vì "trước thiếu CSS của trang":
  - `theodoi-qr-{360,390,430}`, `theodoi-viqr-{360,390,430}`, `theodoi-v7-may-khac-390` (≈19%): trước thiếu `the_qr.css` / `vi_tien.css` / `the_hang.css` của Theo dõi đơn (thẻ QR trần chữ → nay có khung vàng, logo, số tiền) — xem bằng mắt `theodoi-qr-390`.
  - `gio-topping_{360,390,430}`, `gio-het-topping_390`, `giohang-giam-390` (≈8%): trước thiếu `gio_xoa.css` + `voucher.css` của Giỏ hàng (nút × xoá, dòng "1 mã / đơn") — xem bằng mắt `gio-topping_390`.
  - `bao-trangchu_{360,390,430}` + `bao-trangchu-360` (7–13%), `gd1-trang-chu_{360,390,430}` (0,3–2,5%): Trang chủ — trước thiếu `bao_don.css` / `ke_hoach.css` / `dai_quang_cao.css` (import trong DaiNhacViec / TrangChu / DaiQuangCao).
  - `thanhtoan-nho-cong-tac_{360,430}`, `thanhtoan-vi-qr-{360,390,430}`, `thanhtoan-vi-thieu_{360,390,430}` (≈0,2%): Thanh toán — trước thiếu `voucher.css` / `vi_tien.css` (thanh_toan.css đã được bài TT1 nạp tay).
  Ảnh còn lại (119) không đổi. Ảnh MK1: `pin-bat-buoc_*` (xem mục trên). Không ca nào của 15 bài bị bỏ / nới.
- K2: `viec/KH-THU-2/dot_bien_tay.js` — đối chứng xanh; 5 đột biến đều ĐỎ (5/5): `DB-TRA-LAI-GIT`, `DB-KHUNG-BO-CSS-TRANG`, `DB-KHUNG-CSS-CAT-NGAN`, `DB-GIT-QUA-BIEN`, `DB-MAU-SAI-TEN-HAM`.
  Bảng "chỗ vá → đột biến": thu_KHND3e (không gọi git) → DB-TRA-LAI-GIT, DB-GIT-QUA-BIEN (lách bằng biến) · `cssNhuApp().tep` (đủ CSS) → DB-KHUNG-BO-CSS-TRANG · `cssNhuApp().css` (nội dung đủ) → DB-KHUNG-CSS-CAT-NGAN · tệp mẫu goc (đủ tên hàm) → DB-MAU-SAI-TEN-HAM.
  (Không có `dot_bien.py`: việc chỉ đổi `cong_cu/**`, không đổi code chạy thật `src/**`.)
- Người gác chặn `process.env` / `TOKEN` trong file script chưa commit → commit bài thử trước rồi mới chạy (đúng luật skill); lệnh có `tee` / `for` / `cd` giữa lệnh bị chặn → tách lệnh đơn.

## Câu hỏi
(chưa có)

## Phát hiện
- Danh sách khung tự dựng App (đo bằng `grep`, vòng sửa 1): tự dựng bằng esbuild với `'.css': 'empty'` (29 tệp: ADMIN1, CT1, DOI1, HANG2, HD1, HUY1, KHOP1, LUU1, MUA1, MUA1b*, NAP1, ND3a, ND3b, ND3d, ND3e (chỉ JS), NHANH1, NHANH2, SINH1, THE1, THE2, THE3, UI3a, UI3b, UI3c, UI3d, UI5b, UI5e, VC2; *MUA1b = khung chung, ĐÃ sửa).
  Trong đó 19 tệp còn khối `cssTron` đọc tay `main.jsx` (+ vài CSS trang): ADMIN1, CT1, DOI1, HANG2, HD1, KHOP1, MUA1, NAP1, NHANH1, NHANH2, SINH1, THE1, THE2, THE3, UI3a, UI3b, UI3c, UI3d, VC2 (đa số có `addStyleTag` nạp tay thêm CSS trang cần).
  Chưa dùng `cssNhuApp()`. Không sửa ở đây vì KHÔNG nằm trong `## Bài thử cũ sửa` của phiếu (sửa bài cũ xanh trên gốc → cổng A11 đỏ).
  Đề xuất: phiếu sau (`KH-THU-3`) liệt kê các bài đó vào `## Bài thử cũ sửa`, thay khối `cssTron` bằng `const { css } = await require('./thu_KHMUA1b.js').cssNhuApp()`.
- `thu_KHTT1.js` (~dòng 50) còn chú thích "dungMay chỉ nạp CSS từ main.jsx" và tự `addStyleTag` thanh_toan.css — sau KH-THU-2 chú thích sai, việc nạp thừa; dọn ở phiếu sau.
- `cssNhuApp()` dựng esbuild một lần nữa (cả JS) chỉ để lấy CSS (~vài giây); gọn hơn là bật loader css ở một lần `dung()` — chưa đo là cần, để sau.
- `thu_KHTHU2.js` không tự quét chính nó (nó nhắc `.git` trong chuỗi để dựng bản sao); mọi bài khác đều bị quét.
- `thu_KHMUA1b.js` chạy `dungMay` dựng esbuild 3 lần (JS thường, JS liên hệ, `cssNhuApp()`); 15 bài dùng chung vẫn xa mức 120 giây (bài chậm nhất MUA2 50 s).
- Gỡ chú thích bằng regex `/\*…\*/` trong nhiều bài cũ (`boChuThich`) có thể xoá nhầm mã thật khi chuỗi có `/*` (vd `'viec/*/…'`) — chỉ ảnh hưởng bài nào dùng nó để quét; `thu_KHTHU2` đã không dùng. Để sau.

## Soát độc lập (`/ra-soat`) — vòng 1 (báo cáo chép từ agent, rút gọn đúng ý)
KHÔNG ĐẠT (thiếu hồ sơ A3 + A4, vài lỗ hổng bài thử; không thấy lỗi chạy sai; số ca đúng).
1. Danh sách khung tự dựng App ở mục Phát hiện chưa đủ (chỉ 6 bài; thực tế `cssTron` ở 19 bài, `'.css': 'empty'` ở 29 bài) — K1. → ĐÃ SỬA: danh sách đo bằng `grep`, ghi ở mục Phát hiện.
2. Ca A3 không kiểm NỘI DUNG `css` (chỉ `tep`) — K3. → ĐÃ SỬA: thêm ca "lớp đầu tiên của MỌI tệp trong `tep` có trong `css`".
3. Đột biến `DB-KHUNG-BO-CSS-TRANG` chỉ lọc `tep`, không làm hỏng `css` thật — K3. → ĐÃ SỬA: thêm `DB-KHUNG-CSS-CAT-NGAN` (cắt `css`).
4. `boChuThich` xoá nhầm mã thật khi chuỗi có `/*` (vùng mù 35–57% ở vài bài) — K3. → ĐÃ SỬA: quét thô, chỉ bỏ dòng chú thích nguyên dòng (`boDongChuThich`).
5. `GOI_GIT` lọt 4 dạng lách (biến, đường dẫn tuyệt đối, chuỗi shell, git trong mảng args) — K3. → ĐÃ SỬA: `GOI_GIT` bắt `\bgit\b` trong chuỗi gọi; tệp nạp `child_process` cấm cả chữ `git` trong mã; ca kiểm 6 dạng lách + ca không bắt chú thích / `'viec/*/y'`; thêm `DB-GIT-QUA-BIEN`.
6. A4 mới so ảnh của MK1 — phiếu đòi liệt kê ảnh của mọi bài dùng khung chung. → ĐÃ SỬA: so 146 ảnh của 15 bài (xem mục A4 trên): 27 ảnh đổi, đều vì "trước thiếu CSS của trang".
Nghi ngờ đã xử: `require("./x")` nháy kép (ĐÃ nhận), `symlink 'dir'` → `'junction'` (ĐÃ đổi), `thu_KHTT1` chú thích cũ (ghi Phát hiện), dựng esbuild 3 lần (ghi Phát hiện). B1 `khacDong` so với `git diff -U0 fe752c3 078c02c` thật: 19 dòng bỏ + 19 dòng thêm, hai tập bằng nhau; tệp mẫu khớp BYTE với `git show` hai commit.
Nghiệm thu (agent): 11/13 có bằng chứng; thiếu A3 + A4 → nay đã bổ sung. Chưa soát lại vòng 2 bằng agent (còn 2 vòng); các sửa trên được kiểm bằng `thu_KHTHU2` 9 đạt, 5/5 đột biến, 15 bài + `npm test` xanh.

## Kết quả kiểm cuối (03.12.2026)
- `npm test` (trước vòng sửa 1): 80 đạt · 0 hỏng. `node kiem_tra_truoc_khi_giao.js --day-du` (sau vòng sửa 1, có dựng `vite build`): 83 đạt · 0 hỏng.
- `node tu_chay/cong.js tinh` : chỉ còn `✗ [A19]` (thiếu dòng HEAD ĐÃ KIỂM — bình thường trước bước 11.4); xem dòng cuối file.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . d3591b3^ HEAD viec/KH-THU-2` (kiểu GitHub: không trình duyệt, số ca 24 / 9 / 53 khớp `SỐ CA`): `✓ CỔNG CHẠY ĐẠT` (miễn A11: `thu_KHMUA1b.js` — khung thử chung nạp đủ CSS).
  Chạy cổng KHÔNG đặt `KHONG_TRINH_DUYET=1` ở máy có Chromium thì A16 đỏ vì thu_KHND3e đếm 43 ≠ 24 — đúng như CLAUDE.md §9, không phải lỗi.

## Bài học
- **KHOÁ (đã làm, trong Phạm vi):** `cong_cu/thu_KHTHU2.js` — (a) mọi `thu_*.js` + tệp nạp không gọi git / đọc `.git` (kể cả lách bằng biến, đường dẫn tuyệt đối, chuỗi shell, mảng args); (b) `thu_KHND3e` xanh trong bản sao không có `.git` (như cây gốc của cổng); (c) CSS khung ⊇ mọi `import '….css'` của `src/` và nội dung `css` đủ. Đỏ trên gốc 1 đạt · 8 hỏng.
- **KHOÁ (đề xuất, ngoài Phạm vi):** phiếu `KH-THU-3` chuyển 19 bài còn `cssTron` + các bài `'.css': 'empty'` sang `cssNhuApp()` (liệt kê vào `## Bài thử cũ sửa`); ca đỏ: bài đó nạp trang có CSS tự nhập mà ảnh thiếu kiểu (ví dụ `theodoi-qr-390` ở cây gốc).
- **NGUYÊN TẮC (đề xuất `KHUON_LOI.md` K4, ngoài Phạm vi):** "Bài quét theo mẫu phải tự thử lại trên dạng lách và không được gỡ chú thích bằng regex nuốt vạt mã". Đã gây: soát KH-THU-2 vòng 1 — `boChuThich` xoá 35–57% mã ở vài bài nên quét có vùng mù; `GOI_GIT` lọt 4 dạng lách. Dấu hiệu: bài "0 chỗ xấu" không có ca chứng minh bộ quét bắt được dạng xấu. Chặn: mỗi bài quét kèm ca đưa mẫu xấu vào và thấy đỏ (như ca "bộ quét bắt được 6 dạng gọi git").
- **NGUYÊN TẮC (đề xuất, cùng khuôn):** hồ sơ "đã rà tất cả" phải kèm `grep` ra số thực (lỗi 1 của soát: ghi 6 bài, thực tế 19 / 29).
- **BỎ:** người gác chặn lệnh ghép / `for` / `tee` / `process.env` trong file chưa commit — chỉ là cách viết lệnh, đã biết trong skill (commit trước rồi chạy; lệnh đứng một mình); cây gốc chạy ảnh hai lần ra ảnh khác nhau từng điểm (nhiễu kết xuất) — ghi lại để so ảnh bằng ngưỡng, không cần luật.
- Dọn `KHUON_LOI.md` / `CLAUDE.md`: không có lời dặn nào đã có phép kiểm thay thế; không đổi `KHUON_LOI.md`.

## Báo cáo 7 mục
1. **VIỆC:** KH-THU-2 — bài thử không phụ thuộc lịch sử git + khung thử chung nạp đủ CSS (chỉ `cong_cu/**` + `viec/KH-THU-2/**`).
2. **ĐÃ SỬA:** A1 `thu_KHND3e` B1 đọc `cong_cu/mau/KHND3e_datDon_{goc,cuoi}.js.txt` thay cho git (24 ca không đổi); A2 chỉ `thu_KHND3e` có lời gọi git — đã bỏ, bài mới khoá lại; A3 `cssNhuApp()` ở `thu_KHMUA1b` (esbuild tự gom CSS), `dungMay` dùng nó; A4 15 bài dùng khung chung xanh, 27/146 ảnh đổi (liệt kê ở mục Tiến độ).
3. **BÀI THỬ:** `thu_KHTHU2` 9 ca (đỏ trên gốc 1 đạt · 8 hỏng → xanh); đột biến tay 5/5 đỏ (`DB-TRA-LAI-GIT`, `DB-KHUNG-BO-CSS-TRANG`, `DB-KHUNG-CSS-CAT-NGAN`, `DB-GIT-QUA-BIEN`, `DB-MAU-SAI-TEN-HAM`); `npm test` 80 đạt, `--day-du` 83 đạt; cổng `chay` ĐẠT; soát độc lập vòng 1 → sửa 6 điểm.
4. **ĐÃ RÀ K4:** `grep` git trong `cong_cu` (1 tệp, đã sửa); khung tự dựng App: 29 tệp `'.css': 'empty'`, 19 tệp `cssTron` (ghi Phát hiện, chưa sửa vì ngoài `## Bài thử cũ sửa`).
5. **CHƯA KIỂM:** soát độc lập vòng 2 sau các sửa; ảnh cây gốc vs vá ở ngưỡng điểm ảnh (nhiễu kết xuất nên ngưỡng 0,05% / 24 là ước định, 27 ảnh đổi chỉ xem bằng mắt 3 cặp: pin-bat-buoc_390, theodoi-qr-390, gio-topping_390 — các nhóm còn lại suy từ CSS import của trang); chạy trên Windows (`junction`); thao tác tay trên điện thoại không cần (không đổi giao diện App).
6. **GIT:** nhánh `viec/KH-THU-2`, các commit `KH-THU-2: …`, đã push; không merge, không PR.
7. **BÀI HỌC:** xem mục `## Bài học` ở trên.

HEAD ĐÃ KIỂM: 64ef47b
