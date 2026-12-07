# KH-SUA-NHO-3 — trạng thái

## Đối chiếu bản chụp (bước 1.4)
Nhánh `viec/KH-SUA-NHO-3`, HEAD = FETCH_HEAD = `2bf4b56` lúc bắt đầu. Ba dòng log:
- 2bf4b56 PHIEU: KH-SUA-NHO-3
- 2cd0b39 PHIEU: KH-TN-3
- 5b8c344 gop-23: KH-SUA-TONG-1 (...)

Ghi chú: máy chạy bằng Sonnet; không có agent phụ để soát → "chưa có soát độc lập" (đã tự rà, xem dưới). Hook của môi trường không đòi git config / amend / rebase.

## Câu hỏi
Không còn câu hỏi mở.

## Phát hiện
- `cong_cu/thu_KHADMIN1.js` (ngoài Phạm vi) chỉ nạp CSS của `main.jsx`, KHÔNG nạp `thanh_duoi.css` (do `ThanhTab.jsx` import) → trong bài đó `--thanh-cao` không có. Cách xử lý ở đây: `var(--thanh-cao, 52.5px)` có số dự phòng (số của thanh cũ) trong `che_do_sua.css` / `demo_tracnghiem.css`. Bản đầu không có số dự phòng làm KHADMIN1 đỏ (thanh sửa bay lên đầu màn, che nút bút) — bắt được nhờ chạy bài Chromium liên quan.
- `origin/main` đã tiến tới `099956c` (KH-TN-3 gộp) trong lúc làm; nhánh này không merge/rebase (luật cứng); diff soát dùng `origin/main...HEAD` sạch (9 tệp, đều trong Phạm vi).
- Thanh sửa / lời báo nổi / đệm cuối màn khi đang Chế độ sửa (`.cms-on .screen` 170 px, `.cms-on .toast` 150 px — cùng tệp `che_do_sua.css`, trong Phạm vi) cũng cứng theo thanh cũ; đã đổi cùng cách (suy ra từ A1: không thì thanh sửa mới cao hơn che mất lời báo / chữ cuối màn).

## Nghiệm thu — từng mục + bằng chứng
- A1 thanh sửa trên thanh tab, hở 33 px: `thu_KHSUANHO3` — 3 cỡ (360/390/430) với vùng an toàn giả 34 px: "kheBar" 32–34 px; màn rộng 1280: bottom 24 px không đổi. Đỏ trên gốc (đáy thanh sửa 758 > đỉnh thanh tab 749).
- A2 `.toast` hở 43 px, màn rộng giữ 96 px: cùng bài (3 cỡ + 1280); thêm ca "đang Chế độ sửa: toast nằm trên thanh sửa".
- A3 `src/api.js`: 401 muộn của token cũ không xoá token mới, không gọi `khiHetPhien`: 3 ca fetch giả ở phần thuần (token cũ → đăng xuất + đăng nhập lại; 401 token hiện tại như cũ; 401 muộn khi đã đăng xuất). Đỏ trên gốc: `{"kq":401,"token":"","hetPhien":1}`.
- K5: KHTHANHDUOI1 51/0, KHSUA1 27/0, KHSUATONG1 51/0, KHADMIN1 177/0, KHADMIN2 75/0, KHMK1 208/0, KHIOSWEB4 89/0 (Chromium); `npm test` 115/0; `--day-du` (KHONG_TRINH_DUYET=1, có dựng) 118/0.
- K1: `cong_cu/thu_KHSUANHO3.js` — 9 ca phần thuần (SỐ CA 9) + 13 ca Chromium = 22; đỏ 14 / xanh 8 trên gốc (`bang_chung_do.txt`).
- K2: `dot_bien_tay.js` 12 đột biến (4 cho A3, 3 cho A1, 5 cho A2 / Chế độ sửa), BẮT Ở CỔNG 12 · SÓT 0 (`ket_qua_dot_bien.txt`).
- K3: xem cuối tệp (cổng).

## Báo cáo 7 mục
1. VIỆC: KH-SUA-NHO-3 — thanh sửa /admin và lời báo nổi không đè thanh tab dưới mới; 401 về muộn không xoá phiên mới.
2. ĐÃ SỬA: `src/api.js` (+ điều kiện `docToken() === token` trước khi xoá phiên); `thanh_duoi.css` (4 biến khe, MỘT chỗ đặt số); `che_do_sua.css` (`.cms-bar` bottom, `.cms-on .screen`, `.cms-on .toast` theo `--thanh-cao`; màn ≥ 1024 px giữ 170/150 và 24 px của man_rong); `demo_tracnghiem.css` (`.toast` bottom theo `--thanh-cao`, màn rộng 96 px). Khoảng 20 dòng code. `thu_KHTHANHDUOI1.js` KHÔNG phải sửa.
3. BÀI THỬ: như trên; bài mới `thu_KHSUANHO3.js`, đột biến 12/12 bị bắt.
4. ĐÃ RÀ K4: `grep` mọi chỗ `bottom:` số cứng liên quan thanh dưới trong `src/giaoDien` — còn lại `.cms-on` chỗ khác không đụng thanh tab; chỗ gọi `xoaToken` + `khiHetPhien` chỉ ở `goiThat` (api.js). Các nơi khác gọi `xoaToken()` (đăng xuất…) không đổi.
5. CHƯA KIỂM: trên iPhone thật (vùng an toàn thật; chỉ giả 34 px bằng cách thay `env()` trong CSS khi thử); vòng đua 401 thật ngoài mạng; chưa có soát độc lập (`/ra-soat`) vì máy không khởi chạy được agent phụ — đã tự rà diff.
6. GIT: nhánh `viec/KH-SUA-NHO-3`, push từng bước; không merge / PR / force.
7. BÀI HỌC: (KHOÁ) đã có `thu_KHSUANHO3` khoá cả ba lỗi. (NGUYÊN TẮC, đề xuất ngoài Phạm vi) số cứng "đáy = 86/96/150/170 px" tính theo thanh cũ lặp ở nhiều tệp → mỗi lần đổi thanh tab là phát sinh lỗi; nay dồn về biến `--thanh-khe-*` — đề xuất mục K9 trong `KHUON_LOI.md`: "mọi thứ nổi ở đáy màn đặt theo `--thanh-cao`, không số cứng". (BỎ) bài KHADMIN1 chỉ nạp CSS của main.jsx — đã nêu ở Phát hiện, làm sau nếu cần.

## Cổng cuối (KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . origin/main HEAD viec/KH-SUA-NHO-3)
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: 48cb267

## Chat App KH khi gộp (07.12.2026 13:00, gop-25)
- Soát: chat đọc diff `src/` (api.js, thanh_duoi.css, che_do_sua.css, demo_tracnghiem.css) — ĐẠT; đổi thêm `.cms-on .screen` / `.cms-on .toast` cùng tệp: DUYỆT.
- Kiểm sau gộp (cùng KH-TN-3): `KHONG_TRINH_DUYET=1` 116/0; build đạt; Chromium KHSUANHO3 22/0, KHTHANHDUOI1 51/0, KHSUATONG1 51/0, KHADMIN1 177/0, KHTN3 61/0.
