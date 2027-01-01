# KH-KIEU-1 — trạng thái
HEAD ĐÃ KIỂM: bb3f4b541f2db761938d14b902a76ccac0b62cad
## Kết quả kiểm (01.01.2027)
- `--day-du`: 215 đạt · 0 hỏng. Có trình duyệt: thu_KHKIEU1 24 · 0, thu_KHPWA1 74 · 0, thu_KHNHANH2 72 · 0, thu_KHIOSWEB1 165 · 0.
- Gốc 34abae89: bài mới đỏ 20 / 24 (có trình duyệt), xem bang_chung_do.txt.
## Soát độc lập (01.01.2027, HEAD 4be4ec96): ĐẠT, không lỗi nặng / vừa, 5 lỗi nhẹ
- N1 qua sw.js thì `?lai=` mất tác dụng → ĐÃ SỬA (sw.js layAssets), ca S2b + T6, đột biến bị bắt.
- N2 hết 8 lần (khoảng 53 giây) thì thôi → GIỮ: có trần là cố ý; khách mở lại là xin lại từ đầu.
- N3 T5 không chạm layAssets thật → thêm T6. N4 câu nguyên nhân chắc quá → sửa phiếu. N5 chia nhỏ mã về sau → ghi vào "SAU NÀY" của sw.js.
- Đột biến: 15 thử, 11 bắt; hai cái đáng thêm ca đã thêm (S6 waitUntil, B7 cssRules ném lỗi); hai cái còn lại không đổi gì với khách.
- Không thấy: App chạy hai lần, lặp vô hạn, sai thứ tự kiểu, hỏng /admin, hỏng khi sw.js cũ gặp index mới.
- Chưa soát được: Safari, Chrome 69, App iPhone / Android thật, header thật của tuquyduong.com.
## Phát hiện (ngoài phiếu)
- Cloudflare Pages trả trang chủ thay cho tệp /assets không có. Có thể chặn từ gốc bằng `public/assets/404.html`; chưa thử, nên bàn cùng HT-2 (chat Hạ tầng).
- HT-2 thêm CSP thì phải cho phép đoạn mã trong trang ở index.html.
## Báo cáo
1 VIỆC: trang mất màu thì tự chữa. 2 ĐÃ LÀM: index.html, public/sw.js. 3 BÀI THỬ: thu_KHKIEU1.js (mới), thu_KHTOPPING1.js (dấu băm). 4 ĐÃ RÀ K4: mọi chỗ xin /assets (index.html, sw.js layAssets, luuTep khi lên bản); dangKySW.js so tên tệp không bị ảnh hưởng. 5 KHÔNG ĐỔI: lần tải đúng không thêm yêu cầu, `_headers`, App iPhone không dùng sw.js. 6 CHƯA KIỂM: như mục soát. 7 CHỦ QUÁN THỬ: mở tuquyduong.com vài lần như thường, trang luôn có màu.
