# KH-NHAP-MA — đối chiếu demo
Demo (patch39) KHÔNG có màn nhập mã hoá đơn — màn mới theo khung chủ quán 16.12 17:41 (thư POS mục 3), dựng bằng khuôn có sẵn của demo:
| Khối | Khuôn demo dùng lại | Khác gì, lý do |
|---|---|---|
| Đầu màn | `.topbar` + `.back-btn` (DauManCon) | — |
| Ô nhập mã | `.promo-box input` (viền gạch --sage, nền trắng) | to hơn (22px, giữa, giãn chữ) để đọc mã như in trên bill — chủ quán yêu cầu "tự chia nhóm như in trên bill" |
| Lời lỗi | màu chữ lỗi `.nt-state` (#9E281B) | đặt ngay dưới ô (yêu cầu chủ quán) |
| Nút | `.checkout-btn` / `.ghost-btn` | — |
| Thẻ kết quả | `.card` + vòng ✓ nền --forest | thẻ ✓ lớn theo yêu cầu chủ quán |
| Lối vào (Ví, Trang chủ) | `.menu-item.acc-it` (như "Thẻ quà tặng" ở Ví) | Trang chủ thêm một hàng dưới khối Hôm nay — chủ quán yêu cầu lối vào ở Trang chủ; tắt được `hien.home.nhapMa` |
Ảnh: so_anh/app_390_nhap_ma.png · _loi · _xong · app_390_vi.png · app_390_trang_chu_loi_vao.png. Chưa có ảnh "mã nằm ở đâu trên bill" (chờ POS gửi bill mẫu).
