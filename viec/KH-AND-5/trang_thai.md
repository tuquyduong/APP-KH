# KH-AND-5 — trạng thái
HEAD ĐÃ KIỂM: 171937d3091557e34b85cc212121402223a59ebf
## Kết quả kiểm (01.01.2027)
- `--day-du`: 215 đạt · 0 hỏng. thu_KHAND2B có trình duyệt 188 · 0, không trình duyệt 77 · 0; trên gốc 1564d955 đỏ (xem bang_chung_do.txt).
- Người soát chạy có trình duyệt, 0 hỏng: KHPHIENTAB 55, KHNHANH1 231, KHIOSWEB2 337, KHMAYCHUNG 15, KHSUATONG1 53, KHDONGY2 98, KHHD69 23, KHTBIOS 49.
- Bài học: ca W5 của KH-AND-4 mô phỏng "mất phiên" bằng sự kiện của TRANG KHÁC nên xanh trên chính đường lỗi; ca hai trang viết lần đầu cũng xanh trên bản lỗi vì máy giả trả lời quá nhanh. Phải cho trang nền thoát muộn thì mới đỏ.
## Soát độc lập (HEAD e48a0e90): ĐẠT, không lỗi nặng / vừa
- Lỗi nhẹ 1 (bước nhìn lại dấu có thể xoá nhầm nhắc của khách vừa đăng nhập) → ĐÃ SỬA đúng dòng người soát đề nghị, ca Z8, đột biến bị bắt.
- Lỗi nhẹ 2: máy im rồi sống lại LẦN HAI trong cùng một lượt khách nhìn App thì hộp còn mời "Bật lại"; ẩn rồi mở lại App là hết → GIỮ (thuộc `androidMay.js`, ngoài phiếu).
- Đột biến lọt đáng kể (m08, m09, m11, m17) → đã thêm ca Z8–Z10, T11b, Z5 chặt hơn; chạy lại bốn cái: Z8, Z9, Z10, Z5 bắt được. m13, m18 không gấp.
- Hàng nghìn thứ tự ngẫu nhiên 1–4 trang: không thấy quên dấu khi máy xếp một hàng đợi chung; dấu kẹt oan lúc có trang đang nối giảm 47 → 7 trên 4.500, tự hết khi khách quay lại App.
## Phát hiện
- Rất hiếm: trang nền đặt lại nhắc sau khi trang kia đã dọn, rồi phần riêng chết trong vài mili giây → dấu `1` mà máy còn nhắc cũ; lần nối sau lúc vãng lai vẫn dọn.
- Chưa thử trên điện thoại Android thật.
## Báo cáo
1 VIỆC: trang nằm nền không ghi lại dấu "chưa xoá". 2 ĐÃ LÀM: api.js, App.jsx, nhacAndroid.js, HopQuyenNhac.jsx. 3 BÀI THỬ: thu_KHAND2B.js (W5, W5k, W10–W14, T11, T11b, T12, Z3–Z10). 4 ĐÃ RÀ K4: mọi chỗ gọi xoaToken, xoaHetMay. 5 KHÔNG ĐỔI: web thường, App iPhone, App Android bản cũ, chữ, khoá nội dung, cửa POS. 6 CHƯA KIỂM: điện thoại thật. 7 CHỦ QUÁN THỬ: khi có gói 1.1.0.
