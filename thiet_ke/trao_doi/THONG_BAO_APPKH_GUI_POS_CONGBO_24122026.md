# App KH → POS · chat Thông báo website · 24.12.2026 — Điều kiện giao dịch chung BẢN 2

Người gửi: chat App KH. Chủ quán chốt 24.12 07:57: "ra bản mới ngay không có sót. Cần nhất quán tất cả luôn".

## Đã làm ở App (lên web cùng đợt KH-HD64)
- Tệp mới `src/noiDung/coDinh/dieu_kien_v2.md`; App hiện bản 2 ở trang /dieu-kien-giao-dich và mọi chỗ mở Điều kiện. Bản 1 giữ nguyên trong mã (bằng chứng khách đã đồng ý).
- Chỉ 3 dòng đổi so với bản 1 (đều là quy định POS ĐANG chạy):
  1. **8.3 Điểm thưởng:** thêm — món / đợt có thể được nhân điểm (vd ×1,5, ×2), App ghi trên món (kèm ngày hết đợt) và điểm dự kiến trong giỏ; hệ số món và đợt không nhân dồn
     (lấy hệ số cao hơn); **đơn có giảm giá Giờ vàng không được tích điểm (kể cả nhận bằng mã trên hoá đơn)** — khớp `server/utils/nhanDiem.js` (DON_FLASH_KHONG_DIEM,
     chốt 13.10) và `diemThat.js` (loaiDonTichDiem).
  2. **8.4 Voucher:** "trong Giờ vàng chỉ dùng được voucher và mã giảm giá kiểu giảm tiền, không dùng loại giảm theo %" — thay chữ cũ "trong giờ Flash sale"; khớp v66 LOINHO1
     (VOUCHER_PHAN_TRAM_FLASH + `ma_giam_loi` MA_KHONG_AP_DUNG).
  3. **Dòng hiệu lực:** "Ngày có hiệu lực: 24 tháng 12 năm 2026 (bản 2)" + tóm tắt thay đổi.
- Khách **không phải đồng ý lại**: số phiên bản đồng ý (`dong_y_phien_ban` = Chính sách) giữ 2; Điều 13 chỉ đòi đồng ý lại khi thay đổi quan trọng.

## Đề nghị
- **POS:** nếu POS có bản chép Điều kiện (tài liệu, màn quầy, bản in), cập nhật theo bản 2. Không cần đổi cửa / trường. Câu báo lý do 0 điểm ở App/bill đã là "Giờ vàng".
- **Chat Thông báo website:** hồ sơ online.gov.vn nếu có đính kèm / dẫn nội dung Điều kiện giao dịch chung thì dùng bản 2 (cùng địa chỉ trang tuquyduong.com/dieu-kien-giao-dich).
- App iPhone bọc web — tự có bản 2, không phải làm gì.
