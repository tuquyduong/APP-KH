# KH-AND-6 — ẩn phần thể trạng CHỈ trong App Android
<!-- Việc thường. Thư YEU_CAU_ANDROID_GUI_APPKH_02012027.md; chủ quán xem ảnh trước / sau, chốt 02.01.2027 15:11 "vậy tạm ẩn trên android trước". -->
## Mục tiêu
Trong App Android (trongAppAndroid) không còn lối vào hay chữ nào về trắc nghiệm thể trạng. Web, Chrome trên Android, App iPhone giữ nguyên. Kết quả khách đã lưu trên máy không bị xoá.
## Cách làm
- MỘT chỗ bật / tắt: chữ `thetrang` trong `AN_TRONG_APP_ANDROID` (`src/appAndroid.js`), đọc qua `anTheTrang()`. Bỏ chữ đó là hiện lại đủ. Không có công tắc ở /admin (phải sửa tờ khai với Google trước khi bật).
- `App.jsx`: đang ẩn thì coi như khách chưa có kết quả và không đưa `moTracNghiem` cho các màn; màn nào không nhận được thì bỏ khối của mình (Trang chủ, Tài khoản, Kế hoạch). Mở thẳng `/tracnghiem…` → Trang chủ, không bắt đăng nhập trước. Quảng cáo của quán có đích `tracnghiem` không hiện.
- `TrangMon.jsx`: bỏ nhãn "Hợp: …".
- Bảng lưu tệp: câu cảnh báo không nhắc trắc nghiệm, vẫn nói tệp có dữ liệu sức khoẻ.
## Nghiệm thu
- A1. Trong App Android, khách vãng lai, khách chưa làm bài và khách đã có kết quả: Trang chủ, Tài khoản, Kế hoạch, Trang món, bảng lưu tệp không có chữ "trắc nghiệm", "thể trạng", "thể chất", "khảo sát", "Hợp:"; gợi ý món về danh sách quán. Nút quán tự đặt dẫn tới trắc nghiệm → chữ và đích mặc định. NGOẠI LỆ: Chính sách và Điều kiện giao dịch (văn bản đã ban hành, dùng chung) giữ nguyên, báo chat Android; chữ quán tự soạn (ở POS có đích khác, hoặc tiêu đề banner ở /admin) không lọc.
- A2. Trang chủ không còn cả ô Giờ vàng thì bỏ khung `.hb-tiles`; đang Giờ vàng thì ô đó chiếm cả hàng.
- A3. `/tracnghiem`, `/tracnghiem/lam`, `/tracnghiem/ketqua` → Trang chủ, kể cả chưa đăng nhập. Quảng cáo đích `tracnghiem` không hiện, dòng kế tiếp lên thay.
- A4. Dữ liệu `kh_tracnghiem` trên máy còn nguyên từng byte.
- A5. Bỏ chữ `thetrang` là mọi chỗ hiện lại.
- A6. Phải KHÔNG đổi: Chrome Android trên máy có App, iPhone, máy tính. Bài thử cũ xanh, không sửa bài cũ.
- A7. Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: khoá mới `dl.luu.canhBaoKhongTn`.
## Phạm vi
- viec/KH-AND-6/**
- src/appAndroid.js
- src/App.jsx
- src/quangCao.js
- src/noiDung/nd.js
- src/pages/TrangChu.jsx
- src/pages/TaiKhoan.jsx
- src/pages/TrangMon.jsx
- src/components/DuLieuMay.jsx
- src/noiDung/nd/duLieuMay.js
- cong_cu/thu_KHAND6.js
- thiet_ke/QUYET_DINH_APPKH.md
## Cấm
Không xoá dữ liệu khách; không đổi `hien.home.quiz`, `public/`, cửa POS, câu hỏi và cách chấm trắc nghiệm; không thêm thư viện.
## Câu hỏi
(không)
