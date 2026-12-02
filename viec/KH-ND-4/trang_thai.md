# KH-ND-4 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-ND-4`; `git status --short` sạch.
- SHA: HEAD `674cc2d` · FETCH_HEAD `674cc2d` (bằng nhau, không kéo). Lúc mở phiên kho NÔNG (`is-shallow-repository` = true); sau đó đã `git fetch --unshallow` (chỉ tải lịch sử, không đổi file).
- `git log --oneline -3`:
  - `674cc2d PHIEU: KH-ND-4`
  - `05856d7 TIEN-DO: mo KH-MUA-3 + KH-ND-4 (...)`
  - `d28d56c TIEN-DO: mo KH-IOS-WEB-1 + KH-IOS-WEB-3 (...)`

## Câu hỏi
- (Đã giải quyết 02.12 — chat App KH trả lời: KHÔNG cần mục `## Bài thử cũ sửa` trong phiếu, vì cổng A11 chỉ bắt bài cũ XANH trên gốc; bài đỏ trên gốc thì cổng qua tự nhiên.
  Việc dặn: làm `cong_cu/thu_KHND3d.js` CHẶT hơn chứ không chỉ nới — 11 chuỗi ảnh chụp có "rượu" (trừ dòng "thức khuya") phải được đổi đúng bảng A1; `thu_KHUI5e.js` đỏ trên gốc là đủ.
  Đã làm; bằng chứng đỏ/xanh ở `bang_chung_do.txt`. Ghi chú sai của máy trước đó — "bài chỉ nới điều kiện, xanh trên gốc" — là SUY LUẬN chưa chạy; chạy thật trên cây gốc thì cả hai bài đều đỏ.)

## Phát hiện
- Bản demo `thiet_ke/app_kh_demo.html` (PATCH39, dòng 4713–4783) và `mau_man_to.html` vẫn còn "rượu" ở bảng Văn khấn. Chat App KH nhận tự sửa demo ở lần ghi sổ sau (02.12) — máy không đụng (`thiet_ke/**` cấm).
  Trong lúc đó hai bài cũ (`thu_KHND3d`, `thu_KHUI5e`) chuẩn hoá bảng demo bằng cùng luật của chủ quán trước khi so; khi demo được sửa, phép chuẩn hoá đó thành vô hại (không còn gì để đổi) — có thể gỡ.
- Máy làm việc mở kho NÔNG: `thu_KHND3e.js` 2 ca "datDon.js so với bản gốc" đỏ vì thiếu commit `PHIEU: KH-ND-3e` (không liên quan việc này); sau `git fetch --unshallow` bài đó 43 đạt · 0 hỏng.
- `src/noiDung/nd/tienIch.js:139` còn "thuốc lá" trong lời khuyên theo mùa (không thuộc phiếu; chỉ báo để chủ quán biết nếu App Store hỏi — do agent soát phát hiện).
- Ba hàm chuẩn hoá giống nhau (`ap` trong `thu_KHND4.js`, `boRuou` ở `thu_KHND3d.js` và `thu_KHUI5e.js`; `ap` thêm dạng "rượu, " đầu dòng, hai hàm kia không). Gom về một chỗ cần file chung trong `cong_cu/` ngoài Phạm vi → để nguyên.

## Nhắc chủ quán (A3 — Văn khấn đã lưu ở /admin)
- App đọc bản nội dung lưu ở /admin (kho `/api/nd/*`) **TRƯỚC** chữ mặc định trong code (`src/noiDung/nd.js` dòng 2). Nếu chủ quán từng bấm Lưu / Cập nhật toàn bộ cho các mục Văn khấn
  (`vkd.r.le`, `vkd.rg.le`, `vkd.tao.le`, `vkd.tm.le`, `vkd.gt.le`, `vkd.tet.le`, `vkd.tt.le`, `vkd.dn.le`, `vkd.dn.cach`, `vkd.dn.khan`, `vkd.vl.le`, `vkd.gio.le`),
  thì khách vẫn thấy chữ cũ có "rượu" cho tới khi sửa bản đó ở /admin (Chế độ sửa → Văn khấn). Việc này máy không làm được — chat sẽ hướng dẫn từng bước.
  Cách kiểm nhanh: mở /admin → bản nháp / phiên bản hiện hành → tìm chữ "rượu" ở màn Văn khấn.

## Báo cáo 7 mục
- **VIỆC**: KH-ND-4 — bỏ "rượu" khỏi lễ vật / cách sắp lễ / lời khấn Văn khấn (App Store 9+); "rượu nếp" Đoan ngọ → "nếp cẩm".
- **ĐÃ SỬA**: `src/noiDung/nd/tienIch.js` (12 chuỗi mặc định `vkd.*`, 11 dòng, chỉ bỏ đúng chữ rượu); `cong_cu/thu_KHND4.js` (mới, 20 ca); `cong_cu/thu_KHND3d.js` (chặt hơn: 11 chuỗi gốc có "rượu" phải ở dạng đã đổi và không còn dạng cũ;
  bảng VK của demo chuẩn hoá trước khi so) + `cong_cu/thu_KHUI5e.js` (chuẩn hoá bảng VK của demo). Không đổi logic, khoá danh mục, `tracNghiem.json`, `thiet_ke/**`.
- **BÀI THỬ** (đỏ/xanh chạy THẬT trên cây `git archive 05856d7`, chi tiết `bang_chung_do.txt`): `thu_KHND4` gốc 5 đạt · 15 hỏng → nhánh 20 đạt · 0 hỏng; `thu_KHND3d` gốc 30 đạt · 3 hỏng → nhánh 33 đạt · 0 hỏng;
  `thu_KHUI5e` gốc 71 đạt · 1 hỏng → nhánh 72 đạt · 0 hỏng (đều với KHONG_TRINH_DUYET=1; có trình duyệt: KHND3d 46, KHUI5e 121). `SỐ CA`: 20 / 33 / 72.
  `npm test` đầy đủ lần đầu: 73 đạt · 2 hỏng (`thu_KHND3e` — kho nông, hết sau `--unshallow` → 43 đạt; `thu_KHUI5e` C1 — đã sửa) ; `node kiem_tra_truoc_khi_giao.js --day-du`: 78 đạt · 0 hỏng (lần đầu 77/1 — chập chờn khi chạy trùng với cổng `tinh`, chạy lại sạch).
  Kết quả sau lần sửa cuối (làm chặt `thu_KHND3d`, đếm lần trong `thu_KHND4`) xem dòng cổng ở cuối file.
  Nghiệm thu: **A1** — `thu_KHND4` 12 ca "giá trị `<khoá>` đúng" + ca không còn "rượu" + ca đối chiếu `chu_goc.json`; `grep -i rượu src/noiDung/nd/tienIch.js` chỉ còn dòng 137 `han: "Đồ chiên rán, rượu, thức khuya."`;
  `git diff --word-diff` chỉ bỏ chữ rượu (+ "Nếp cẩm"/"nếp cẩm") · **A2** — `thu_KHND4` (đỏ trên gốc, 44 khoá, đúng 1 lần chữ rượu = dòng theo mùa, sha256 `tracNghiem.json` = `c7756a5b…c441d`) · **A3** — mục "Nhắc chủ quán" ở trên ·
  **A4** — `npm test`, `--day-du`, cổng `tinh` + `chay`, `HEAD ĐÃ KIỂM` (dòng cuối file); K10 không tăng (`src/noiDung/**` được miễn, không thêm chữ cứng vào mã khác).
- **ĐÃ RÀ K4**: `grep -rni rượu src public index.html` (NFC) → chỉ `tienIch.js:137` (`han:`) + `tracNghiem.json` (7 dòng lời khuyên tránh rượu, giữ theo phiếu); bài thử khác ghim chữ Văn khấn: `thu_KHND3c/3d/3e`, `thu_KHUI5e`, `thu_KHUI5f` — xanh sau sửa.
- **CHƯA KIỂM**: (1) chữ đang hiện cho khách nếu chủ quán từng lưu Văn khấn ở /admin (A3, máy không đọc được kho `/api/nd`); (2) không so ảnh demo ↔ app (không đổi bố cục, chỉ đổi chữ; demo còn "rượu" — xem Phát hiện);
  (3) không chạy trên điện thoại; (4) `thiet_ke/` (demo, đặc tả) chưa cập nhật — ngoài Phạm vi, chat App KH tự sửa.
- **Chủ quán thử tay (≤ 3 thao tác)**: (1) mở app → Kế hoạch & tiện ích → Văn khấn → "Mùng 1 & Rằm" → xem lễ vật: thấy "Trà, nước sạch", không có "rượu"; (2) Tết Đoan ngọ → lễ vật "Nếp cẩm", bài khấn "hương hoa, nếp cẩm, hoa quả";
  (3) Trắc nghiệm / Theo mùa vẫn còn lời khuyên TRÁNH rượu (đúng ý, không xoá).
- **GIT**: nhánh `viec/KH-ND-4`, đã push, không merge, không PR.
- **BÀI HỌC**: xem dưới.

## Soát độc lập (`/ra-soat`, agent general-purpose) — chép nguyên báo cáo, vòng 1
ĐẠT (phần code và bài thử đúng; còn 1 lỗi hồ sơ nên sửa chữ trước khi gộp, không chặn)
- LỖI TÌM ĐƯỢC: `bang_chung_do.txt` (đoạn bài CŨ `thu_KHND3d` / `thu_KHUI5e`) — khẳng định "xanh trên gốc (33 đạt · 0 hỏng, bài chỉ nới điều kiện)" là SAI. Dựng cây gốc `git archive 05856d7`, chép bản bài ở HEAD vào chạy
  `KHONG_TRINH_DUYET=1`: `thu_KHND3d` 31 đạt · 2 hỏng (A2 VK giống demo từng byte; A2 dienBai), `thu_KHUI5e` 71 đạt · 1 hỏng (C1). Hệ quả: câu hỏi A11 trong `trang_thai.md` không cần thiết (cổng `tu_chay/cong.js` 286–289 chỉ báo A11 khi bài XANH trên gốc);
  mục "(5) cổng A11 có thể đòi…" và gợi ý "phiếu nên có `## Bài thử cũ sửa`" cũng dựa trên khẳng định sai — K1.
- NGHI NGỜ: (a) `thu_KHND4` đếm DÒNG chứa "rượu", chèn thêm "rượu" vào chính dòng `han:` vẫn xanh — nên đếm số lần; (b) `thu_KHND3d` MIỄN hẳn 11 chuỗi gốc thay vì chuẩn hoá rồi so — mất kiểm "chữ khác còn nguyên" ở bài đó;
  (c) ba hàm chuẩn hoá giống nhau nhưng khác nhau (`ap` có thêm `rượu, `); (d) `tienIch.js:139` có "thuốc lá" (không thuộc phiếu).
- K3: `thu_KHND4` đỏ trên gốc 5/15 (khớp), ghim nguyên chuỗi 12 khoá bằng `===`; 6 đột biến thử trên bản sao ngoài kho, 5 đỏ (thêm "Rượu"/"RƯỢU", NFD, "Trà , nước sạch", "ruou", "rượu" ở khoá ngoài `vkd`), chỉ lọt đột biến chèn thêm "rượu" vào dòng 137.
- K4: `grep` chỉ còn `tracNghiem.json` (7 dòng 2174, 2198, 2207, 2219, 2263, 2285, 2315) và `tienIch.js:137`; không trong `vanKhan.js` / `public/` (kể cả `sw.js`, `manifest`); `thiet_ke/app_kh_demo.html`, `mau_man_to.html`, `thu_KHUI5a_mau.json` còn "rượu" (ngoài phạm vi / đúng giữ).
- K5: dòng "thức khuya" (`chu_goc.json:422`) vẫn được `thu_KHND3d` kiểm; bài khấn 4 chỗ điền vẫn được kiểm; không chặn nhầm luồng hợp lệ. K1: "11 dòng = 12 chuỗi", 44 khoá, sha256, SỐ CA 20/33/72, 11 chuỗi `chu_goc.json` — đều đúng; sai duy nhất là khẳng định "xanh trên gốc".
- Đường tiền: không liên quan. dist: không commit `dist/` (`git ls-files | grep -c '^dist/'` = 0). Phạm vi: 7 file đổi đều trong Phạm vi; `thu_KHND4.js` 74 dòng ≈ "~60 dòng".
- NGHIỆM THU: 4/4 mục có bằng chứng · mục thiếu: không (A4 agent chỉ tái kiểm một phần: chạy lại ba bài liên quan).
  A1 — so từng ký tự `tienIch.js` ở 674cc2d với HEAD: đúng 12 thao tác (9 lần bỏ ", rượu"/"rượu, ", 1 "Rượu nếp" → "Nếp cẩm", 2 "rượu nếp" → "nếp cẩm"), không đụng khoảng trắng / `\n` / để lại "trà , ".
  A2 — chạy được `KHONG_TRINH_DUYET=1`, đỏ trên gốc. A3 — liệt kê đủ 12 khoá + cách kiểm; thứ tự đọc /admin trước `macDinh` khớp `src/noiDung/nd.js` dòng 2. A4 — `HEAD ĐÃ KIỂM` có, K10 không tăng.
- CHƯA SOÁT ĐƯỢC: không chạy `npm test` / `--day-du` / cổng `chay`; phần trình duyệt của `thu_KHUI5e` (121 ca) và `thu_KHND3d`; nội dung đã lưu ở /admin; hiển thị thật trên điện thoại.
- BÀI HỌC (agent): "bài chỉ nới điều kiện nên xanh trên gốc" phải kèm lệnh chạy thật trên cây `git archive` của mốc (K1); khi sửa bài cũ để so với nguồn chuẩn đã chuẩn hoá thì ghi đỏ/xanh bằng cách dựng cây gốc, không suy luận;
  KHOÁ nhẹ cho `thu_KHND4`: đếm số lần "rượu" trong cả `tienIch.js` bằng đúng 1.

### Đã xử lý sau soát vòng 1
- Lỗi K1: viết lại `bang_chung_do.txt` bằng kết quả chạy THẬT trên cây `git archive 05856d7` (KHND4 5/15, KHND3d 30/3, KHUI5e 71/1; nhánh 20 / 33 / 72); bỏ mọi câu "xanh trên gốc / bài chỉ nới điều kiện"; bỏ câu hỏi A11 (chat App KH đã trả lời 02.12).
- Nghi ngờ (a): `thu_KHND4` đếm số LẦN "rượu" trong cả `tienIch.js` (phải đúng 1) + còn câu `han:` nguyên. Nghi ngờ (b): `thu_KHND3d` không miễn nữa — chuẩn hoá 11 chuỗi gốc bằng `boRuou` rồi so, và đòi bản cũ không còn trong danh mục (đỏ trên gốc).
  Nghi ngờ (c)/(d): ghi ở Phát hiện, không sửa (ngoài Phạm vi / không thuộc phiếu).

## Bài học
- **KHOÁ** (đã làm trong `thu_KHND4.js`): 12 giá trị mặc định ghim nguyên chuỗi + đúng 1 lần chữ "rượu" trong `tienIch.js` + không còn "rượu" trong `vkd.*` + đối chiếu ảnh chụp gốc bằng luật chủ quán + `tracNghiem.json` sha256.
- **NGUYÊN TẮC** (đề xuất, ngoài Phạm vi — chat soát duyệt mục K-mới): (1) "Đổi chữ mặc định trong danh mục phải `grep` TOÀN KHO tìm mọi bài thử ghim chữ cũ (`chu_goc.json`, bảng demo, ảnh mẫu) TRƯỚC khi sửa — không chỉ `src/`."
  (2) "Câu 'bài này xanh/đỏ trên gốc' phải do chạy thật trên cây `git archive` của mốc cha, không suy luận." Đã gây: KH-ND-4 — 2 bài cũ (`thu_KHND3d`, `thu_KHUI5e`) ghim chữ "rượu" từ `chu_goc.json` / demo; máy ghi nhầm "xanh trên gốc"
  rồi hỏi chủ quán thêm mục `## Bài thử cũ sửa` không cần thiết (agent soát bắt được).
- **KHOÁ đề xuất** (ngoài Phạm vi): bộ kiểm báo sớm khi `git rev-parse --is-shallow-repository` = true mà bài thử cần lịch sử (`thu_KHND3e`) — thay vì đỏ khó hiểu; hoặc bài đó tự `BỎ QUA` khi kho nông.
- **BỎ**: `--day-du` đỏ 1 ca lần đầu do chạy trùng cổng `tinh` — chỉ một lần, chạy lại sạch.

✓ CỔNG CHẠY ĐẠT (`KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 674cc2d^ HEAD viec/KH-ND-4` ở 4f4a69b; cổng `tinh` trước đó chỉ còn A19 — dòng dưới).
HEAD ĐÃ KIỂM: 4f4a69b

Kiểm lại sau soát vòng 1 (sửa `thu_KHND3d`, `thu_KHND4`, hồ sơ) ở b948b1c: `node kiem_tra_truoc_khi_giao.js --day-du` 78 đạt · 0 hỏng; ✓ CỔNG CHẠY ĐẠT (`KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 674cc2d^ HEAD viec/KH-ND-4`).
HEAD ĐÃ KIỂM: b948b1c
