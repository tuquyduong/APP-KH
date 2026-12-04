# Trạng thái KH-AASA-1 — DỪNG, chờ chủ quán (xem `## Câu hỏi`)

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- Nhánh `viec/KH-AASA-1`; cây sạch; HEAD = FETCH_HEAD = `9fb5b0f` (kho nông `true`, hai SHA bằng nhau → không kéo).
- `git log --oneline -3` lúc mở:
  - `9fb5b0f PHIEU: KH-AASA-1`
  - `ac1a3ad TIEN-DO: mo KH-AASA-1 (Sonnet: tep apple-app-site-association + _headers, Team ID H63NR49G2U - thu chat iPhone 04.12; gop toi CN 06.12 cung lo iPhone); quyet dinh 04.12`
  - `19d4223 TIEN-DO: KH-ADMIN-2 + KH-THU-2 xong (PR gop; chat soat cuoi 04.12: cong tinh + chay DAT ca hai, --day-du Chromium cay main + ADMIN-2 + THU-2 dat 0 hong)`

## Đã làm
- `public/.well-known/apple-app-site-association` (A1) và khối mới cuối `public/_headers` (A2) — commit `68bcd12`.
- `cong_cu/thu_KHAASA1.js`: gốc 4 đạt · 10 hỏng (ĐỎ) → đã vá 18 đạt · 0 hỏng (cây sạch; có `dist/` thì 20). `bang_chung_do.txt` (commit `128dbdf`), `SỐ CA cong_cu/thu_KHAASA1.js: 18`.
- `dot_bien_tay.js`: 11 đột biến (sai Team ID, sai bundle, bỏ `exclude`, đảo thứ tự, đuôi `.json`, bỏ Content-Type, Content-Type sai, sai đường dẫn `_headers`, đảo khối cũ, thêm `webcredentials`, JSON hỏng) + dòng gốc chưa vá — đều ĐỎ; đối chứng không đột biến XANH.
- A3: `npm run build` chép `dist/.well-known/apple-app-site-association` byte y hệt nguồn (`cmp` đạt); `dist/_headers` có khối A2. Không cần sửa `vite.config.mjs`.
- Ghi chú: không xoá được `dist/` (người gác chỉ cho xoá trong nháp; `dist/` nằm trong `.gitignore`). Bỏ bước nhờ agent phụ soát kế hoạch (việc 2 tệp tĩnh); `/ra-soat` sau sẽ soát độc lập.

## Câu hỏi
- **`npm test` ĐỎ 1 ca do bài cũ ngoài Phạm vi.** `cong_cu/thu_KHPWA1.js:256-265` (ca A5 "public/_headers đúng 3 luật … không thừa") so `_headers` với đúng 4 khối cũ.
  Khối A2 do phiếu bắt buộc thêm làm ca này đỏ: `✗ A5 … — {…,"/assets/*":[…],"/.well-known/apple-app-site-association":["Content-Type: application/json"]}` (`thu_KHPWA1.js`: 71 đạt · 1 hỏng; `npm test` tổng 81 đạt · 1 hỏng).
  Không có cách đạt A2 mà giữ ca này xanh. Các ca khác đều xanh (kể cả `thu_KHAASA1.js` 20 đạt · 0 hỏng khi có `dist/`).
  Phiếu không có `cong_cu/thu_KHPWA1.js` trong `## Phạm vi` và không có mục `## Bài thử cũ sửa` → máy KHÔNG tự sửa. Xin chủ quán: thêm vào phiếu `cong_cu/thu_KHPWA1.js` (Phạm vi) và mục `## Bài thử cũ sửa`.
  Đề xuất sửa (1 dòng, `thu_KHPWA1.js:263`): thêm vào `mong` khoá `'/.well-known/apple-app-site-association': ['Content-Type: application/json']` (ca vẫn bắt luật thừa lạ khác), đổi chữ ca thành "đúng 4 luật". Ca này xanh trên gốc ⇒ đây là sửa bài cũ làm nó đỏ trên phiếu mới, không phải ca hồi quy mới; sau khi sửa phải vẫn đỏ nếu `_headers` có luật thừa khác.
  Làm tiếp khi phiếu cập nhật: sửa ca, chạy lại `npm test`, `--day-du`, cổng `tinh` + `chay`, `/ra-soat`, báo cáo 7 mục.

## Phát hiện
- Chưa có.
