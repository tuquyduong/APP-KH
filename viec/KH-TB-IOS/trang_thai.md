# KH-TB-IOS — trạng thái

## Giai đoạn A–D: xong (10.12 18:00)
- Cầu nối v2 + hợp đồng v2, thông báo APNs, chạm tin, Ví Apple, Lưu tệp, hộp xin quyền đúng lúc, Mở Cài đặt, mời đánh giá App (công tắc tắt sẵn).
- Bộ kiểm (KHONG_TRINH_DUYET=1): 128 đạt · 0 hỏng.
- Có trình duyệt: thu_KHTBWEB 135/0 · thu_KHIOSWEB1 165/0 · thu_KHIOSWEB3 47/0 · thu_KHADMIN2 75/0 · thu_KHUI4 142/0. thu_KHTBIOS 39/0 (không có phần trình duyệt).
- Ảnh khung v2 giả: so_anh/ (xem doi_chieu_demo.md).

SỐ CA thu_KHTBIOS: 39
SỐ CA thu_KHIOSWEB1: 47
SỐ CA thu_KHIOSWEB3: 30
SỐ CA thu_KHTBWEB: 54

## Gộp
- Nhánh `viec/KH-TB-IOS` CHƯA gộp. Gộp khi chat iPhone báo TestFlight bản 9 (khung v2) đã có VÀ goi.yml đã nâng KHUNG_CAU_NOI lên 2 — gói web `cau_noi: 2` phát ra khi khung bản 8 còn trên máy chủ quán
  thì khung bản 8 không nhận gói mới (vẫn chạy gói cũ, không vỡ).

## Phát hiện
1. Nút Ví dùng nút chữ của App. Apple khuyên dùng huy hiệu "Add to Apple Wallet" chính thức (tải từ trang Apple, App KH không tải được) — chat iPhone xem trước khi nộp Store; nếu cần, gửi tệp SVG cho App KH.
2. Khách khác đăng nhập trên cùng iPhone mà KHÔNG đăng xuất (hết phiên rồi người khác vào): máy vẫn đăng ký ở POS cho khách trước tới khi khách mới bật thông báo (POS chuyển máy theo token). Web có cùng giới hạn khi chưa có subscription. Đề xuất POS: khi xác minh đăng nhập cho số khác trên cùng mã máy → gỡ máy khỏi khách cũ (việc sau).
3. Ô "Nhận thông báo về khuyến mãi và quà tặng" trong hộp xin quyền + công tắc thứ hai "Ưu đãi & tin mới" (chính sách bản 3 mục 2.6): chờ POS THONG-BAO-KM-1.

## Câu hỏi
(không)
