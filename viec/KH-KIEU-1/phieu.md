# KH-KIEU-1 — trang mở lên mất hết màu sắc, trình bày: tự chữa
<!-- Chat App KH, 01.01.2027. Chủ quán giao 01.01 11:58. Gặp trên web thật 29.12 20:51 (Android) và 31.12 05:52 (App KH). -->
## Nguyên nhân
- Trang chỉ xin tệp kiểu `/assets/index-*.css` MỘT lần (`index.html`, thẻ `link` do Vite chèn). Lần đó hỏng (đứt mạng, máy chủ trả 5xx, hoặc trả `index.html` thay tệp) thì App vẫn chạy nhưng không có kiểu, không ai xin lại. Mở lại thì đẹp vì lần đó trang xin lại từ đầu (thường `sw.js` đã kịp tải riêng tệp đó).
- Dựng lại được trong Chromium cả ba kiểu hỏng: lần 1 mất kiểu, lần 2 đẹp, đúng như hai lần gặp thật. Mở thường 25 lần, lên bản mới 15 lần: không tự xảy ra. Vì sao hai lần đó tệp tải hỏng thì KHÔNG truy được (không có nhật ký mạng). Hai lần đều sau khi gộp bản có đổi giao diện (17 phút và khoảng 2 giờ): trùng thời điểm, chưa phải bằng chứng.
## Hành vi
- `index.html`: đoạn mã nhỏ đặt trước mọi tệp, nghe lỗi tải tệp kiểu / tệp JS chính của App (kể cả tệp kiểu tải xong mà rỗng: máy chủ trả HTML thì Chrome không báo lỗi); hỏng thì xin lại với `?lai=<n>` (bỏ qua bản hỏng trình duyệt đã nhớ), giãn dần 0 · 1 · 3 · 9 · 10… giây, tối đa 8 lần.
- `public/sw.js`, `/assets/*`: bản mạng hỏng (lỗi, 5xx, HTML) → xin lại một lần, bỏ bộ nhớ đệm; lưu vào kho ở nền, kho đầy không làm khách mất tệp.
- Không có gì mới cho khách thấy, không chữ mới.
## Ảnh hưởng
ĐỔI: chỉ khi tệp `/assets` tải hỏng. GIỮ NGUYÊN: lần tải đúng (không thêm yêu cầu nào), luật vỏ / dọn bản cũ của `sw.js`, Google Fonts, App iPhone (không dùng sw.js), `_headers`.
## Phạm vi
index.html
public/sw.js
cong_cu/thu_KHKIEU1.js
cong_cu/thu_KHTOPPING1.js
viec/KH-KIEU-1/*
- `thu_KHTOPPING1.js` C6 khoá dấu băm của `public/sw.js` và dặn "đổi có chủ ý thì cập nhật SW_BAM": chỉ đổi đúng hằng số đó.
## Cấm
`src/`, `public/_headers` (HT-2 của Hạ tầng), `package.json`, `.github/`, `tu_chay/`.
## Thư viện mới
không
## Soát bảo mật
có
## Nghiệm thu
- A1 tệp kiểu hỏng 1 lần, 3 lần (đứt mạng, 503, HTML nhớ lâu): trang tự đẹp lại, không phải tải lại.
- A2 tệp JS chính hỏng 1 lần: App vẫn lên.
- A3 tải đúng thì không thêm yêu cầu nào; tệp lạ, khác miền không bị đụng; có trần số lần.
- A4 sw.js: bản hỏng thì xin lại đúng một lần, không lưu bản hỏng; kho đầy vẫn trả tệp.
- `--day-du`, hai cổng xanh; thu_KHPWA1 có trình duyệt 0 hỏng.
## Câu hỏi
(không)
