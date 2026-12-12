# Sổ phiên bản thiết kế App KH

Mỗi lần đổi giao diện lớn: một MỐC trên kho APP-KH (nhánh `thiet-ke/<tên>` — proxy của máy chat không cho đẩy git tag, nhánh làm mốc thay; chủ quán muốn có tag thì
GitHub › Releases › tạo tag cùng tên trên commit ghi dưới) + ảnh trước / sau ở `thiet_ke/anh/<mốc>/` + một dòng ở đây. Thư POS 10.12b mục 2.

**Hai cách quay lại (chủ quán 10.12):**
1. Phần có công tắc trong /admin (vd "Kiểu Menu" — chủ quán giữ quyết định 10.12 14:51): /admin › Chế độ sửa › đổi mục → Lưu → Cập nhật toàn bộ; hoặc Lịch sử phiên bản ›
   "Quay lại bản này" (lùi CẢ nội dung về bản đó).
2. Phần không có công tắc: lấy lại ĐÚNG các tệp giao diện của phần đó từ mốc — `git checkout <mốc> -- <các tệp>` trong nhánh mới, chạy đủ bài thử rồi mới gộp.
   Không quay cả kho về mốc (mất các sửa khác sau mốc: hợp đồng `/api/kh`, sửa lỗi…).

| Mốc | Commit | Ngày | Đổi màn nào | Chủ quán duyệt | Ảnh |
|---|---|---|---|---|---|
| `thiet-ke/truoc-menu-highlands-10122026` | `7d8c9f5` | 10.12.2026 | Mốc TRƯỚC: chân trang web 3 tầng (mọi trang), dòng "Về Tứ Quý Đường & chính sách" ở Tài khoản (KH-PHAP-LY-1); Menu kiểu Highlands (KH-MENU-HL, sau) | chân trang + mục App: 09.12 17:08 · bỏ dòng đồng ý ở Thanh toán: 10.12 14:44 · Menu: 09.12 17:08 (phần đã chốt) | [`anh/thiet-ke-truoc-menu-highlands-10122026/`](anh/thiet-ke-truoc-menu-highlands-10122026/) — `truoc/` (Menu 390 · 1440, cuối Trang chủ 1440, Tài khoản 390) · `sau/` (KH-PHAP-LY-1 + Menu kiểu Highlands 390 · 1440 · tấm chọn nhóm · bảng /admin "Kiểu Menu"; 11.12 thêm `menu_hl_*` — ảnh thử gửi chủ quán, bản đang chạy với dữ liệu thử) |
| `thiet-ke/truoc-chan-trang-2-11122026` | `30f036a` | 11.12.2026 | Mốc TRƯỚC: chân trang web có ở MỌI trang → sau KH-CHAN-TRANG-2 chỉ ở Trang chủ (trang khác bỏ hẳn; trang "Về Tứ Quý Đường & chính sách" giữ) | 11.12 09:00 (chọn A) | `truoc/` = ảnh `sau/` của mốc 10.12 ở trên · [`anh/thiet-ke-truoc-chan-trang-2-11122026/sau/`](anh/thiet-ke-truoc-chan-trang-2-11122026/sau/) (cuối Trang chủ 390 · 1440) |
| `thiet-ke/truoc-chan-trang-3-12122026` | `5f20c57` | 12.12.2026 | Mốc TRƯỚC: chân trang 4 cột (màn rộng) / 4 nhóm gập (điện thoại), Tài khoản có dòng Hỗ trợ + "Về Tứ Quý Đường & chính sách" → sau KH-CHAN-TRANG-3: ≥ 1024 px chân trang kiểu B (Hộ kinh doanh theo Giấy chứng nhận, 3 nút tròn); < 1024 px một dòng "© 2026 … · Thông tin quán ›"; Tài khoản 2 nhóm Hỗ trợ · Chính sách kiểu Highlands (nhánh mốc tạo ở máy làm việc — chat đẩy cùng nhánh việc nếu cần) | 12.12 08:30 (mẫu B3) · 08:41 (điện thoại gọn kiểu Highlands) | [`anh/thiet-ke-truoc-chan-trang-3-12122026/truoc/`](anh/thiet-ke-truoc-chan-trang-3-12122026/truoc/) · sau: [`../viec/KH-CHAN-TRANG-3/so_anh/`](../viec/KH-CHAN-TRANG-3/so_anh/) |
