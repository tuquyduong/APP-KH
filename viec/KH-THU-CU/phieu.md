# KH-THU-CU — Sửa 2 bài thử trình duyệt cũ đang đỏ (không đổi code App)
<!-- Việc thường [Th] (dọn bài thử). Chủ quán 25.12 08:23: "làm tất cả những việc bạn có thể". Model: Opus (chat làm thẳng). -->
## Mục tiêu
Hai bài Chromium đỏ CẢ TRÊN main từ KH-NHAP-MA-2 (khách không thấy gì, nhưng cổng máy làm việc đỏ, che lỗi thật):
1. thu_KHNHANH1 — 3 ca "nhan-ma-an-hien-360/390/430": bấm hàng "Nhập mã hoá đơn" ở Ưu đãi, mà hàng này nay mặc định TẮT (đã chuyển sang Tài khoản, `hien.ud.nhapMa` = false).
   Sửa: ca bật `hien.ud.nhapMa` qua kho nội dung trên máy (`kh_nd_ban`) rồi đi đường cũ — điều kiện kiểm giữ nguyên.
2. thu_KHIOSWEB5 — A1 "danh sách quét phủ MỌI trang": thiếu trang `nhapma` (thêm ở KH-NHAP-MA). Sửa: thêm `/nhapma` vào danh sách quét.
## Phạm vi
cong_cu/thu_KHNHANH1.js
cong_cu/thu_KHIOSWEB5.js
viec/KH-THU-CU/phieu.md
viec/KH-THU-CU/bang_chung_do.txt
viec/KH-THU-CU/trang_thai.md
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
- cong_cu/thu_KHNHANH1.js — ca nhan-ma-an-hien: bật hien.ud.nhapMa (luật KH-NHAP-MA-2: hàng ở Ưu đãi mặc định tắt); điều kiện kiểm giữ nguyên.
- cong_cu/thu_KHIOSWEB5.js — danh sách MAN thêm ['nhapma', '/nhapma', true] (trang mới của KH-NHAP-MA).
## Bài thử đỏ
không — việc chỉ sửa bài thử (không đổi src/): hai bài vốn ĐỎ trên main, xanh trên nhánh (bang_chung_do.txt)
## Nghiệm thu
- KHNHANH1 Chromium 231/0 (main 216/3); KHIOSWEB5 Chromium 379/0 (main 372/1). Phần không trình duyệt không đổi số ca.
## Câu hỏi
(không)
