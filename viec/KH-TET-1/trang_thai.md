# KH-TET-1 — trạng thái
- Áo Tết: dipLe.js (lịch), DipLe.jsx (lớp <html>, cánh rơi, nhãn, bông thẻ), ManDau (ảnh màn mở + lời chúc), TrangChu (lời chúc), dip_tet.css; 23 khoá danh mục.
- Sửa sau soát độc lập (KHÔNG ĐẠT lượt 1): tab đỏ đổi bằng biến --c (thắng `!important` của demo), giữ bóng thanh tab; bỏ bông mai ở thẻ mời khách vãng lai;
  màn mở giữ thương hiệu trên ảnh, lời chúc dời xuống dưới (B) / lên trên (A), mẫu A khẩu hiệu đỏ son; màn rộng gói ảnh trong cột giữa;
  thêm ca C5–C8, D1 (thương hiệu trên ảnh, không mau-a mặc định), D3 (màn rộng).
- thu_KHTET1: tĩnh 11/0 · Chromium 40/0 (máy làm việc, có Playwright).
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js`: 186 đạt · 0 hỏng.
- So ảnh: so_anh/ (390, 360, 430, 1280 — dữ liệu mẫu, không phải số thật); đối chiếu: doi_chieu_demo.md.
- Thử tay (điện thoại): 1) /admin → Áo Tết: BẬT NGAY → Cập nhật toàn bộ; 2) mở lại App: màn mở Tết, Trang chủ có mai + lời chúc; 3) tắt lại.
- Màn thấp (≤ 700 px, vd 360×640) mẫu A: lời chúc dời lên 14% để không chạm biểu tượng (so_anh/man_mo_a_360x640.png). Ảnh nghiệm thu ao_tet_app.png chụp lại sau sửa.
- Cổng: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . main HEAD viec/KH-TET-1` → CỔNG CHẠY ĐẠT (cảnh báo A16: gốc 6 ca ≠ 11 ca — bài dừng sớm trên gốc, đúng bằng chứng đỏ).

## Soát độc lập lượt 2 — ĐẠT
Mọi lỗi lượt 1 đã sửa (tab C7, thẻ mời C6, màn rộng D3, thương hiệu D1, ca C5/C8). Nghi ngờ đã xử lý: ảnh nghiệm thu cũ (chụp lại), số Chromium trong bằng chứng (40/0), mẫu A màn thấp (thêm @media), kết quả cổng (ghi trên).
Còn lại có chủ ý: `:has()` trên trình duyệt rất cũ (Safari < 15.4) chỉ làm khẩu hiệu mẫu A giữ màu vàng nhạt — mặc định mẫu B không ảnh hưởng.
