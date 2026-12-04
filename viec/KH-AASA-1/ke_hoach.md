# Kế hoạch KH-AASA-1 — tệp apple-app-site-association

## Đã đọc (code thật, 04.12.2026)
- `public/_headers`: 4 khối (`/sw.js`, `/index.html`, `/`, `/assets/*`), mỗi khối một dòng đường dẫn + một dòng thụt 2 dấu cách.
- `vite.config.mjs`: không đặt `publicDir` → mặc định `public/`; không chỉnh gì về tệp chấm.
- `kiem_tra_truoc_khi_giao.js:267-279`: chạy MỌI `cong_cu/thu_*.js` (bài mới tự được nhặt, không phải đăng ký); `--day-du` chạy `vite build` rồi kiểm `dist/`.
- `public/.well-known/` chưa có. Không có `K5`/`sw.js` liên quan: không đổi.

## Phương án
| Phần | A | B | Chọn |
|---|---|---|---|
| Phục vụ tệp | tệp tĩnh `public/.well-known/apple-app-site-association` + khối `_headers` (2 tệp, ~30 dòng) | hàm Cloudflare Pages Functions trả JSON (thêm thư mục `functions/`, ngoài Phạm vi, thêm mã chạy) | **A** — ít dòng, đúng phiếu |
| Bài thử | 1 bài thuần `cong_cu/thu_KHAASA1.js` (~80 dòng): đọc tệp, kiểm cấu trúc, kiểm `_headers`, nếu có `dist/` thì so byte | thêm bước dựng vite trong bài | **A** — dựng vite đã có ở `--day-du`; bài chỉ so `dist/` khi có |
| Đột biến | `viec/KH-AASA-1/dot_bien_tay.js` chạy tay trên bản sao ở nháp, 5 đột biến | — | A |

## Ca thử ↔ Nghiệm thu
| Nghiệm thu | Ca trong `thu_KHAASA1.js` |
|---|---|
| A1 | tệp có; không đuôi `.json`; ≤ 128 KB; JSON hợp lệ; UTF-8 (có chữ có dấu trong `comment`); đúng 1 `appIDs` = `H63NR49G2U.com.tuquyduong.app`; thành phần đầu `/admin*` + `exclude:true`; thành phần sau `/*` không `exclude`; đúng 2 thành phần; thụt 2 dấu cách |
| A2 | `_headers` có khối `/.well-known/apple-app-site-association` + dòng `  Content-Type: application/json` |
| A3 | nếu có `dist/`: tệp trong `dist/.well-known/` y hệt nguồn, `dist/_headers` có khối A2 (ở `--day-du`; kiểm tay bằng `vite build`) |
| A4 | `_headers` vẫn đủ 4 khối cũ, đúng thứ tự, đúng giá trị `Cache-Control`; ngoài ra `git diff --name-only` chỉ chứa tệp trong Phạm vi (kiểm ở `/ra-soat`/cổng `tinh`) |

## K5 — luồng hợp lệ không bị chặn
Không đổi code App, `sw.js`, `vite.config.mjs`, `index.html`. Khối `_headers` mới đứng SAU 4 khối cũ → thứ tự cũ giữ nguyên. Đường `/.well-known/...` không trùng `/assets/*` hay `/`.

## Đường song song cần canh
- `/admin*` loại: nếu thứ tự đảo (`/*` trước) Apple bắt `/admin` mở App → đột biến "đặt `/*` trước".
- Cloudflare có thể trả `application/octet-stream` cho tệp không đuôi → khối `_headers` bắt buộc (đột biến "bỏ Content-Type").
- Cổng `chay` A16: `SỐ CA` ghi khi chạy `KHONG_TRINH_DUYET=1` (bài thuần, không khác nhau).

## Rủi ro
- Vite có thể không chép thư mục bắt đầu bằng chấm → nếu vậy ghi `## Câu hỏi`, không sửa `vite.config.mjs` (phiếu cấm).
- Soát kế hoạch bằng agent phụ: bỏ qua ở bước 3 vì việc 2 tệp tĩnh; sẽ soát độc lập bằng `/ra-soat` (bước 8).
