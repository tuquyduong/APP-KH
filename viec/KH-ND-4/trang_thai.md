# KH-ND-4 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-ND-4`; `git status --short` sạch.
- SHA: HEAD `674cc2d` · FETCH_HEAD `674cc2d` (bằng nhau, không kéo). Kho nông (`is-shallow-repository` = true) nhưng không cần `--unshallow`.
- `git log --oneline -3`:
  - `674cc2d PHIEU: KH-ND-4`
  - `05856d7 TIEN-DO: mo KH-MUA-3 + KH-ND-4 (...)`
  - `d28d56c TIEN-DO: mo KH-IOS-WEB-1 + KH-IOS-WEB-3 (...)`

## Câu hỏi
- **Cần thêm mục `## Bài thử cũ sửa` vào phiếu** (cổng A11). Bài cũ `cong_cu/thu_KHND3d.js` (dòng 92–99) kiểm "chữ gốc còn nguyên" bằng ảnh chụp
  `viec/KH-ND-3d/chu_goc.json`; ảnh chụp đó có **11 chuỗi chứa "rượu"** (dòng 454, 462, 469, 478, 484, 496, 503, 504, 505, 508, 519) — đúng 11 chuỗi
  phiếu này CHỦ Ý đổi. Sau khi đổi chuỗi mặc định bài đó ĐỎ ("… chuỗi có dấu của bản gốc … đều còn trong danh mục"). Dòng 422 ("Đồ chiên rán, rượu, thức khuya.")
  là lời khuyên theo mùa, giữ nguyên nên vẫn đúng.
  Cách sửa (trong Phạm vi `cong_cu/thu_*.js`, KHÔNG sửa `chu_goc.json` vì nằm ngoài Phạm vi và là ảnh chụp lịch sử): trong `thu_KHND3d.js` bỏ khỏi phép
  so sánh các chuỗi ảnh chụp có "rượu" mà KHÔNG phải dòng `thức khuya`; giá trị mới do `thu_KHND4.js` ghim (đủ 12 khoá). Sửa này XANH trên code gốc (bài chỉ nới điều kiện)
  → cổng A11 đòi phiếu có mục `## Bài thử cũ sửa` nêu `cong_cu/thu_KHND3d.js`. Đề nghị chủ quán thêm mục đó vào phiếu. Máy KHÔNG tự sửa phiếu; máy vẫn làm nốt phần còn lại.

## Phát hiện
- (chưa có)

## Nhắc chủ quán (A3 — Văn khấn đã lưu ở /admin)
- App đọc bản nội dung lưu ở /admin (kho `/api/nd/*`) **TRƯỚC** chữ mặc định trong code. Nếu chủ quán từng bấm Lưu / Cập nhật toàn bộ cho các mục Văn khấn
  (`vkd.r.le`, `vkd.rg.le`, `vkd.tao.le`, `vkd.tm.le`, `vkd.gt.le`, `vkd.tet.le`, `vkd.tt.le`, `vkd.dn.le`, `vkd.dn.cach`, `vkd.dn.khan`, `vkd.vl.le`, `vkd.gio.le`),
  thì khách vẫn thấy chữ cũ có "rượu" cho tới khi sửa bản đó ở /admin (Chế độ sửa → Văn khấn). Việc này máy không làm được — chat sẽ hướng dẫn từng bước.
  Cách kiểm nhanh: mở /admin → bản nháp / phiên bản hiện hành → tìm chữ "rượu" ở màn Văn khấn.
