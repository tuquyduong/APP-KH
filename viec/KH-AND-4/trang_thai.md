# KH-AND-4 — trạng thái
HEAD ĐÃ KIỂM: 39bd84370512fa759c4862367fe8ae518a5268d2
## Kết quả kiểm (01.01.2027)
- `--day-du`: 215 đạt · 0 hỏng. thu_KHAND2B có trình duyệt 158 · 0 (gốc 8b8867d6: đỏ 18), không trình duyệt 66 · 0.
- Có trình duyệt, 0 hỏng: KHAND2 31, KHKIEU1 24, KHIOSWEB1 165, KHIOSWEB2 337, KHTBIOS 49, KHMAYCHUNG 15, KHNHANH1 231, KHNHANH2 72, KHNHAC3 75, KHCHANTRANG3 123, KHQUA1 186, KHSUATONG1 53, KHLUU1 34, KHPHIENTAB 55.
- Hợp đồng cầu nối: giống từng chữ bản kho Android `6c8837c`.
## Soát độc lập
- Lượt 1 (HEAD 2e38ec40): KHÔNG ĐẠT, 2 lỗi vừa → ĐÃ SỬA: năm bài cũ canh nguyên văn mã bị đỏ (trả mã về dạng cũ, không sửa bài); xoá tài khoản xong về Tài khoản cả khi máy nối tốt (nay chỉ trong App Android còn nhắc chưa xoá, lúc đóng màn "Đã xoá"). Lỗi nhẹ đã sửa: nút "Bật" đóng im lặng, ca X7 hạn sát, CLAUDE.md §8.
- Lượt 1: 4.200 thứ tự ngẫu nhiên của các lệnh xoá (rơi lệnh, mất nối, kho không ghi được): 0 lần quên; trên gốc quên 45 / 900.
- Lượt 2 (HEAD 39bd8437): ĐẠT, không lỗi nặng / vừa. Đột biến lọt ở lượt 1 nay bị bắt.
## Còn lại (nhẹ, không chặn)
- Máy im khoảng 5 giây rồi tự sống lại khi trang vẫn hiện: hộp / dải còn mời "Bật lại" tới khi khách quay lại App hoặc mở lại hộp. Bấm vào chỉ tải lại App.
- Ca D1 của thu_KHAND2B có thể đỏ khi chạy nhiều bản cùng lúc trên máy yếu (hạn chờ giả 80 ms); chạy riêng xanh.
- Hẹp, vô hại: dấu `xoa_tieng` thừa 3 / 1.800 thứ tự ngẫu nhiên, lần quay lại App sau tự dọn.
- Chưa thử trên điện thoại Android thật.
## Báo cáo
1 VIỆC: sáu chỗ nhẹ của nhắc việc trong App Android + nhận ra khách khi có mạng lại. 2 ĐÃ LÀM: App.jsx, nhacAndroid.js, DaiNhacAndroid.jsx, HopQuyenNhac.jsx, TaiKhoan.jsx, nd/android.js, hợp đồng. 3 BÀI THỬ: thu_KHAND2B.js thêm ca X7–X11, Y5, Z2, W5–W9, V0–V2, T4–T10. 4 ĐÃ RÀ K4: mọi chỗ gọi xoaHetMay, moCaiDatApp, cuaToi.lay. 5 KHÔNG ĐỔI: web thường, App iPhone, App Android bản cũ, cửa POS, không khoá nội dung mới. 6 CHƯA KIỂM: điện thoại thật. 7 CHỦ QUÁN THỬ: khi có gói 1.1.0.
