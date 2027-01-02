# KH-AND-6 — trạng thái
HEAD ĐÃ KIỂM: ac226f57020db37ea68a593920c68f615976eadb
## Kết quả kiểm (02.01.2027)
- `--day-du`: 216 đạt · 0 hỏng. thu_KHAND6: có trình duyệt 84 · 0, không trình duyệt 8 · 0; trên gốc 7fe1d8d9 đỏ 43 (có trình duyệt) và 8 / 8 (không).
- Bài cũ có trình duyệt chạy lại trên bản này, 0 hỏng: KHND3a 80, KHTN3 63, KHUI3a 87, KHQC1 56, KHIOSWEB3 47, KHADMIN2 75. Trên bản ngay trước (79b7a8c9) người soát chạy thêm: KHANDROID3 54, KHAND2B 188, KHUI3c 52, KHUI5a 359, KHUUDAIGON 161, KHTN1 98, KHTN2 37, KHKHONGTHUOC 66, KHUI5d 84, KHUI5g 57, KHSUANHO4 49, KHLUU1 34.
## Ảnh hưởng
- ĐỔI: chỉ khi `trongAppAndroid()` — Trang chủ, Tài khoản, Kế hoạch, Trang món, bảng lưu tệp, quảng cáo, đường dẫn `/tracnghiem…`.
- GIỮ NGUYÊN: web, Chrome Android, iPhone; `kh_tracnghiem` trên máy (từng byte); tệp lưu vẫn mang kết quả; cửa POS, khoá nội dung cũ.
## Soát độc lập (HEAD 79b7a8c9): ĐẠT, 3 lỗi nhẹ
- Bản đầu (b3dfee7e) KHÔNG ĐẠT vì ba bài cũ đỏ (KHLUU1, KHQC1, KHUI5a so chuỗi nguồn) → viết lại mã, không sửa bài cũ.
- Nhẹ 1: nút quán tự đặt ở /admin dẫn tới trắc nghiệm vẫn hiện chữ → ĐÃ SỬA (`ndNut` nhận trang đang ẩn), 2 ca không trình duyệt + 2 luồng trình duyệt, hai đột biến bị bắt.
- Nhẹ 2: Chính sách v4 và Điều kiện giao dịch còn chữ trắc nghiệm → GIỮ (văn bản đã ban hành), ghi ngoại lệ ở A1, báo chat Android.
- Nhẹ 3: câu cảnh báo lưu tệp chưa nói rõ mục đang ẩn → ĐÃ SỬA.
- 28 đột biến: lọt 1 cái có ý nghĩa (dự phòng `|| moMenu`), nay bỏ dòng đó vì không còn đường tới; hai lớp phòng hờ bỏ đi không đổi kết quả.
## Soát lần hai (965da2b5, phần sửa trên): ĐẠT, 2 lỗi nhẹ
- Ca thử web bấm nhầm nút "Xem kết quả" → ĐÃ SỬA (bấm đúng `data-nd="home.fmore"`), 84 · 0; chỉ bài thử đổi, mã App không đổi so với bản đã soát.
- Tiêu đề banner quán tự gõ về trắc nghiệm vẫn hiện → ghi ngoại lệ ở A1 (chữ quán tự soạn).
- Bài học: bản thử dùng liên kết `node_modules` sang kho chính thì đừng chạy `cong.js chay` ở đó (lệnh gọi `npm ci`, xoá ruột thư viện kho chính).
## Phát hiện
- Chữ quán tự soạn (quảng cáo đích khác, tin nhắn, mô tả món ở POS; tiêu đề banner ở /admin) App không lọc: quán tránh nhắc trắc nghiệm / thể trạng khi App Android còn đang ẩn.
- "Đi tới màn" trắc nghiệm của /admin mở trong App Android sẽ về Trang chủ; sửa nội dung thì dùng máy tính / web.
## Báo cáo
1 VIỆC: ẩn phần thể trạng chỉ trong App Android. 2 ĐÃ LÀM: appAndroid.js (chỗ bật / tắt), App.jsx, quangCao.js, nd.js, ba màn, bảng lưu tệp. 3 BÀI THỬ: thu_KHAND6.js. 4 ĐÃ RÀ K4: mọi nơi dùng moTracNghiem, klLuu, ndNut, theChatMon, đích `tracnghiem`; 37 màn trong App Android. 5 KHÔNG ĐỔI: xem Ảnh hưởng. 6 CHƯA KIỂM: điện thoại Android thật. 7 CHỦ QUÁN THỬ: mở App Android → Trang chủ và Tài khoản không còn mục thể trạng; web vẫn còn.
