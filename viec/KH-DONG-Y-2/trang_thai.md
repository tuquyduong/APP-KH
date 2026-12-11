# KH-DONG-Y-2 — trạng thái
- Máy làm việc dựng sẵn 11.12 trên nhánh `viec/KH-DONG-Y-2` (gốc main b5f3f22) theo hợp đồng TẠM DONG-Y-2 (POS chưa gộp). Chờ POS gộp + xác nhận "## Câu hỏi" ở phiếu.
- Chỗ chung: `src/api.js` (`goi`, `CUA_CAN_DONG_Y`) + kho `src/hoiDongY.js`; App.jsx mở `ManDongY` (prop `loiPos`); không sửa màn nào trong 5 màn thao tác.
- Kiểm (máy làm việc):
  - `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 136 đạt · 0 hỏng (dựng thử xanh; K10 xanh; thu_KHADMIN2 30/0; thu_KHDONGY2 35/0).
  - Chromium: thu_KHDONGY2 59/0 · KHIOSWEB2 337/0 · KHNHANH2 72/0 · KHDOI2 99/0 · KHQUA1 185/0 · KHTONG1 56/0 · KHMUA1 130/0 · KHMUA1b 261/0 · KHSUANHO3 22/0 ·
    KHADMIN1 179/0 · KHNAP1 128/0 · KHTHE2 155/0 · KHVI2 100/0.
  - KHIOSWEB5 (đo tràn ngang mọi màn): lần 3 354 đạt · 1 hỏng — ca hỏng duy nhất là `page.goto: Timeout 5000ms` ở tienich-xeco 430px (máy chạy song song nhiều Chromium
    của việc khác, tải 10–15; hai lần trước 21 / 1 hỏng cũng chỉ vì hết giờ chờ / đóng ngữ cảnh). Không ca nào hỏng vì đo tràn. Chat chạy lại khi máy rảnh.
  - Cổng: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . b5f3f22 HEAD viec/KH-DONG-Y-2` → ✓ CỔNG CHẠY ĐẠT (một CẢNH BÁO A16: trên gốc bài dừng sớm ở 8 ca vì
    chưa có src/hoiDongY.js — đúng như bang_chung_do.txt).
- Thử tay (sau khi POS gộp DONG-Y-2 và bật bản bắt buộc cho một tài khoản thử chưa đồng ý):
  1. Giỏ có món → Thanh toán → bấm đặt: hiện màn "Chính sách riêng tư" có câu POS ở trên cùng → bấm "Đồng ý và tiếp tục" → App tự đặt, mở Theo dõi đơn (Lịch sử đơn chỉ có MỘT đơn).
  2. Lặp lại với tài khoản chưa đồng ý khác → bấm "Để sau": màn đóng, Thanh toán hiện câu POS, vẫn đăng nhập, không có đơn.
  3. Ưu đãi › nhập mã bill → "Nhận điểm" → màn đồng ý → đồng ý → điểm cộng một lần.
