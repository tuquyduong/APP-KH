# KH-NHAP-MA — trạng thái
- Màn /nhapma "Nhập mã hoá đơn" theo khung chủ quán 16.12 17:41 (thư POS mục 3), chạy trên cửa /nhan-diem (v57): ô mã chia nhóm 4, dán được, nút khoá khi sai dạng / đang gửi,
  lỗi dưới ô giữ mã, mất mạng → "Thử lại", thẻ ✓ "+N điểm" + điểm hiện có, nút Xem ví / Về trang chủ / Nhập mã khác. Lối vào: hàng ở Ví + Trang chủ (công tắc /admin).
- Chưa làm (chờ LAM-TRON-1 vào hợp đồng): cửa /nhap-ma-bill, dòng tiền thừa, `da_nhan_truoc`, khoá theo `thu_lai_sau`, bước tuỳ chọn sau đăng ký, ảnh bill mẫu, đổi QR `?ma=` + khối Ưu đãi sang màn này.
- `KHONG_TRINH_DUYET=1 npm test` 173/0; `--day-du` 176/0. Chromium: thu_KHNHAPMA 40/0 (390/360/430, mất mạng, lối vào, vãng lai), KHADMIN2 75/0, KHQUA1 186/0, KHVI2 100/0, KHGD1 211/0.
- Thử tay: (1) Ví → "Nhập mã hoá đơn" → gõ mã trên bill → Nhận điểm → thẻ ✓; (2) mã sai → lỗi dưới ô, mã còn nguyên.

## Cổng
- Clone mới /tmp/cong_nm_19970 (npm ci thật), base d695230, trên 722882a → ✓ CỔNG CHẠY ĐẠT.
HEAD ĐÃ KIỂM: 722882a
