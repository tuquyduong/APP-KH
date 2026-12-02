# KH-ND-4 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-ND-4`; `git status --short` sạch.
- SHA: HEAD `674cc2d` · FETCH_HEAD `674cc2d` (bằng nhau, không kéo). Kho nông (`is-shallow-repository` = true) nhưng không cần `--unshallow`.
- `git log --oneline -3`:
  - `674cc2d PHIEU: KH-ND-4`
  - `05856d7 TIEN-DO: mo KH-MUA-3 + KH-ND-4 (...)`
  - `d28d56c TIEN-DO: mo KH-IOS-WEB-1 + KH-IOS-WEB-3 (...)`

## Câu hỏi
- **Cần thêm mục `## Bài thử cũ sửa` vào phiếu** (cổng A11) cho HAI bài cũ: `cong_cu/thu_KHND3d.js` và `cong_cu/thu_KHUI5e.js`. Cả hai còn ghim chữ "rượu" của
  bảng `VK` trong `thiet_ke/app_kh_demo.html` (cấm sửa); đã chuẩn hoá bảng demo bằng cùng luật của chủ quán trước khi so (bỏ chữ rượu; "rượu nếp" → "nếp cẩm").
  `thu_KHUI5e.js`: 1 ca đỏ (C1 "11 dịp CHÉP NGUYÊN từ demo"), đã sửa → 121/72 ca. Phần dưới nói về `thu_KHND3d.js`.
  `thu_KHND3d.js` (dòng 92–99) kiểm "chữ gốc còn nguyên" bằng ảnh chụp
  `viec/KH-ND-3d/chu_goc.json`; ảnh chụp đó có **11 chuỗi chứa "rượu"** (dòng 454, 462, 469, 478, 484, 496, 503, 504, 505, 508, 519) — đúng 11 chuỗi
  phiếu này CHỦ Ý đổi. Sau khi đổi chuỗi mặc định bài đó ĐỎ ("… chuỗi có dấu của bản gốc … đều còn trong danh mục"). Dòng 422 ("Đồ chiên rán, rượu, thức khuya.")
  là lời khuyên theo mùa, giữ nguyên nên vẫn đúng.
  Cách sửa (trong Phạm vi `cong_cu/thu_*.js`, KHÔNG sửa `chu_goc.json` vì nằm ngoài Phạm vi và là ảnh chụp lịch sử): trong `thu_KHND3d.js` bỏ khỏi phép
  so sánh các chuỗi ảnh chụp có "rượu" mà KHÔNG phải dòng `thức khuya`; giá trị mới do `thu_KHND4.js` ghim (đủ 12 khoá). Sửa này XANH trên code gốc (bài chỉ nới điều kiện)
  → cổng A11 đòi phiếu có mục `## Bài thử cũ sửa` nêu `cong_cu/thu_KHND3d.js`. Đề nghị chủ quán thêm mục đó vào phiếu. Máy KHÔNG tự sửa phiếu; máy vẫn làm nốt phần còn lại.

## Phát hiện
- Bản demo `thiet_ke/app_kh_demo.html` (PATCH39, dòng 4713–4783) vẫn còn "rượu" ở bảng Văn khấn; CLAUDE.md §5 coi demo là bản chuẩn và chỉ cho khác vì lý do (a)–(e) — quyết định chủ quán
  02.12 (App Store 9+) không nằm trong 5 lý do đó. Phiếu cấm sửa `thiet_ke/**` nên máy KHÔNG sửa; chat App KH nên cập nhật demo / ghi vào `QUYET_DINH_APPKH.md` để lần so ảnh sau không bị coi là lệch.
- Máy làm việc mở kho NÔNG (`is-shallow-repository` = true): `thu_KHND3e.js` 2 ca "datDon.js so với bản gốc" đỏ vì thiếu commit `PHIEU: KH-ND-3e` (không liên quan việc này);
  sau `git fetch --unshallow` bài đó 43 đạt · 0 hỏng.

## Nhắc chủ quán (A3 — Văn khấn đã lưu ở /admin)
- App đọc bản nội dung lưu ở /admin (kho `/api/nd/*`) **TRƯỚC** chữ mặc định trong code. Nếu chủ quán từng bấm Lưu / Cập nhật toàn bộ cho các mục Văn khấn
  (`vkd.r.le`, `vkd.rg.le`, `vkd.tao.le`, `vkd.tm.le`, `vkd.gt.le`, `vkd.tet.le`, `vkd.tt.le`, `vkd.dn.le`, `vkd.dn.cach`, `vkd.dn.khan`, `vkd.vl.le`, `vkd.gio.le`),
  thì khách vẫn thấy chữ cũ có "rượu" cho tới khi sửa bản đó ở /admin (Chế độ sửa → Văn khấn). Việc này máy không làm được — chat sẽ hướng dẫn từng bước.
  Cách kiểm nhanh: mở /admin → bản nháp / phiên bản hiện hành → tìm chữ "rượu" ở màn Văn khấn.

## Báo cáo 7 mục
- **VIỆC**: KH-ND-4 — bỏ "rượu" khỏi lễ vật / cách sắp lễ / lời khấn Văn khấn (App Store 9+); "rượu nếp" Đoan ngọ → "nếp cẩm".
- **ĐÃ SỬA**: `src/noiDung/nd/tienIch.js` (12 chuỗi mặc định `vkd.*`, 11 dòng, chỉ bỏ đúng chữ rượu); `cong_cu/thu_KHND4.js` (mới, 20 ca); `cong_cu/thu_KHND3d.js` + `cong_cu/thu_KHUI5e.js`
  (chuẩn hoá chuỗi gốc / bảng demo có "rượu" trước khi so — xem Câu hỏi). Không đổi logic, khoá danh mục, `tracNghiem.json`, `thiet_ke/**`.
- **BÀI THỬ**: `thu_KHND4.js` đỏ trên gốc 5 đạt · 15 hỏng → xanh 20 đạt · 0 hỏng (`SỐ CA thu_KHND4: 20`; thuần, không trình duyệt). `thu_KHND3d` 33 / `thu_KHUI5e` 72 ca (KHONG_TRINH_DUYET=1).
  `npm test` đầy đủ: 73 đạt · 2 hỏng lúc đầu (`thu_KHND3e` — kho nông thiếu lịch sử, hết sau `--unshallow`; `thu_KHUI5e` C1 — đã sửa) → sau sửa cả hai xanh riêng (43 / 121 ca);
  `node kiem_tra_truoc_khi_giao.js --day-du`: 78 đạt · 0 hỏng (lần đầu 77/1 — chập chờn khi chạy trùng với cổng `tinh`, lần chạy lại sạch).
  Nghiệm thu: **A1** — `thu_KHND4` 12 ca "giá trị `<khoá>` đúng" + ca không còn "rượu" + ca đối chiếu `chu_goc.json`; `grep -i rượu src/noiDung/nd/tienIch.js` chỉ còn dòng 137 `han: "Đồ chiên rán, rượu, thức khuya."`;
  `git diff --word-diff` chỉ bỏ chữ rượu (+ "Nếp cẩm"/"nếp cẩm") · **A2** — `thu_KHND4` (đỏ trên gốc, 44 khoá, dòng theo mùa, sha256 `tracNghiem.json` = `c7756a5b…c441d`) · **A3** — mục "Nhắc chủ quán" ở trên ·
  **A4** — `npm test`, `--day-du` xanh như trên; cổng `tinh` chỉ còn A19; cổng `chay` + `HEAD ĐÃ KIỂM`: dòng cuối file; K10 không tăng (`src/noiDung/**` được miễn, không thêm chữ cứng vào mã khác).
- **ĐÃ RÀ K4**: `grep -rni rượu src public index.html` (NFC kiểm cả dạng tổ hợp) → chỉ `tienIch.js` dòng `han:` + `tracNghiem.json` (giữ theo phiếu); các bài thử khác ghim chữ Văn khấn: `thu_KHND3c/3d/3e`, `thu_KHUI5e`, `thu_KHUI5f` — xanh sau sửa.
- **CHƯA KIỂM**: (1) chữ đang hiện cho khách nếu chủ quán từng lưu Văn khấn ở /admin (A3, máy không đọc được kho `/api/nd`); (2) không so ảnh demo ↔ app (không đổi bố cục, chỉ đổi chữ; demo còn "rượu" — xem Phát hiện);
  (3) không chạy trên điện thoại; (4) `thiet_ke/` (demo, đặc tả) chưa cập nhật — ngoài Phạm vi; (5) cổng A11 có thể đòi mục `## Bài thử cũ sửa` (xem Câu hỏi) — cổng `tinh` hiện không báo A11.
- **Chủ quán thử tay (≤ 3 thao tác)**: (1) mở app → Kế hoạch & tiện ích → Văn khấn → "Mùng 1 & Rằm" → xem lễ vật: thấy "Trà, nước sạch", không có "rượu"; (2) Tết Đoan ngọ → lễ vật "Nếp cẩm", bài khấn "hương hoa, nếp cẩm, hoa quả";
  (3) Trắc nghiệm / Theo mùa vẫn còn lời khuyên TRÁNH rượu (đúng ý, không xoá).
- **GIT**: nhánh `viec/KH-ND-4`, đã push, không merge, không PR. Máy đã `git fetch --unshallow` (chỉ tải lịch sử).
- **BÀI HỌC**: xem dưới.

## Bài học
- **KHOÁ** (đã làm trong `thu_KHND4.js`): 12 giá trị mặc định ghim nguyên chuỗi + không còn "rượu" trong `vkd.*` + đối chiếu ảnh chụp gốc bằng luật chủ quán + `tracNghiem.json` sha256.
- **NGUYÊN TẮC** (đề xuất, ngoài Phạm vi — chat soát duyệt mục K-mới): "Đổi chữ mặc định trong danh mục phải `grep` TOÀN KHO tìm mọi bài thử ghim chữ cũ (`chu_goc.json`, bảng demo, ảnh mẫu) TRƯỚC khi sửa — không chỉ `src/`."
  Đã gây: KH-ND-4 — 2 bài cũ (`thu_KHND3d`, `thu_KHUI5e`) đỏ vì ghim chữ "rượu" từ `chu_goc.json` / demo; phiếu chỉ liệt kê `tienIch.js`, bài cũ phải sửa mới thấy. Gợi ý: phiếu đổi chữ nên có sẵn mục `## Bài thử cũ sửa`.
- **KHOÁ đề xuất** (ngoài Phạm vi): bộ kiểm báo sớm khi `git rev-parse --is-shallow-repository` = true mà bài thử cần lịch sử (`thu_KHND3e`) — thay vì đỏ khó hiểu; hoặc bài đó tự `BỎ QUA` khi kho nông.
- **BỎ**: `--day-du` đỏ 1 ca lần đầu do chạy trùng cổng `tinh` — chỉ một lần, chạy lại sạch.

✓ CỔNG CHẠY ĐẠT (`KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 674cc2d^ HEAD viec/KH-ND-4` ở 4f4a69b; cổng `tinh` trước đó chỉ còn A19 — dòng dưới).
HEAD ĐÃ KIỂM: 4f4a69b
