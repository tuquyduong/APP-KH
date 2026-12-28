# KH-NHAC-4 — trạng thái · 29.12.2026
HEAD ĐÃ KIỂM: 21b0edb28d93b1ed85907236461f9cb683fe4896
## Đã làm
Chạm thẻ ngày là ra lịch đặt nhắc; con lăn giờ để sẵn, đủ 60 phút, gõ được giờ; gõ một câu là App tự chọn ngày, giờ, lặp và luôn có "Không phải"; "Việc hôm nay" dưới thẻ ngày; tới giờ có Xong · 10 phút nữa · 1 giờ nữa; iPhone hỏi quyền ngay khi bấm "Nhắc tôi"; lặp hằng năm theo ngày âm. Uống thuốc dùng cùng kiểu chọn giờ.
## Đã kiểm
- `--day-du` 208 · 0. KHNHAC4: tĩnh 26 · 0, Chromium 65 · 0 (gốc 1 đạt · 25 hỏng). Chromium: KHUI5b 79, KHUI5c 103, KHUI5d 84, KHUI5e 121, KHUI5f 175, KHNHAC2 81, KHIOSGHIAM 74, KHIOSKEUDOI 34, KHIOSWEB1 165, KHLAN1 20, KHTBIOS 49, KHND3d 46, KHTIENICHBT 41, đều 0 hỏng.
- Soát độc lập bốn lần, lần nào cũng còn lỗi rồi sửa. Vòng 1: hiểu sai câu ("giao hàng sáng mai" thành hằng ngày), "Xong" bị đảo, hoãn nhắc sót. Vòng 2: iPhone dưới 16.4 trắng màn vì mẫu chữ, giờ khuya, hàng hoá không dấu, giỗ 30 âm. Vòng 3: ba lỗi vừa (so chữ bỏ dấu, dời ngày giỗ). Vòng 4 (xác nhận): còn MỘT lỗi vừa ("đặt nhà hàng ngày 5" thành hằng ngày) và một lỗi nhẹ → sửa; người soát ghi sửa xong chỉ cần chạy lại cau6, cau7, bai7: đã chạy, các câu đó đúng. Kịch bản khác của người soát: 23 việc dạng cũ y nguyên, 58 lượt trộn lệch 0, Safari cũ giả lập không trắng màn, các câu vòng 3 đúng.
## CHƯA KIỂM
iPhone, Android thật; Zalo; bàn phím ảo; trình đọc màn hình. Màn thấp (320×568, 360×640) nút to còn che một phần con lăn, phải cuộn.
## Phát hiện
- Hộp xin quyền có ô "Nhận tin ưu đãi" không còn hiện ở đường đặt nhắc (hộp của iPhone mở thẳng); ô đó vẫn còn ở thông báo đơn và Tài khoản.
- `src/diaChiGiao.js` còn một mẫu chữ iPhone dưới 16.4 không hiểu (có từ trước), chỉ chạy khi đọc địa chỉ.
## Chủ quán thử
Kế hoạch › chạm thẻ ngày › gõ "8 giờ tối mai gọi mẹ" › Nhắc tôi. Thử thêm con lăn và "Gõ giờ".
