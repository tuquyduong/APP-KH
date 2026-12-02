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
