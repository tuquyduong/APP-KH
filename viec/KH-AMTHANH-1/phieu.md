# KH-AMTHANH-1 — Màn mở: chạm bất kỳ chỗ nào để bật tiếng (chủ quán 24.12 21:10)
<!-- Việc thường [Th] (giao diện). Model: Opus (chat làm thẳng). -->
## Mục tiêu
Chủ quán 24.12 21:10: "màn loading lúc đầu … phải bấm vào nút "âm thanh" mới thấy tiếng — có thể bấm vào bất kỳ chỗ nào trên màn hình để bật tiếng không?"
Trình duyệt không cho tự phát tiếng khi khách chưa chạm (luật của trình duyệt), nên tiếng vẫn TẮT lúc mở; đổi cách chạm:
1. Tiếng đang tắt → chạm LẦN ĐẦU bất kỳ chỗ nào trên màn mở = BẬT TIẾNG (ở lại màn mở, nhạc phát tiếp đúng nhịp như nút âm thanh).
2. Chạm lần sau (hoặc tiếng đã bật sẵn trong phiên) = vào App như cũ. Chạm lần đầu mà máy không phát được tiếng → lần sau vẫn vào App (không kẹt).
3. "Bỏ qua" vẫn vào App ngay; nút âm thanh vẫn bật / tắt như cũ; màn mở vẫn tự vào App sau ~6 giây.
## Phạm vi
src/components/ManDau.jsx
cong_cu/thu_KHAMTHANH1.js
viec/KH-AMTHANH-1/phieu.md
viec/KH-AMTHANH-1/bang_chung_do.txt
viec/KH-AMTHANH-1/trang_thai.md
thiet_ke/QUYET_DINH_APPKH.md
## Bài cũ đổi theo luật mới
(không)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `node cong_cu/thu_KHAMTHANH1.js` xanh (tĩnh + Chromium): chạm lần 1 → tiếng phát, màn mở còn; chạm lần 2 → vào App; "Bỏ qua" → vào App ngay; tiếng đã bật trong phiên → chạm lần 1 vào App; phát lỗi → chạm lần 2 vẫn vào App.
- Không thêm chữ mới cho khách (không khoá /admin mới).
- Thử tay (điện thoại, mở App lần đầu trong ngày): chạm giữa màn mở → nghe nhạc; chạm lần nữa → vào Trang chủ. (iPhone gạt im lặng thì không nghe — do máy.)
## Câu hỏi
(không)
