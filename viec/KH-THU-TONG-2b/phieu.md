# KH-THU-TONG-2b — chạy lại các bài thử có phần trình duyệt ở trạng thái BẬT (Chính sách bản 3 + Điều kiện giao dịch chung)

## Mục tiêu
Main cec6887 đã bật PHIEN_BAN_CHINH_SACH = 2 và BAT_DIEU_KIEN = true (KH-CS-2-BAT). Chạy từng bài cong_cu/thu_*.js có Playwright (113 bài) trong Chromium ở bản bật.
Bài đỏ vì ghi cứng trạng thái tắt → sửa bài thử cho đọc trạng thái từ src/chinhSach.js (trạng thái tắt vẫn tương đương bản cũ). KHÔNG đổi src/.

## Phạm vi
viec/KH-THU-TONG-2b/**
cong_cu/thu_KHSINH1.js
cong_cu/thu_KHUI3d.js
cong_cu/thu_KHUI4.js

## Nghiệm thu
- A1 113 bài trình duyệt chạy ở bản bật, kết quả ghi trong trang_thai.md.
- A2 bài đỏ do ghi cứng trạng thái tắt: xanh sau sửa; đỏ sẵn trước khi bật (gốc cb67838) chỉ ghi lại.
- A3 `KHONG_TRINH_DUYET=1 npm test` xanh; cổng tinh + chay ĐẠT.

## Bài thử cũ sửa
- cong_cu/thu_KHSINH1.js — A1 thẻ Ngày sinh đứng sau thẻ Thông tin thêm khi PHIEN_BAN_CHINH_SACH ≥ 2 (thẻ Email / Giới tính chen giữa). Chỉ đổi ca Chromium.
- cong_cu/thu_KHUI3d.js — A3 đếm nút xưng hô ở khối .pf-chips ĐẦU (nút Giới tính của thẻ Thông tin thêm cũng .pf-chips). Chỉ đổi ca Chromium.
- cong_cu/thu_KHUI4.js — A6 nhóm Chính sách: dòng ĐẦU nhóm là Điều kiện giao dịch chung khi BAT_DIEU_KIEN (Chính sách riêng tư thành dòng 5, ngoài màn nên chưa có bút). Chỉ đổi ca Chromium.

## Bài thử đỏ
không — không đổi src/; chỉ sửa ca Chromium của 3 bài thử cũ ghi cứng trạng thái tắt (đỏ trong Chromium trên gốc cec6887, ghi ở bang_chung_do.txt; GitHub không có trình duyệt nên không đếm được đỏ)

## Câu hỏi
(không)

## Phát hiện
- Đỏ sẵn trên gốc cb67838 (trước khi bật), không liên quan chính sách: thu_KHNHANH2 A1, thu_KHNHANMON B3 + luồng trang chủ, thu_KHSUATONG1 LM, thu_KHIOSWEB5 A1 (thiếu trang thongbao trong danh sách quét).
