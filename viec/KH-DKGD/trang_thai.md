# KH-DKGD — trạng thái
- Máy làm việc của chat App KH, 11.12 chiều, nhánh `viec/KH-DKGD` từ main b5f3f22. Nguồn chữ: `/home/claude/nguon/DIEU_KIEN_GIAO_DICH_CHUNG_v4_CHOT.md` (chat chính chép từ Project) —
  chép nguyên tệp (`cmp` trùng, sha256 f9d48539…40e3 ghim trong bài thử).
- Công tắc `BAT_DIEU_KIEN = false` (src/chinhSach.js). Lần gộp cuối T7 12.12: đổi thành `true` cùng lúc `PHIEN_BAN_CHINH_SACH = 2` — bài thu_KHDKGD A5 / A6 / B3 khi đó phải sửa kỳ vọng
  (A5 ghim false / 1; A6 ca "TẮT" vẫn đúng vì gọi `dongChinhSach(false)`; B3 kiểm bản dựng mặc định).
## Kiểm (máy làm việc)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` (sau commit 76b56c7): 136 đạt · 0 hỏng (thu_KHDKGD 21/0, thu_KHSUATONG3 18/0).
- Chromium (NODE_PATH=$(npm root -g)): thu_KHDKGD 70/0 · KHIOSWEB2 337/0 · KHPHAPLY1 13/0 · KHCHANTRANG2 19/0 · KHADMIN2 75/0 · KHLINK1 97/0 · KHSUATONG3 31/0 · KHUI4 142/0.
## Thử tay (chủ quán, điện thoại — sau khi gộp)
1. Mở `tuquyduong.com/dieu-kien-giao-dich` → mỗi Điều một thẻ trắng có số tròn 1 → 13, giống trang Chính sách riêng tư; cuối trang "Ngày có hiệu lực…".
2. Mở `tuquyduong.com/dieu-kien-giao-dich?dieu=10` → màn đứng ngay thẻ "10 Giao hàng"; bấm nút quay lại → Trang chủ.
3. (Trước khi bật) Tài khoản › Về Tứ Quý Đường & chính sách → nhóm Chính sách vẫn chỉ có "Chính sách riêng tư" (đúng — công tắc đang tắt).
## Cổng
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . b5f3f22 HEAD viec/KH-DKGD` (HEAD 76b56c7): ✓ CỔNG CHẠY ĐẠT (không ca đỏ nào, kể cả A6 / A7 / A10).
- Chưa chạy: soát độc lập `/ra-soat` (để chat App KH làm khi gộp).
