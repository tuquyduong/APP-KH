# KH-AND-5 — trang nằm nền không được ghi lại dấu "chưa xoá" của App Android
<!-- Việc thường. Thư YEU_CAU_ANDROID_GUI_APPKH_01012027b.md; chủ quán giao 01.01.2027 17:31. Lỗi do KH-AND-4. -->
## Mục tiêu
Khách đăng xuất, máy đã xoá sạch nhắc và chuông thì dấu `kh_may_nhac_android` phải ở lại `1`, dù còn trang App khác đang mở cùng trình duyệt.
## Nguyên nhân (đọc mã 1564d955)
`App.jsx` ghi dấu trong hiệu ứng, mỗi khi trang đi từ "đang đăng nhập" sang "không": kể cả khi chỉ thoát THEO trang khác (`theoTabKhac`), và kể cả trang vừa bấm Đăng xuất nhưng ghi MUỘN (sau khi vẽ lại), lúc máy có thể đã xoá xong qua trang đang nối. Đường thứ hai (tìm ra lúc thử): trang nền tưởng còn nối, phần riêng đã bị máy tắt → gửi lệnh xoá không ai trả lời, dấu kẹt. Ca W5 cũ mô phỏng mất phiên bằng đúng đường "theo trang khác" nên không thấy.
## Cách sửa
- Ghi dấu ngay lúc CHÍNH trang này bỏ token (`xoaToken` ở `api.js`: Đăng xuất, 401, khoá tài khoản, "Để sau"), chỉ khi trang đang có khách. Hiệu ứng không ghi dấu nữa khi mất nối.
- Trang đang nối mà không có khách: vẫn dọn máy, nhưng dấu đã là `1` thì không ghi dấu mới (`donMayVangLai`).
- Hộp xin quyền: lúc đang chào máy (`dang_noi`) hai nút "Bật", "Mở Cài đặt" tạm mờ, khỏi bấm vào chỗ không. Máy im rồi sống lại trên cùng cửa: thôi mời "Bật lại".
## Nghiệm thu
- A1. Hai trang cùng trình duyệt, một trang nối với máy: đăng xuất ở trang nối → máy sạch, dấu ở lại `1` (trang kia không có cửa; trang kia đã biết mất nối; trang kia tưởng còn nối).
- A2. Đăng xuất ở Chrome ngoài App lúc App đang mở → máy sạch, dấu về `1`. Lúc App không mở → dấu `xoa_het` ở lại.
- A3. 401, khoá tài khoản lúc mất nối vẫn để lại dấu. Khách vãng lai, màn Đăng nhập dở dang không ghi dấu.
- A4. Hộp xin quyền như mục Cách sửa.
- A5. Web thường, App iPhone, App Android bản cũ không đổi: mọi bài thử cũ xanh, không sửa bài cũ ngoài KHAND2B. Không chữ mới, không khoá nội dung mới.
## Phạm vi
- viec/KH-AND-5/**
- src/api.js
- src/App.jsx
- src/nhacAndroid.js
- src/components/HopQuyenNhac.jsx
- cong_cu/thu_KHAND2B.js
## Cấm
Không đổi `src/androidMay.js`, `src/phienTab.js`, `src/iphone.js`, `index.html`, `public/`, cửa POS; không thêm thư viện.
## Câu hỏi
(không)
