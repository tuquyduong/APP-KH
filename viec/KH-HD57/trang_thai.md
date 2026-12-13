# KH-HD57 — trạng thái
- Hợp đồng v57 chép nguyên văn từ POS origin/main 2af6d2f (`HOP_DONG_API_KH.md`, gộp #229 DOI-QUA-TAT-1 2556278) → thiet_ke/HOP_DONG_API_KH.md = viec/KH-HD57/hop_dong_v57.md.
- App đã xử lý DOI_QUA_TAT từ KH-DQ-LOI / KH-QUA-DA-DOI (12.12): chỉ đổi chú thích + thêm ô `loiQuay.DOI_QUA_TAT` (thu_KHCHUMA1 A2 đòi mỗi mã khách thấy có đúng một ô).
- Kho quà rỗng giữ câu chung `dq.kho.rong` — POS không gửi cờ tắt nên App không phân biệt "tắt" với "chưa có quà"; câu hiện tại đúng cả hai.
- Bài cũ (KHHD56, KHHD47, KHSODIACHI, KHANHNHAN): bỏ so từng byte với bản v56 → PHIEN_BAN ≥ 57 + còn Ghi chú cũ (lần chép sau không phải sửa lại).
- `KHONG_TRINH_DUYET=1 npm test` 169 đạt · 0 hỏng; `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` 172 đạt · 0 hỏng (có dựng).
- Trình duyệt (máy làm việc): thu_KHQUADADOI 52/0 (E6 POS tắt đổi quà lúc đang đổi), thu_KHCHUMA1 35/0.
- Không đổi giao diện → không so ảnh.

## Cổng
- Cổng: clone mới /tmp/cong57b_15292 (npm ci thật), base f661318, trên 0d95a52: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . f661318 HEAD viec/KH-HD57` → ✓ CỔNG CHẠY ĐẠT.
HEAD ĐÃ KIỂM: 0d95a52
