# KH-THU-NGAY-1 — bài thử không đỏ theo ngày trên lịch
<!-- Chat App KH, 30.12.2026. Chỉ sửa bài thử, không đụng mã App. Máy Android báo ở YEU_CAU_ANDROID_GUI_APPKH_29122026.md mục 4. -->
## Hành vi
Ca S1 "màn mở ghi Đông Y Dưỡng Thể" của `thu_KHUI5a.js` vẽ `ManDau` theo ngày của máy. Từ 30/12 tới 02/01 (và dịp Tết) màn mở mặc áo dịp lễ nên dòng đó là lời chúc → bài đỏ oan, mọi PR bị chặn. Khách không bị gì.
Sửa: `cong_cu/ngay_thuong.js` (mới, dùng chung) chạy một hàm với ngày thường cố định; ca S1 vẽ qua đó; thêm hai ca: đúng dịp thì màn mở là lời chúc, chạy xong đồng hồ thật còn nguyên. Không nới phép so nào.
Vì sao bài mới đỏ trên gốc: bản gốc chưa có `cong_cu/ngay_thuong.js` (luật mục 6.9: bài gốc đang đỏ trên mã mới nên không vào được mục "Bài thử cũ sửa"). Bằng chứng lỗi thật là bảng theo ngày giả ở `bang_chung_do.txt`.
## Phạm vi
cong_cu/thu_KHUI5a.js
cong_cu/ngay_thuong.js
viec/KH-THU-NGAY-1/*
## Cấm
Mọi tệp khác, đặc biệt `src/`.
## Nghiệm thu
- Ngày giả 29/12, 30/12, 02/01, 04/01, trong Tết: bài mới 0 hỏng cả năm ngày.
- `--day-du`, hai cổng xanh khi chạy đúng ngày 30/12.
## Câu hỏi
(không)
