# KH-CS-DEP — trang Chính sách riêng tư trình bày lại + nút Đồng ý cuối trang

Chủ quán 10.12.2026 16:54 (gửi ảnh bản TestFlight): "format lại cho đẹp và phần cuối nên có 'đồng ý' luôn nếu khách chưa đồng ý. khách nào đồng ý rồi thì thôi".

## Đã làm
- `src/pages/ChinhSach.jsx`: văn bản chia thành thẻ đầu (tiêu đề + dòng phụ) · lời mở · MỖI Điều một thẻ trắng bo góc (số Điều trong ô tròn, tên Điều bên cạnh) · ngày hiệu lực canh giữa.
  Nội dung tệp `.md` KHÔNG đổi (bằng chứng khách đồng ý nội dung gì). Bảng nổi ở màn đăng ký / màn đồng ý dùng cùng `VanBan` (thẻ viền thay bóng).
- `src/giaoDien/chinh_sach.css`: chữ canh trái (bỏ giãn đều — hết khoảng trắng to giữa chữ), bỏ thụt đầu dòng, thân 14,5px / 1,62 / đậm 500, chấm đầu dòng hồng. Chỉ màu demo (K9).
- Cuối trang: khách ĐÃ đăng nhập mà `canHoiDongY(khach)` → khối "Bạn chưa đồng ý bản Chính sách này…" + nút **Tôi đồng ý** → `POST /toi/dong-y` (cùng hàm `dungDongY` với màn che `ManDongY`).
  Đã đồng ý / chưa đăng nhập → không hiện. Hai mục mới `csrt.dy.chu`, `csrt.dy.nut` (nhóm "Chính sách riêng tư", sửa được ở /admin, có `data-nd`).

## Thử
- `thu_KHIOSWEB2`: 337 đạt · 0 hỏng (có trình duyệt). Sửa kỳ vọng A3 / A4 / D4 theo kiểu mới; thêm ca CS-DY (chưa đồng ý → có nút, bấm → POST một lần, khối biến mất; đã đồng ý → không có).
- Bộ kiểm 127 đạt · 0 hỏng. Ảnh: `so_anh/chinh-sach_{360,390,430,768}.png`, `so_anh/chinh-sach-dong-y_390.png`.

SỐ CA thu_KHIOSWEB2: 49

## Chủ quán thử tay (điện thoại)
1. Tài khoản › Về Tứ Quý Đường & chính sách › Chính sách riêng tư → mỗi Điều một thẻ trắng có số tròn.
2. Kéo xuống cuối: tài khoản đã đồng ý → không có nút; tài khoản chưa đồng ý → có nút "Tôi đồng ý".
