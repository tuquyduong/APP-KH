# KH-DIP-LE — trạng thái
- Code + bài thử xong; đã ghép main f5ebc2f9 (Face ID). Chromium: KHDIPLE 88/0, KHTET1 41/0, KHADMIN1 182/0, KHADMIN2 75/0, KHSLOGAN1 20/0, KHNHANH2, KHAMTHANH1, KHUI2, KHUI5a, KHND3a, KHTHANHDUOI1, KHCHANTRANG3, KHTHONGBAO, KHCAI1, KHCAI2, KHTAI1, KHQUA1, KHDONGY2, KHFACEID1, KHTONG1, KHIOSWEB5 xanh; KHUI4 2 đỏ có sẵn trên main (bố cục Ưu đãi màn rộng).
- KHNHANH1 C1: đổi mốc "hôm sau" thành đủ 10 ngày theo quyết định 26.12.
- Ba màu hồng / cam / xanh lá: hồng và cam đậm hơn bản dùng thử một chút để chữ trên nút đọc rõ.

## Soát độc lập lượt 1 — KHÔNG ĐẠT → đã sửa
- Hình nhỏ dưới 160 px không tải lên được dù đúng cỡ hướng dẫn (I1). Đang tải ảnh mà gõ / chọn ảnh khác thì mất (I2). Đóng bảng lúc đang tải → vẫn mặc thử (I3).
- App iPhone mở từ thông báo / liên kết vẫn có màn mở: `tatManDau` gọi từ `moDuongKhung` (H4 iphone-cham-tin; chưa thử máy thật).
- Lặp theo âm lịch khi đặt trong tháng nhuận mặc cả năm: `trongAm` tính theo ngày bắt đầu + số ngày (A5, A6); ngày 30 ở tháng thiếu → ngày cuối tháng.
- Bỏ nút "Về mặc định" ở bảng dịp lễ (I4); nhãn tên dịp dài tối đa 45% banner.
- Để lại có chủ ý: "Bật ngay" ngoài khoảng ngày luôn chạy đủ ~6 giây; hai dịp xen kẽ thì lần đầu của dịp thứ hai chạy ~3 giây.

## Soát độc lập lượt 2 — 5 lỗi cũ hết; 1 lỗi mới → đã sửa
- Khoảng âm lịch vắt qua hai tháng (29 / 30 ngày) có năm tắt trước đúng ngày rằm: nay kết thúc theo ngày – tháng âm của "Đến hết ngày" (A7: 2027–2036). Đặt trong tháng nhuận: không bật thêm ở tháng thường (A8).
- Đang tải ảnh: khoá nút Lưu và nút về danh sách (I5).
- Để việc riêng: danh sách thường ở /admin gõ chữ lúc đang tải ảnh có thể mất chữ (có sẵn trên main).

## Soát độc lập lượt 3 — ĐẠT
- 408 khoảng âm lịch 2027–2040 đếm độc lập: 0 sai khi không có tháng nhuận chen giữa. Còn lại, nhỏ: khoảng dài có tháng nhuận chen giữa hai đầu → năm nhuận đó áo tắt sớm (giữ số ngày).
- Chưa thử máy thật: App iPhone mở từ thông báo.

HEAD ĐÃ KIỂM: 989839ad4a6031f8969d0d037025bc28e6c80761
