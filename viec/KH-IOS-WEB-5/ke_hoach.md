# KH-IOS-WEB-5 — kế hoạch

## Đã đọc
- `index.html:5` viewport `width=device-width, initial-scale=1.0, viewport-fit=cover` (không maximum-scale / user-scalable).
- `src/giaoDien/demo_1.css:4-5` body flex giữa, `.phone{ width:100%; max-width:480px; height:100dvh; overflow:hidden }` → nội dung tràn trong `.phone` bị CẮT
  (không làm `scrollWidth` của trang lớn hơn) — nên bài quét đo CẢ phần tử có mép phải > innerWidth, không chỉ `scrollWidth`.
- `src/giaoDien/giaoDien.css:133` ô nhập 16px (KH-GD-1) — không phải kiểu "phóng khi bấm ô".
- Không có luật `html{}` nào trong `src/giaoDien/*.css` (grep `^html`), không có `touch-action:manipulation`, không `text-size-adjust`.
- Khung App iPhone chưa có hàm "quay lại App" trong web (grep `messageHandlers|khiQuayLai` ở `src/` rỗng) → dùng `visibilitychange` + `pageshow`.
- Nhánh `viec/KH-IOS-WEB-4` chưa có ở nhánh này (grep `--an-tren` rỗng; người gác không cho fetch nhánh khác) → làm phần của WEB-5, không đụng tai thỏ.

## Phần 1 — quét tràn ngang (A1)
- A: bài quét Chromium mọi tuyến × 360/390/430 × chữ 100/130 (một máy mỗi cỡ, song song) — chỉ sửa chỗ tràn THẬT. ~150 dòng thử.
- B: thêm luật chung `overflow-x:hidden` cho html/body "phòng xa" — 1 dòng nhưng giấu lỗi (phần tử vẫn bị cắt) và có thể đổi `position:sticky`. LOẠI.
- Kết quả quét trên gốc (bb4f0b1): 0 / 252 ca tràn (Chromium; bộ lọc lúc đó sai — soát kế hoạch bắt; bản cuối 0 / 258, xem ra_soat.md; WebKit không có ở máy) → KHÔNG sửa CSS màn nào (Cấm: không dịch bố cục màn đang đúng).

## Phần 2 — khoá chạm đúp phóng (A2)
- A: `html{ touch-action:manipulation; -webkit-text-size-adjust:100% }` ở `giaoDien.css` (vòng 2 bỏ bản không tiền tố — Chromium coi hai tên là một thuộc tính, viết một lần đủ) — 1 luật. Chụm hai ngón VẪN phóng được (trợ năng).
- B: `maximum-scale=1` trong `index.html` — cấm sửa, chờ chủ quán (ghi `## Câu hỏi`).

## Phần 3 — chuẩn lại khung nhìn khi quay lại từ nền (A3)
- A: `src/khungNhin.js` (~30 dòng): `khungNhinLech({scrollX, scale})` thuần; `chuanLaiKhungNhin(win, doc)` — lệch thì `scrollTo(0, y)`; đang phóng thì tạm thêm
  `maximum-scale=1` vào thẻ meta (cách hay dùng để iOS bỏ phóng — chưa đo trên WebKit) rồi trả lại nội dung đã lọc maximum-scale sau ~100 ms (gọi hai lần nối nhau không kẹt — soát vòng 1, 2); lệch ngang ở window, `.phone`, `.screens` kéo về 0 NGAY (trả meta sau ~100 ms; lệch ngang kéo về NGAY); `theoDoiKhungNhin()` nghe `visibilitychange` + `pageshow`. `main.jsx` gọi 1 lần.
- B: gắn vào `useEffect` của `App.jsx` (đã có một `visibilitychange`) — trộn việc quảng cáo với việc khung nhìn, không thử thuần được. LOẠI.

## Ca thử ↔ nghiệm thu
| Nghiệm thu | Ca trong `cong_cu/thu_KHIOSWEB5.js` |
|---|---|
| A1 | "danh sách quét phủ MỌI trang của duongDan.js"; 258 ca `A1 [màn cỡ chữ] không tràn ngang`; bảng `ra_soat.md` |
| A2 | 4 ca tĩnh `A2 html{…}` (touch-action, -webkit-text-size-adjust, nằm ở giaoDien.css, không viết thừa bản không tiền tố) + `A2 Chromium: html có touch-action: manipulation` + `A2 index.html KHÔNG bị đổi` |
| A3 | 12 ca `khungNhinLech`, 11 ca `chuanLaiKhungNhin` (máy giả: bình thường, lệch window / .screens / .phone, phóng, gọi hai lần, không meta, đang ẩn), 2 ca chỗ gọi, 3 ca Chromium (lệch → chuẩn lại, cả visibilitychange + pageshow; bình thường → không làm gì) |
| A4 | `ra_soat.md` + `trang_thai.md ## Phát hiện` (phần Swift) |
| A5 | ca `A5 src/khungNhin.js không có chữ tiếng Việt cho khách`; K10 của bộ kiểm |
| K2 | `dot_bien_tay.js` 18 đột biến (4 của phiếu: bỏ touch-action · min-width:420px ở thẻ · width:110vw lớp phủ · bỏ chuẩn lại; + 14 thêm qua 2 vòng soát) |
Luồng hợp lệ không bị chặn (K5): bình thường không cuộn / không đổi meta (ca A3 "bình thường"); vùng cuộn ngang có chủ ý (`.filter-row`, `.ss-khung`) không tính tràn; chụm phóng vẫn được (meta trả lại); không `text-size-adjust` không tiền tố (chữ to theo cài đặt máy ở Android giữ nguyên).
