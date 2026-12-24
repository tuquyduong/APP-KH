# KH-AMTHANH-1 — trạng thái
- Làm: ManDau.jsx — chạm cả màn qua `chamMan`: tiếng tắt + chưa chạm bật tiếng → bật tiếng (ở lại màn mở); còn lại → vào App. "Bỏ qua", nút âm thanh, tự vào sau ~6 giây giữ nguyên.
- Bài thử: thu_KHAMTHANH1 tĩnh 4/0 · Chromium 16/0 (gốc 2/2 · 10/6 — bang_chung_do.txt).
- npm test 185/0 · --day-du 188/0 · KHNHANH2 72/0 · KHUI2 78/0 · KHSLOGAN1 20/0.
- KHNHANH1 216/3: 3 ca "nhan-ma-an-hien" đỏ CẢ TRÊN main (đã chạy so) — có từ trước, không do việc này (đã ghi ở việc KH-THU-NHAPMA).
- Không thêm chữ / khoá /admin mới.

## Soát độc lập vòng 1 — KHÔNG ĐẠT → đã sửa
- L1 ManDau: bấm nút âm thanh bật rồi tắt → chạm màn lại bật nhạc (cờ chỉ đặt trong chamMan). SỬA: hàm `batAm` chung; nút âm thanh đặt cờ `daChamBatAm` (khách đã tự quyết).
- L2 bài thử: Chromium không bắt được bỏ cờ. SỬA: ca "nut-bat-roi-tat"; đột biến bỏ cờ ở nút / ở chamMan nay đều đỏ.
- Ghi nhận, không sửa: trình đọc màn hình nhấn đúp vào logo nay bật nhạc ("Bỏ qua" là nút thật, vẫn dùng được); chạm rất muộn (~5,6 s) chỉ nghe đuôi nhạc rồi App tự vào; iOS không đổi được âm lượng nên đoạn nhỏ dần thành tắt cụt (có từ trước); Tab bàn phím không tới "Bỏ qua" (có từ trước).
- Sau sửa: thu_KHAMTHANH1 tĩnh 4/0 · Chromium 18/0.
