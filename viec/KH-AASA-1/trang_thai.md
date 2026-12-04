# Trạng thái KH-AASA-1 — XONG phần máy; chờ gộp + tên miền chuyển rồi thử tay `curl`

## Bước 1 — đối chiếu bản chụp (04.12.2026)
- Nhánh `viec/KH-AASA-1`; cây sạch; lúc mở HEAD = `9fb5b0f`. Phiếu bản 2 (`67f0943`) thêm `cong_cu/thu_KHPWA1.js` vào Phạm vi + mục `## Bài thử cũ sửa`.

## Đã làm
- `public/.well-known/apple-app-site-association` (A1) và khối mới cuối `public/_headers` (A2) — commit `68bcd12`.
- `cong_cu/thu_KHAASA1.js`: gốc 4 đạt · 10 hỏng (ĐỎ) → đã vá 18 đạt · 0 hỏng (cây sạch; có `dist/` thì 20). `SỐ CA cong_cu/thu_KHAASA1.js: 18`.
- `dot_bien_tay.js`: 11 đột biến + dòng gốc chưa vá — đều ĐỎ; đối chứng không đột biến XANH.
- A3: `npm run build` chép `dist/.well-known/apple-app-site-association` byte y hệt nguồn; `dist/_headers` có khối A2. Không sửa `vite.config.mjs`.
- Bài thử cũ sửa (phiếu bản 2): `cong_cu/thu_KHPWA1.js` ca A5 — thêm khoá `/.well-known/apple-app-site-association` vào `mong`, chữ ca "đúng 5 luật"; ca vẫn bắt luật thừa / thiếu khác; số ca không đổi (`SỐ CA cong_cu/thu_KHPWA1.js: 53`) — commit `865d166`.
- Câu hỏi của máy (A5 đỏ ngoài Phạm vi) đã được chủ quán duyệt trong phiếu bản 2 → đóng.

## Kết quả kiểm (máy làm việc, 04.12.2026)
- `npm test`: 82 đạt · 0 hỏng. `node kiem_tra_truoc_khi_giao.js --day-du`: 85 đạt · 0 hỏng (vite build, dist/index.html, K2d đạt).
- Cổng `tinh` (base `ac1a3ad`, không kéo được `main` — người gác chỉ cho kéo nhánh việc): trước khi ghi dòng HEAD ĐÃ KIỂM chỉ đỏ A19 (thiếu dòng này).
- Cổng `chay`: <chưa ghi>

## Soát độc lập (`/ra-soat`, agent riêng)
- Kết luận: ĐẠT về code, bài thử, phạm vi; nghiệm thu 6/7 lúc soát — mục thiếu K3 (trang_thai.md / HEAD ĐÃ KIỂM / kết quả cổng), nay đã bổ sung ở file này.
- Lỗi tài liệu tìm được và đã sửa: (1) `bang_chung_do.txt` còn câu "không đổi bài thử cũ nào" — đã thay bằng đoạn Bài thử cũ sửa; (2) `trang_thai.md` còn "DỪNG" / Câu hỏi cũ — đã viết lại; (3) thiếu dòng `SỐ CA cong_cu/thu_KHPWA1.js: 53` — đã thêm.
- Nghi ngờ (không chặn): `thu_KHAASA1.js:41-49` chỉ chặn `webcredentials` và kiểm cấu trúc `applinks`; khoá thừa khác (`appclips`…) không bắt — A1 đã khoá bằng so byte nội dung phiếu nên không ảnh hưởng nghiệm thu. `ke_hoach.md` còn ghi "5 đột biến" (thực tế 11) — không quan trọng.
- Chưa soát được: hành vi thật của Cloudflare với đường `/.well-known/…` và việc Apple CDN nhận tệp → bước thử tay dưới đây.

## Bước thử tay SAU khi gộp + tên miền đã chuyển (chủ quán / chat App KH)
```bash
curl -sI https://tuquyduong.com/.well-known/apple-app-site-association
```
Mong: `HTTP/2 200`, `content-type: application/json`, KHÔNG có dòng `location:`. (Chưa chạy — tên miền chưa chuyển / chưa gộp.)

## Phát hiện
- Không kéo được `main` vào máy làm việc (người gác chặn `git fetch origin main`) → cổng chạy với base `ac1a3ad`; chat App KH chạy lại cổng với base thật trước khi gộp.

HEAD ĐÃ KIỂM: 865d166
