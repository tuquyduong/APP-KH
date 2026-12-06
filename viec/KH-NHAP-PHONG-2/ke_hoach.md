# KH-NHAP-PHONG-2 — kế hoạch

## Đọc (code thật)
- `src/khungNhin.js:16-31` `chuanLaiKhungNhin`: đang phóng → thẻ meta tạm `…, maximum-scale=1`, 100 ms sau trả lại `goc` (đã lọc maximum-scale, dòng 26/28) → trên iOS sẽ gỡ mất bản cố định.
- `src/khungNhin.js:53-58` `theoDoiKhungNhin` gọi một lần từ `src/main.jsx:31` → chỗ đặt bản cố định lúc mở App (không cần sửa `main.jsx`).
- `index.html:5` viewport gốc `width=device-width, initial-scale=1.0, viewport-fit=cover` — không đổi (A4).
- `src/iphone.js:17` `trongAppIphone()` — khung App iPhone (đọc `window.Capacitor`, không dò user-agent); khungNhin.js nhập hàm này (K12: cầu nối vẫn chỉ ở iphone.js).
- Bài cũ `thu_KHNHAP1.js` / `thu_KHIOSWEB5.js`: máy giả `win` KHÔNG có `navigator`, Chromium không phải iOS → đi đường "máy khác", hành vi cũ giữ nguyên → dự kiến KHÔNG phải sửa bài cũ.

## Phần 1 — nhận máy iOS + cố định maximum-scale=1
- **A (chọn):** trong `src/khungNhin.js`: `laMayIOS(nav)` (UA iPhone/iPad/iPod, hoặc "Macintosh" + `maxTouchPoints > 1`), `mayIOS(win) = laMayIOS(win.navigator) || trongAppIphone()`,
  `khoaTuPhongIOS(win, doc)` thêm `maximum-scale=1` (lọc bản cũ trước — không nhân đôi); `theoDoiKhungNhin` gọi nó đầu tiên. ~15 dòng, 1 file. Rủi ro: thấp — máy khác không đụng thẻ meta.
- B: gọi từ `main.jsx` riêng một dòng + hàm ở khungNhin.js. 2 file, ~16 dòng; không lợi gì (theoDoiKhungNhin đã là "lúc mở App"). Bỏ.

## Phần 2 — `chuanLaiKhungNhin` không gỡ bản cố định trên iOS
- ~~A: giữ dòng đặt tạm, chỉ hẹn "trả lại goc" khi không phải iOS~~ — vòng soát 1 bác: trên iOS ghi lại y hệt bản cố định thì không đổi gì → lớp dự phòng mất tác dụng.
- **A' (chọn sau soát):** iOS đang phóng → tạm ghi chuỗi KHÁC `…, maximum-scale=1, minimum-scale=1` rồi trả về bản cố định; máy khác như cũ. Lọc cả `minimum-scale` khi lấy gốc. ~4 dòng.
- B: nhánh riêng cho iOS (không đụng thẻ meta). Nhiều dòng hơn, mất tác dụng "đặt lại meta để iOS thu lại". Bỏ.

## Phần 3 — rà ô nhập (A3)
- Công cụ quét để ở NHÁP (không vào kho): dùng `dungMay` của `thu_KHMUA1b.js`, 390 px, đi mọi màn có ô nhập + mở bảng nổi, đọc `getComputedStyle(...).fontSize` mọi input gõ chữ / textarea / select / contenteditable nhìn thấy. Bảng vào `trang_thai.md`.
- Ô < 16px không do demo → `## Phát hiện` (không đổi cỡ chữ).

## Ca thử ↔ nghiệm thu (`cong_cu/thu_KHNHAP2.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 | laMayIOS: iPhone, iPad (cũ), iPod, iPadOS "Macintosh"+5 điểm chạm → true; Mac thật (Macintosh, 0 điểm), Android, Windows, rỗng / không có nav → false |
| A1 | khoaTuPhongIOS: iPhone / iPadOS / khung App (window.Capacitor giả ios) → meta có `maximum-scale=1` đúng MỘT lần, phần gốc giữ nguyên; gọi hai lần không nhân đôi |
| A1 | theoDoiKhungNhin (window/document giả iPhone) → sau khi gọi meta có `maximum-scale=1` |
| A1 | chuanLaiKhungNhin trên iPhone khi đang phóng 1,3 (+ lệch) → sau mọi hẹn giờ meta VẪN có `maximum-scale=1`; gọi nối hai lần vẫn có; bình thường → không đụng |
| A1 | Chromium (đổi userAgent iPhone; iPadOS Macintosh + maxTouchPoints 5): mở /menu → meta có maximum-scale=1; giả phóng 1,2 + visibilitychange/pageshow → sau 300 ms VẪN có |
| A2 | khoaTuPhongIOS / theoDoiKhungNhin trên Android, Windows, Mac → meta KHÔNG đổi; chuanLaiKhungNhin Android đang phóng → tạm thêm rồi trả lại đúng gốc (cách cũ) |
| A2 | Chromium userAgent Android: mở /menu → meta không có maximum-scale; `thu_KHIOSWEB5`, `thu_KHNHAP1` chạy lại xanh |
| A3 | bảng rà ô nhập trong `trang_thai.md` (công cụ nháp) |
| A4 | đọc `index.html`: viewport đúng nguyên chuỗi gốc, không có maximum-scale |
| K1 | chạy `thu_KHNHAP2.js` trên code gốc → ĐỎ (chưa có laMayIOS / khoaTuPhongIOS), lưu `bang_chung_do.txt`; sau vá xanh |
| K2 | `viec/KH-NHAP-PHONG-2/dot_bien_tay.js`: bỏ dòng gọi khoaTuPhongIOS · bỏ điều kiện iOS (đặt cả Android) · chuanLai trả goc cả trên iOS · bỏ nhánh Macintosh+cảm ứng (nhận nhầm iPadOS) · thêm: coi Mac thật là iOS (bỏ `> 1`) |

Luồng hợp lệ không bị chặn (K5): Android / máy tính không đổi thẻ meta (khách Android vẫn chụm phóng); iOS Safari vẫn chụm phóng (bỏ qua maximum-scale với thao tác người dùng); WKWebView (khung App iPhone, Zalo, Chrome iOS…) có thể KHÔNG — xem `## Câu hỏi` của trang_thai.md (sửa sau soát vòng 1–3). Chỉ thử tay được (K4 của phiếu).
Đường song song: `visibilitychange`, `pageshow`, `focusout` đều đi qua `chuanLaiKhungNhin` → một chỗ sửa phủ cả ba.

Soát kế hoạch (agent phụ chỉ đọc): không ra ngoài Phạm vi; không cách ngắn hơn; thiếu ca K1 → đã thêm; không đường song song nào khác đụng thẻ meta (chỉ khungNhin.js). Lưu ý: không viết chữ "Capacitor" trong khungNhin.js (K12); hàm không đọc `navigator` toàn cục.
