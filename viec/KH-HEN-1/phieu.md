# KH-HEN-1 — hẹn giờ đăng nội dung ở /admin
<!-- Việc thường [Th]. Bản dùng thử chủ quán duyệt 25.12 17:31 (ô "Hẹn giờ đăng" ở chỗ Đăng); quầy mở cửa 27.12 (thư THONG_BAO_POS_GUI_APPKH_27122026_NDHEN.md, hợp đồng /api/nd v2). Chủ quán giao 27.12 20:42. -->
## Mục tiêu
1. Chỗ đăng (trang /admin và bảng Xem lại trong Chế độ sửa, dùng chung một phần): tích "Hẹn giờ đăng" → chọn giờ → "Hẹn đăng N thay đổi". Khách chưa thấy gì cho tới giờ.
2. Trang /admin có khối "Đang hẹn giờ": giờ, các chỗ, người hẹn, ghi chú; huỷ được (hỏi lại, nói rõ khi huỷ là mất nội dung); lịch không đăng được hiện lý do của máy chủ.
3. KHÔNG làm lộ nội dung đang chờ lịch: máy chủ luôn gửi mọi thay đổi chưa đăng, nên khi có thay đổi đang chờ ở lịch khác thì hỏi: "Chỉ đăng phần chưa hẹn" · "Đăng tất cả" · "Để sau". "Chỉ đăng phần chưa hẹn" = bỏ tạm các thay đổi đã hẹn, đăng, rồi lưu trả lại nguyên giá trị; lỗi giữa chừng cũng trả lại. Không đọc được lịch thì không đăng.
4. Đăng ngay không gửi trường `luc`; mọi câu trả lời khác như trước.
## Phạm vi
src/noiDung/khoNoiDung.js
src/noiDung/quanTri.js
src/components/DangNoiDung.jsx
src/components/QuanTriNhanh.jsx
src/components/CheDoSua.jsx
src/giaoDien/che_do_sua.css
thiet_ke/HOP_DONG_API_ND.md
cong_cu/thu_KHHEN1.js
cong_cu/thu_KHADMIN1.js
cong_cu/thu_KHADMIN3B.js
cong_cu/thu_KHTIENICHBT.js
cong_cu/thu_KHKHOP2.js
viec/KH-THU-TONG-1/pos_gia.js
viec/KH-HEN-1/*
viec/KH-HEN-1/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHADMIN1.js — A1, A2 canh hợp đồng v2 (chép ở viec/KH-HEN-1/), thêm "v2 chỉ thêm, cửa v1 còn nguyên"; kho giả có `GET /hen`
- cong_cu/thu_KHKHOP2.js — D1, D2 canh hợp đồng v2
## Bài thử cũ sửa
- cong_cu/thu_KHADMIN3B.js — chỉ thêm `GET /hen` (lịch rỗng) vào kho giả, không đổi ca nào
- cong_cu/thu_KHTIENICHBT.js — như trên
## Nghiệm thu
- `thu_KHHEN1` đỏ trên gốc, xanh sau vá (tĩnh + Chromium 320, 390, 768). KHADMIN1, KHADMIN2, KHADMIN3B, KHTIENICHBT, KHMENUHL, KHTONG1, KHKHOP2 xanh. `--day-du`, hai cổng xanh.
- Chữ khu quản trị ở `quanTri.js` (khách không thấy → không vào danh mục nội dung). Không đụng nhóm `dip.*`.
## Câu hỏi
(không)
