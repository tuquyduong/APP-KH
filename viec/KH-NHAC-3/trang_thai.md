# KH-NHAC-3 — trạng thái · 29.12.2026
HEAD ĐÃ KIỂM: 49ef304be1c3aa4d2c90c75759bb789a48f354f1
## Đã làm
Tài khoản › Cài đặt › "Chuông của bạn": ghi âm, đặt tên, nghe thử, đổi tên, xoá, đặt mặc định, số lần kêu dùng chung. Lúc đặt nhắc ở Lịch và Uống thuốc chỉ chọn chuông, có nút mở bảng quản lý ngay tại chỗ. Năm biểu tượng mới. Uống thuốc có chuông riêng từng thuốc, lời nhắc không nói tên thuốc.
## Ảnh hưởng
- Đổi: khoá mới `kh_chuong` { mac, lan } trên máy khách, xoá khi đăng xuất / khách khác; việc và thuốc chỉ giữ { id, ten } của chuông (bản lưu cũ có `lan` đọc bình thường, số lần cũ của từng việc thôi dùng). "Đánh giá App" trên iPhone đổi biểu tượng.
- Giữ: cầu nối iPhone, kho âm thanh trên máy, giới hạn 60 nhắc, mọi cửa POS.
## Đã kiểm
- `--day-du` 209 · 0. KHNHAC3: tĩnh 21 · 0, Chromium 75 · 0 (gốc 1 · 14). Chromium: KHNHAC2 82, KHIOSGHIAM 78, KHIOSKEUDOI 35, KHNHAC4 65, KHUI5c 104, KHUI5f 175, KHIOSWEB1 165, KHTBIOS 49, KHND3c 82, KHND3d 46, KHADMIN2 75, KHMK1 210, KHDAUMAN1 41, KHIOSWEB3 47, KHDIP3 220, KHSUATONG3 31, đều 0 hỏng. KHCT1 5 hỏng như trên gốc (có từ trước).
- Soát độc lập hai vòng. Vòng 1 KHÔNG ĐẠT: hai lỗi vừa (Esc đóng cả hai bảng khi màn dưới vừa vẽ lại; chưa biết khách là ai mà vẫn hiện, xoá được chuông của người trước) và sáu lỗi nhẹ → sửa hai lỗi vừa, năm lỗi nhẹ, thêm 13 ca. Vòng 2 ĐẠT, còn hai lỗi nhẹ → sửa một (lưu xong muộn đè lựa chọn của khách), một ghi Phát hiện. Đột biến 9 / 9 bị bắt.
## Chưa kiểm
iPhone, Android thật; micro thật; trình đọc màn hình thật.
## Phát hiện
- Ghi âm xong chưa Lưu mà chạm ra ngoài thì mất bản ghi, không hỏi lại (như trước nay).
- Chuông mặc định bị mất tệp mà khách đặt nhắc không mở khung chuông: việc vẫn nhắc bằng Chuông của App kèm câu báo "chưa có trên máy".
- Thuốc đã lưu chưa đổi được chuông, phải xoá rồi thêm lại (màn Uống thuốc trước nay không có sửa).
- Hai tab cùng mở: tab lưu sau ghi đè tab kia (có từ trước, mọi thao tác Kế hoạch).
- Sinh nhật, giỗ, ngày lễ, xe vẫn dùng Chuông của App, chưa có chỗ chọn chuông.
## Chủ quán thử
Tài khoản › Chuông của bạn › Bắt đầu ghi âm › Lưu › Đặt mặc định. Rồi Kế hoạch › chạm thẻ ngày › bấm nút 🔔 › thấy chuông vừa ghi đã chọn sẵn.
