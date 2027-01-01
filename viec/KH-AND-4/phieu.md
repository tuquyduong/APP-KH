# KH-AND-4 — Sáu chỗ nhẹ của phần nhắc việc trong App Android, và hỏi lại "khách là ai" khi có mạng lại
<!-- Chat App KH soát KH-AND-2 31.12.2026 tìm ra, ghi ở thư TRA_LOI_APPKH_GUI_ANDROID_31122026.md. Chủ quán giao làm 01.01.2027 11:58. -->
## Mục tiêu
Nhắc của người trước không được nằm lại máy mà khách không biết; bấm mà không được thì phải có lời; mạng rớt lúc mở App không làm Kế hoạch mất khả năng lưu.
## Nghiệm thu
- A1. Dải "Xoá nốt" hiện ở mọi đường khi máy mất nối: mất phiên, xoá tài khoản, người khác đăng nhập sau đó. Khách vãng lai chưa từng đăng nhập thì không hiện oan.
- A2. Kho trên máy không ghi được: dấu còn trong trang, App còn mở thì lần nối sau vẫn xoá đủ.
- A3. Xoá một chuông đúng lúc App đang làm nốt lệnh xoá cũ: không ghi dấu thừa; lệnh hỏng thật thì vẫn nhớ.
- A4. Hộp xin quyền: bấm "Bật", "Mở Cài đặt" mà máy không làm được thì hộp chỉ đường hoặc mời bật lại, không đóng im lặng; mở được thì hộp tự đóng. Mất nối lúc hộp đang mở không nhảy sang chữ của iPhone. App iPhone không đổi.
- A5. Câu "Xoá nốt" đúng cho cả khi khách tự xoá Kế hoạch. Tắt khối dải ở /admin không làm mất dải "Xoá nốt".
- A6. Mạng rớt đúng lúc mở App: có mạng lại, hoặc khách quay lại App, thì App nhận ra khách và Kế hoạch lưu được, không phải tải lại.
- A7. Hợp đồng cầu nối chép đúng bản mới (mục 3.1: danh sách rỗng không bao giờ trả TU_CHOI).
- A8. Web thường, App iPhone, App Android bản cũ không đổi gì: mọi bài thử cũ xanh. Không khoá nội dung mới, chỉ đổi câu mặc định của `ad.xoaNot.chu`.
## Phạm vi
- viec/KH-AND-4/**
- thiet_ke/HOP_DONG_CAU_NOI_ANDROID.md
- CLAUDE.md (một chữ ở §8: thêm "mất phiên")
- src/App.jsx
- src/nhacAndroid.js
- src/components/DaiNhacAndroid.jsx
- src/components/HopQuyenNhac.jsx
- src/pages/TaiKhoan.jsx
- src/noiDung/nd/android.js
- cong_cu/thu_KHAND2B.js
## Cấm
Không đổi `src/androidMay.js`, `src/iphone.js`, `index.html`, `public/`, cửa POS; không thêm thư viện; không đụng phần riêng Áo dịp lễ.
## Câu hỏi
(không)
