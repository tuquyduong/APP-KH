# KH-THU-NGAY-1 — trạng thái · 30.12.2026
HEAD ĐÃ KIỂM: 8cce274e060b9f77ed6e6cc223b29ab6f6bdd447
Chỉ sửa bài thử; `src/` không đổi, khách không thấy gì khác.
- `--day-du` (KHONG_TRINH_DUYET=1, đúng ngày 30/12): 211 · 0. Cổng tĩnh, cổng chạy: ĐẠT. Bảng theo ngày giả: `bang_chung_do.txt`.
- Soát độc lập: ĐẠT, 2/2 nghiệm thu; 184 bài × 5 ngày giả (không trình duyệt) 0 đỏ. Lỗi nhẹ nêu ra đã sửa: mốc đồng hồ, thiếu ca hàm ném lỗi (đột biến bỏ `finally` nay ĐỎ), chú thích chỉ chạy đồng bộ.
## Phát hiện (ngoài phạm vi, chỉ khi máy có trình duyệt)
- `thu_KHDIPLE.js` H4, H5, J9 đỏ theo ngày; từ 01/01/2027 J9 đỏ luôn vì giờ POS giả ghi cứng 2026-12-28 → thư cho chat Áo dịp lễ.
- `thu_KHCT1.js` K5, B2 đỏ 5 ca: bài còn tìm ô "Nhập mã trên hoá đơn" ở Ưu đãi, ô đó đã chuyển sang Tài khoản theo quyết định chủ quán → việc riêng.
